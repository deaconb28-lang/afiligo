const root=document.querySelector('#app'),msg=document.querySelector('#msg');
const config=await (await fetch('/config')).json();
let token=sessionStorage.getItem('pilot'),busy=false;
const cash=n=>'$'+(n/100).toFixed(2);
function add(parent,tag,text,cls=''){
  const item=document.createElement(tag);item.className=cls;item.textContent=text;parent.append(item);return item;
}
function section(title,sub,cls='',parent=root){
  const box=add(parent,'section','',cls);
  add(box,'h2',title);if(sub)add(box,'p',sub);return box;
}
async function run(fn) {
  if(busy)return;
  busy=true;msg.textContent='Working…';
  try{await fn();if(msg.textContent==='Working…')msg.textContent=''}
  catch(e){msg.textContent=e.message}
  finally{busy=false}
}
function button(box,name,fn,cls=''){
  const b=add(box,'button',name,cls);b.onclick=()=>run(fn);return b;
}
function field(box,placeholder,type='text'){
  const input=add(box,'input','');input.type=type;input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);return input;
}
async function auth(endpoint,payload){
  const res=await fetch(config.url+'/auth/v1/'+endpoint,{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const data=await res.json();if(!res.ok)throw Error(data.msg||data.message||'Check your email and code.');return data;
}
function login(){
  sessionStorage.removeItem('pilot');token='';root.replaceChildren();
  const box=section('Sign in with email','Use your own email for creator access. The Rocco owner account opens the developer dashboard.');
  const email=field(box,'Email address','email');
  button(box,'Send code',async()=>{
    const address=email.value.trim();await auth('otp',{email:address,create_user:true});
    box.replaceChildren();add(box,'h2','Check your email');add(box,'p','Enter the code sent to '+address);
    const code=field(box,'Email code');
    button(box,'Sign in',async()=>{
      const result=await auth('verify',{email:address,token:code.value.trim(),type:'email'});
      if(!result.access_token)throw Error('Invalid sign in');
      token=result.access_token;sessionStorage.setItem('pilot',token);await api();
    });
    button(box,'Start over',login,'secondary');
  });
}
async function api(action='read',args={}){
  const res=await fetch('/api',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...args})});
  const data=await res.json();
  if(res.status===401)login();
  if(!res.ok)throw Error(data.error);
  if(data.url){location.assign(data.url);return}
  render(data);
}
function copy(text){return async()=>{await navigator.clipboard.writeText(text);msg.textContent='Copied'}}
function render(d){
  root.replaceChildren();document.body.className=d.developer?'':'creator';
  const nav=add(root,'div','','row');
  add(nav,'b',d.developer?'Developer dashboard':d.handle||'Creator');
  button(nav,'Refresh',()=>api());button(nav,'Sign out',login,'secondary');
  if(d.developer){
    const grid=add(root,'div','','grid');
    const credited=d.sales.filter(s=>!s.state.startsWith('revers'));
    section('Rocco annual · $59.99',d.applicants.filter(a=>a.status==='approved').length+' approved creators · '+d.posts.length+' posts · '+credited.length+' sales · '+cash(credited.reduce((n,s)=>n+s.amount,0))+' commissions','lime',grid);
    if(d.reviews.length)section('Uncredited purchases',d.reviews.map(r=>r.reason+' · '+r.charge).join('\n'),'',grid);
    if(!d.applicants.length)section('Applications','No creators have applied yet.');
    for(const a of d.applicants){
      const box=section(a.handle,'Instagram · '+a.status,'',grid);
      const link=add(box,'a','Review profile ↗');link.href='https://www.instagram.com/'+a.handle.slice(1)+'/';link.target='_blank';link.rel='noreferrer';
      add(box,'br','');
      for(const status of ['approved','declined'])if(a.status!==status)button(box,status==='approved'?'Approve':a.status==='approved'?'Revoke':'Decline',()=>api('decide',{target:a.id,status}),'secondary');
    }
  }else{
    const calc=section('What could one post earn?','Rocco pays $15 per qualifying annual subscription. A full 30-day hold applies.','lime');
    const total=add(calc,'output',''),range=field(calc,'Qualifying sales','range');
    range.min='0';range.max='50';range.value='10';
    range.oninput=()=>total.textContent=range.value+' sales · '+cash(1500*Number(range.value));range.oninput();
    add(calc,'p','A $150 flat UGC deal pays more below 10 sales. At 11 sales you’re ahead. At zero you earn $0. Example only.');
    if(!d.status){
      const box=section('Apply to Rocco','The developer reviews your Instagram profile before you can create links.');
      const handle=field(box,'@handle');button(box,'Apply to promote',()=>api('apply',{handle:handle.value.trim()}));return;
    }
    if(d.status!=='approved'){section('Application '+d.status,'Only approved creators can make links.');if(!d.sales.length)return}
    else{
      const box=section('Film your first post','0–3s   “Would you spend $5 today or save for something bigger?”\n\n3–12s   Record a real Rocco lesson and show your choice.\n\n12–20s   “Try this with your family. I earn a commission if you subscribe through my link in bio.”');
      if(d.perk){
        add(box,'p','Optional editor offer. AfiliGo may earn a commission. Keep your personal Rocco link in your post.');
        if(d.perk.code)button(box,'Copy '+d.perk.name+' editor code',copy(d.perk.code),'secondary');
        if(d.perk.url){
          const offer=add(box,'a','Open '+d.perk.name+' ↗');
          offer.href=d.perk.url;offer.target='_blank';offer.rel='noopener noreferrer sponsored';
        }
      }
      else add(box,'p','Editor referral perk coming soon. Use any editor for now.');
      const name=field(box,'Post name, e.g. $5 Reel');
      button(box,'Create a link for this post',()=>api('create',{label:name.value}));
      const payout=section('Stripe Connect','Transfers go to your connected test account. A transfer is not a bank deposit.');
      button(payout,d.connected?'Resume setup':'Set up payouts',()=>api('connect'));
    }
  }
  const grid=add(root,'div','','grid');
  for(const p of d.posts){
    const sales=d.sales.filter(s=>s.post===p.id);
    const url=location.origin+'/r/'+p.id;
    const box=section(p.label,p.handle+' · '+p.clicks+' checkout starts · '+sales.filter(s=>!s.state.startsWith('revers')).length+' sales','',grid);
    if(p.active){
      if(!d.developer){
        add(box,'p','Use this personal link wherever you post. Put it in your bio, Story sticker or description.');
        button(box,'Copy link',copy(url));button(box,'Copy caption',copy('Ad · I earn a commission if you subscribe through my link.\nWould you spend $5 now or save it? Try the Rocco lesson here '+url));
        const preview=add(box,'a','Preview ↗');preview.href=url;preview.target='_blank';preview.rel='noreferrer';
      }
      button(box,'Disable link',()=>{if(confirm('Stop new checkouts from this post?'))return api('disable',{post:p.id})},'secondary');
    }else add(box,'p','Link disabled');
    for(const s of sales){
      const ready=s.state==='pending' && s.due<=d.now;
      add(box,'p',cash(s.amount)+' · '+(ready?'available':s.state==='pending'?'pending until '+new Date(s.due).toLocaleDateString():s.state.replace('_',' '))+(s.transfer?'\n'+s.transfer:''));
      if(!d.developer && d.connected && (ready||s.state==='sending'))button(box,'Transfer '+cash(s.amount),()=>api('pay',{charge:s.charge}));
    }
  }
}
if(token)run(()=>api());else login();
