import {billing} from './pro.js';
import { check } from './ledger.js';

export function payments(book,stripe,env) {
  const {ORIGIN,STRIPE_PRICE,STRIPE_WEBHOOK_SECRET}=env;
  async function reverse(charge) {
    const transfer=book.block(charge);
    if(transfer) {
      await stripe.transfers.createReversal(transfer,{}, {idempotencyKey:'reverse-'+transfer});
      book.reversed(charge);
    }
  }
  return {
    pro:billing(stripe,env,check),
    async checkout(post) {
      const price=await stripe.prices.retrieve(STRIPE_PRICE);
      check(!price.livemode && price.active && price.currency==='usd' && price.unit_amount===5999 &&
        price.recurring?.interval==='year' && price.recurring.interval_count===1,'Rocco annual test price required');
      const click=book.click(post);
      const session=await stripe.checkout.sessions.create({
        mode:'subscription',payment_method_types:['card'],line_items:[{price:STRIPE_PRICE,quantity:1}],
        client_reference_id:click,subscription_data:{metadata:{afiligo_click:click}},
        success_url:ORIGIN+'/thanks',cancel_url:ORIGIN+'/r/'+post
      },{idempotencyKey:click});
      book.bind(click,session.id);
      return session.url;
    },
    async webhook(raw,signature) {
      let event;
      try {event=stripe.webhooks.constructEvent(raw,signature,STRIPE_WEBHOOK_SECRET)}
      catch {check(false,'Invalid signature',400)}
      check(event.livemode===false && !event.account,'Sandbox platform events only');
      const obj=event.data.object;
      if(event.type==='charge.refunded') return reverse(obj.id);
      if(event.type==='charge.dispute.created') return reverse(obj.charge);
      if(!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)) return;
      if(obj.mode!=='subscription' || !obj.client_reference_id) return;
      const s=await stripe.checkout.sessions.retrieve(obj.id,{expand:['line_items','invoice']});
      if(s.payment_status!=='paid' || s.status!=='complete' || s.amount_total!==5999 || s.currency!=='usd' ||
        s.line_items?.data[0]?.price?.id!==STRIPE_PRICE || !s.subscription || s.invoice?.billing_reason!=='subscription_create' ||
        s.invoice.status!=='paid' || !s.invoice.status_transitions.paid_at) return;
      const payments=await stripe.invoicePayments.list({invoice:s.invoice.id,status:'paid',limit:2});
      const intent=payments.data[0]?.payment.payment_intent;
      check(intent && payments.data.length===1,'Check invoice payment',503);
      const pi=await stripe.paymentIntents.retrieve(intent,{expand:['latest_charge']});
      const c=pi.latest_charge;
      if(!c?.paid || !c.captured || c.disputed || c.amount_refunded || c.amount!==5999 || c.currency!=='usd') return;
      book.credit({session:s.id,sub:s.subscription,charge:c.id,email:s.customer_details?.email,paidAt:s.invoice.status_transitions.paid_at*1000});
    },
    async onboard(id) {
      const profile=book.approved(id);
      if(!profile.account) {
        const acct=await stripe.accounts.create({type:'express',country:'US',email:profile.email,
          capabilities:{transfers:{requested:true}}},{idempotencyKey:'connect-'+id});
        book.connect(id,acct.id);
      }
      const link=await stripe.accountLinks.create({account:book.approved(id).account,type:'account_onboarding',
        return_url:ORIGIN+'/pilot',refresh_url:ORIGIN+'/pilot'});
      return link.url;
    },
    async pay(id,charge) {
      const account=book.approved(id).account;
      check(account,'Set up Stripe first');
      const acct=await stripe.accounts.retrieve(account);
      check(acct.payouts_enabled && acct.capabilities?.transfers==='active','Finish Stripe onboarding');
      check(book.snapshot(id).sales.some(s=>s.charge===charge),'Unknown sale',403);
      const current=await stripe.charges.retrieve(charge);
      if(current.amount_refunded || current.disputed) {await reverse(charge);return}
      const {amount}=book.reserve(id,charge);
      const transfer=await stripe.transfers.create({amount,currency:'usd',destination:account,source_transaction:charge},
        {idempotencyKey:'commission-'+charge});
      if(book.sent(charge,transfer.id)==='reversal_due') await reverse(charge);
    }
  };
}
