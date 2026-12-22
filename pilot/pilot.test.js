import test from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import {ledger} from './ledger.js';
import {payments} from './payments.js';
import {server} from './server.js';

const user=id=>({id,email:id+'@example.com',email_confirmed_at:'verified'});
const day=86400000;
function fixture(t){
  let now=1800000000000;
  const b=ledger(':memory:','owner',()=>now);
  t.after(()=>b.close());
  for(const id of ['maya','liz','sam','john','ken']){
    b.apply(user(id),'@'+id);
    b.decide('owner',id,'approved');
  }
  const older=b.create('maya','Reel'),newer=b.create('maya','Story'),third=b.create('liz','TikTok');
  const click=b.click(older);b.bind(click,'cs_test');
  const sale={session:'cs_test',charge:'ch_sale',sub:'sub_one',email:'buyer@example.com',paidAt:now};
  return {b,older,newer,third,sale,advance:days=>{now+=days*day}};
}

test('five creators, three posts, scoped accounts and approval revocation',t=>{
  const {b,older,sale}=fixture(t);
  assert.equal(b.snapshot('owner').applicants.length,5);
  assert.throws(()=>b.decide('sam','sam','approved'));
  assert.throws(()=>b.create('guest','reel'));
  assert.throws(()=>b.disable('liz',older));
  assert.equal(b.credit(sale),true);
  assert.equal(b.credit(sale),false);
  assert.equal(b.snapshot('maya').sales[0].post,older);
  assert.equal(b.snapshot('liz').sales.length,0);
  assert.equal(b.snapshot('owner').sales.length,1);
  assert.equal(b.snapshot('owner').posts.length,3);
  b.decide('owner','maya','declined');
  assert.throws(()=>b.click(older));
  assert.throws(()=>b.create('maya','again'));
});
test('unmatched, self, expired and refunded before delivery',t=>{
  const {b,sale}=fixture(t);
  for(const [i,extra] of [{session:'other'},{email:'MAYA@example.com'},{paidAt:sale.paidAt+day+1}].entries())assert.equal(b.credit({...sale,charge:'ch_'+i,...extra}),false);
  b.block(sale.charge);assert.equal(b.credit(sale),false);
  assert.equal(b.snapshot('owner').reviews.length,4);
  assert.deepEqual(b.snapshot('maya').reviews,[]);
});
test('Stripe signed checkout, duplicate, hold, payout and refund',async t=>{
  const {b,older,sale,advance}=fixture(t);
  const {webhooks}=new Stripe('sk_test_dummy');
  const secret='whsec_dummy';
  const sent=[],reversed=[];
  const mock={
    webhooks,
    prices:{retrieve:async()=>({active:true,currency:'usd',unit_amount:5999,recurring:{interval:'year',interval_count:1}})},
    checkout:{sessions:{
      create:async opts=>({id:'cs_paid',url:'https://checkout.stripe.com/'+opts.client_reference_id}),
      retrieve:async id=>({id,payment_status:'paid',status:'complete',currency:'usd',amount_total:5999,line_items:{data:[{price:{id:'annual'}}]},
        subscription:sale.sub,invoice:{billing_reason:'subscription_create',status:'paid',id:'in_test',status_transitions:{paid_at:sale.paidAt/1000}},customer_details:{email:sale.email}})
    }},
    invoicePayments:{list:async()=>({data:[{payment:{payment_intent:'pi_test'}}]})},
    paymentIntents:{retrieve:async()=>({latest_charge:{paid:true,captured:true,amount:5999,currency:'usd',id:sale.charge}})},
    accounts:{retrieve:async()=>({payouts_enabled:true,capabilities:{transfers:'active'}})},
    charges:{retrieve:async()=>({})},
    transfers:{create:async(params,opts)=>{sent.push([params,opts]);return {id:'tr_one'}},createReversal:async id=>reversed.push(id)}
  };
  const p=payments(b,mock,{STRIPE_PRICE:'annual',STRIPE_WEBHOOK_SECRET:secret,ORIGIN:'https://example.com'});
  const deliver=(type,object)=>{
    const payload=JSON.stringify({type,livemode:false,data:{object}});
    return p.webhook(Buffer.from(payload),webhooks.generateTestHeaderString({payload,secret}));
  };
  await assert.rejects(p.webhook(Buffer.from('{}'),'wrong'));
  await p.checkout(older);
  const paid=()=>deliver('checkout.session.completed',{id:'cs_paid',client_reference_id:'click',mode:'subscription'});
  await paid();await paid();
  assert.equal(b.snapshot('maya').sales.length,1);
  b.connect('maya','acct_maya');b.connect('liz','acct_liz');
  await assert.rejects(p.pay('maya',sale.charge));
  advance(31);
  await assert.rejects(p.pay('liz',sale.charge));
  await p.pay('maya',sale.charge);
  await assert.rejects(p.pay('maya',sale.charge));
  assert.equal(sent.length,1);
  assert.deepEqual(sent[0],[{amount:1500,currency:'usd',destination:'acct_maya',source_transaction:'ch_sale'},{idempotencyKey:'commission-ch_sale'}]);
  await deliver('charge.refunded',{id:sale.charge});await deliver('charge.refunded',{id:sale.charge});
  assert.deepEqual(reversed,['tr_one']);
  assert.equal(b.snapshot('owner').sales[0].state,'reversed');
});
test('refund racing transfer must reverse and late retries require review',t=>{
  const {b,sale,advance}=fixture(t);
  b.connect('maya','acct_maya');b.credit(sale);advance(31);
  b.reserve('maya',sale.charge);advance(1);assert.throws(()=>b.reserve('maya',sale.charge));
  b.block(sale.charge);assert.equal(b.sent(sale.charge,'tr_test'),'reversal_due');
  assert.equal(b.block(sale.charge),'tr_test');
});
test('HTTP session determines role, never the submitted ID',async t=>{
  const {b}=fixture(t);
  const env={SUPABASE_URL:'https://example.com',SUPABASE_KEY:'sb_publishable_dummy',EDITOR_CODE:'test-only'};
  const api=server(env,b,{},async(url,options)=>Response.json(user(options.headers.Authorization.split(' ')[1])));
  await new Promise(resolve=>api.listen(0,'127.0.0.1',resolve));
  t.after(()=>api.close());
  env.ORIGIN='http://127.0.0.1:'+api.address().port;
  const send=(id,data)=>fetch(env.ORIGIN+'/api',{method:'POST',headers:{Origin:env.ORIGIN,...(id?{Authorization:'Bearer '+id}:{})},body:JSON.stringify(data)});
  assert.equal((await send('',{action:'read'})).status,401);
  assert.equal((await send('liz',{id:'owner',action:'decide',target:'liz',status:'approved'})).status,403);
  assert.equal((await (await send('maya',{action:'read'})).json()).perk.code,'test-only');
  assert.equal((await (await send('owner',{action:'read'})).json()).perk,undefined);
});
