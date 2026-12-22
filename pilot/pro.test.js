import test from 'node:test';
import assert from 'node:assert/strict';
import {ledger,check} from './ledger.js';
import {billing} from './pro.js';
import core from './pro-core.cjs';

test('first and subsequent periods include all affiliate costs and allow losses',()=>{
  assert.equal(core.forecast().net,32090);
  assert.equal(core.forecast({first:false}).net,27090);
  assert.equal(core.forecast({sales:0}).net,-9900);
  assert.equal(core.forecast({price:1800}).breakEven,null);
  assert.equal(core.forecast().breakEven,3);
  assert.equal(core.rank('running gym','Instagram')[0].name,'Kai Jones');
  assert.equal(core.rank('family budgeting','Instagram')[0].name,'Nia Ellis');
});

test('Pro only, creator consent, ten unique invites, declines refill, renewal resets',t=>{
  const b=ledger(':memory:','owner'),active={period:'period1'};
  t.after(()=>b.close());
  for(let i=0;i<12;i++){
    const id='person'+i;
    b.apply({id,email:id+'@example.com'},'@'+id);
    b.decide('owner',id,'approved');
    b.pro.act(id,{action:'profile',bio:'Parenting advice',channel:'Instagram'},{});
  }
  const list=()=>b.pro.snapshot('owner',active).matches;
  const invites=list();
  assert.equal(invites.length,10);
  const target=invites[0].id;
  assert.throws(()=>b.pro.act('owner',{action:'invite',target},{}));
  assert.throws(()=>b.pro.act('person1',{action:'invite',target},active));
  for(const person of invites)b.pro.act('owner',{action:'invite',target:person.id},active);
  assert.throws(()=>b.pro.act('owner',{action:'invite',target},active));
  assert.throws(()=>b.pro.act('owner',{action:'invite',target:'person9'},active));
  b.pro.act(target,{action:'respond',status:'accepted'},active);
  b.pro.act(invites[1].id,{action:'respond',status:'declined'},active);
  assert.equal(list().filter(x=>!x.status).length,1);
  assert.equal(list().filter(x=>x.status==='accepted').length,1);
  assert.equal(b.pro.snapshot('owner',{period:'period2'}).matches.filter(x=>x.status).length,0);
  b.pro.act(target,{action:'optout'},active);
  assert.ok(!list().some(x=>x.id===target));
});

test('Stripe test checkout discounts only the first subscription',async()=>{
  let history=[],options;
  const mock={
    subscriptions:{list:async()=>({data:history})},
    prices:{retrieve:async()=>({active:true,currency:'usd',unit_amount:14900,recurring:{interval:'month',interval_count:1}})},
    coupons:{retrieve:async()=>({valid:true,currency:'usd',duration:'once',amount_off:5000})},
    checkout:{sessions:{list:async()=>({data:[]}),create:async o=>{options=o;return {url:'test'}}}}
  };
  const service=billing(mock,{STRIPE_PRO_PRICE:'monthly',STRIPE_PRO_CUSTOMER:'cus',STRIPE_PRO_COUPON:'intro'},check);
  await service.checkout(await service.read());
  assert.deepEqual(options.discounts,[{coupon:'intro'}]);
  history=[{status:'canceled'}];
  await service.checkout(await service.read());
  assert.equal(options.discounts,undefined);
  history=[{status:'active',id:'sub',items:{data:[{price:{id:'monthly'},current_period_start:1,current_period_end:4000000000}]}}];
  assert.equal((await service.read()).period,'sub-1');
  await assert.rejects(service.checkout(await service.read()));
});
