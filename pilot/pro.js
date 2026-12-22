import core from './pro-core.cjs';

// Each Rocco pilot uses one dedicated Stripe test customer belonging to its owner.
// Resolve the current paid period directly from Stripe, never from a redirect or local demo state.
export function billing(stripe,env,check){
  const {STRIPE_PRO_CUSTOMER:customer, STRIPE_PRO_PRICE:price, STRIPE_PRO_COUPON:coupon,ORIGIN}=env;
  const configured=!!(customer&&price&&coupon);
  return {
    async read(){
      if(!configured)return {configured:false};
      const list=await stripe.subscriptions.list({customer,price,status:'all',limit:100});
      const current=list.data.find(s=>s.status==='active' && !s.livemode);
      const item=current?.items.data.find(x=>x.price.id===price);
      const period=item?.current_period_end>Date.now()/1000?current.id+'-'+item.current_period_start:null;
      return {configured,period,first:!list.data.some(x=>x.status!=='incomplete_expired'),ending:!!current?.cancel_at_period_end,
        blocked:list.data.some(s=>!['canceled','incomplete_expired'].includes(s.status))};
    },
    async checkout(plan){
      check(configured&&!plan.blocked&&!plan.period,'Check your current subscription first');
      const rate=await stripe.prices.retrieve(price);
      check(rate.active&&!rate.livemode&&rate.currency==='usd'&&rate.unit_amount===14900&&rate.recurring?.interval==='month'&&rate.recurring.interval_count===1,'Use the $149 monthly test price');
      if(plan.first){
        const discount=await stripe.coupons.retrieve(coupon);
        check(discount.valid&&!discount.livemode&&discount.currency==='usd'&&discount.amount_off===5000&&discount.duration==='once','Use the one-time $50 test coupon');
      }
      const open=await stripe.checkout.sessions.list({customer,status:'open',limit:100});
      const existing=open.data.find(x=>x.metadata?.offer==='afiligo-pro');
      if(existing)return existing.url;
      const session=await stripe.checkout.sessions.create({mode:'subscription',customer,
        line_items:[{price,quantity:1}],...(plan.first?{discounts:[{coupon}]}:{}),
        metadata:{offer:'afiligo-pro'},subscription_data:{metadata:{offer:'afiligo-pro'}},
        success_url:ORIGIN+'/pilot',cancel_url:ORIGIN+'/pilot'},
        {idempotencyKey:'pro-'+customer+'-'+Math.floor(Date.now()/60000)});
      return session.url;
    },
    async portal(){
      check(configured,'Billing unavailable');
      return (await stripe.billingPortal.sessions.create({customer,return_url:ORIGIN+'/pilot'})).url;
    }
  };
}

export function membership(db,owner,check){
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles(id TEXT PRIMARY KEY REFERENCES creators,bio TEXT,channel TEXT);
    CREATE TABLE IF NOT EXISTS briefs(id TEXT PRIMARY KEY,audience TEXT,channel TEXT);
    CREATE TABLE IF NOT EXISTS intros(period TEXT,creator TEXT REFERENCES creators,status TEXT,PRIMARY KEY(period,creator));
  `);
  const one=(sql,...args)=>db.prepare(sql).get(...args);
  const write=(sql,...args)=>db.prepare(sql).run(...args);
  const all=(sql,...args)=>db.prepare(sql).all(...args);
  const channels=['Instagram','TikTok','YouTube','Newsletter'];
  const eligible=id=>one("SELECT 1 FROM creators WHERE id=? AND status='approved'",id);
  const brief=()=>one('SELECT audience,channel FROM briefs WHERE id=?',owner)||{audience:'Parents teaching kids about money',channel:'Any'};
  function matches(period){
    const candidates=all(`SELECT c.id,c.handle name,p.bio,p.channel,t.status FROM profiles p JOIN creators c ON c.id=p.id
      LEFT JOIN intros t ON t.creator=p.id AND t.period=? WHERE c.status='approved' AND COALESCE(t.status,'')!='declined'`,period);
    const config=brief();
    const ranked=core.rank(config.audience,config.channel,candidates);
    return [...ranked.filter(x=>x.status),...ranked.filter(x=>!x.status)].slice(0,10);
  }
  return {
    capacity:()=>one("SELECT COUNT(*) n FROM profiles JOIN creators USING(id) WHERE status='approved'").n,
    snapshot(id,plan){
      if(id===owner)return {...plan,brief:brief(),available:this.capacity(),matches:plan.period?matches(plan.period):[]};
      if(!eligible(id))return {};
      return {profile:one('SELECT bio,channel FROM profiles WHERE id=?',id),status:plan.period?one('SELECT status FROM intros WHERE creator=? AND period=?',id,plan.period)?.status:null};
    },
    act(id,data,plan){
      const {action,bio,channel,target}=data;
      if(action==='profile'||action==='optout'){
        check(eligible(id),'Approved creators only',403);
        if(action==='optout'){
          write('DELETE FROM profiles WHERE id=?',id);
          write("UPDATE intros SET status='declined' WHERE creator=?",id);return;
        }
        check(typeof bio==='string'&&bio.trim().length>=3&&bio.length<=160&&channels.includes(channel),'Describe your audience and channel');
        write('INSERT OR REPLACE INTO profiles VALUES(?,?,?)',id,bio.trim(),channel);return;
      }
      check(plan.period,'Paid Pro membership required',403);
      if(action==='respond'){
        check(eligible(id)&&['accepted','declined'].includes(data.status),'Invalid response',403);
        check(write("UPDATE intros SET status=? WHERE creator=? AND period=? AND status='invited'",data.status,id,plan.period).changes,'Invitation expired');return;
      }
      check(id===owner,'Developer only',403);
      if(action==='brief'){
        check(typeof bio==='string'&&bio.trim().length>=3&&bio.length<=160&&[...channels,'Any'].includes(channel),'Check audience and channel');
        write('INSERT OR REPLACE INTO briefs VALUES(?,?,?)',id,bio.trim(),channel);return;
      }
      check(action==='invite'&&matches(plan.period).some(x=>x.id===target&&!x.status),'Choose an available affiliate');
      write("INSERT INTO intros VALUES(?,?,'invited')",plan.period,target);
    }
  };
}
