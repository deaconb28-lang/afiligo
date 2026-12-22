import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import Stripe from 'stripe';
import {check,ledger} from './ledger.js';
import {payments} from './payments.js';

export function server(env,book,pay,auth=fetch) {
  const {SUPABASE_URL,SUPABASE_KEY}=env;
  const assets={'/':'../index.html','/pilot':'pilot.html','/pilot.js':'pilot.js','/logo.svg':'../brand/wordmark.svg','/pilot.css':'pilot.css','/r':'buyer.html','/thanks':'thanks.html'};
  async function identity(token) {
    check(/^Bearer [^ ]+$/.test(token),'Sign in first',401);
    const result=await auth(SUPABASE_URL+'/auth/v1/user',{headers:{apikey:SUPABASE_KEY,Authorization:token}});
    check(result.ok,'Sign in again',401);
    const u=await result.json();
    check(u.id && u.email && u.email_confirmed_at,'Confirm your email',403);
    return u;
  }
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','same-origin');
    res.setHeader('X-Content-Type-Options','nosniff');
    function json(data,status=200){res.writeHead(status,{'content-type':'application/json'}); res.end(JSON.stringify(data))}
    try {
      const path=new URL(req.url,env.ORIGIN).pathname;
      const ref=/^\/r\/([a-f0-9-]{36})$/.exec(path)?.[1];
      if(req.method==='GET') {
        if(ref) check(book.post(ref),'Link unavailable',404);
        if(path==='/config') return json({url:SUPABASE_URL,key:SUPABASE_KEY});
        const asset=ref?'/r':path;
        check(Object.hasOwn(assets,asset),'Not found',404);
        if(path!=='/') res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; connect-src 'self' "+new URL(SUPABASE_URL).origin);
        const body=readFileSync(new URL(assets[asset],import.meta.url));
        res.writeHead(200,{'content-type':(path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.svg')?'image/svg+xml':'text/html')+'; charset=utf-8'});
        return res.end(path==='/'?body.toString().replace('<html','<html data-pilot'):body);
      }
      check(req.method==='POST','Method not allowed',405);
      let length=0;const chunks=[];
      for await(const chunk of req){length+=chunk.length;check(length<256000,'Payload too large',413);chunks.push(chunk)}
      const raw=Buffer.concat(chunks);
      if(path==='/stripe'){await pay.webhook(raw,req.headers['stripe-signature']);return json({ok:true})}
      check(req.headers.origin===env.ORIGIN,'Invalid origin',403);
      if(ref) {
        const url=await pay.checkout(ref);
        res.writeHead(303,{Location:url});return res.end();
      }
      check(path==='/api','Not found',404);
      const user=await identity(req.headers.authorization);
      let data;try{data=JSON.parse(raw)}catch{check(false,'Invalid request')}
      const {id}=user;
      let plan={configured:false};
      // A Pro provider failure must not disable creator links or payout access.
      try {plan=await pay.pro?.read()||plan}
      catch {plan={configured:false,unavailable:true}}
      switch(data?.action){
        case 'proCheckout':
          check(book.isOwner(id),'Developer only',403);
          check(plan.configured,'Test billing unavailable');
          check(book.pro.capacity()>=10,'Waiting for ten approved affiliates');
          return json({url:await pay.pro.checkout(plan)});
        case 'portal':
          check(book.isOwner(id),'Developer only',403);
          check(plan.configured,'Test billing unavailable');
          return json({url:await pay.pro.portal()});
        case 'profile':case 'optout':case 'invite':case 'respond':case 'brief':
          book.pro.act(id,data,plan);break;
        case 'read':break;
        case 'apply':book.apply(user,data.handle);break;
        case 'decide':book.decide(id,data.target,data.status);break;
        case 'create':book.create(id,data.label);break;
        case 'disable':book.disable(id,data.post);break;
        case 'connect':return json({url:await pay.onboard(id)});
        case 'pay':await pay.pay(id,data.charge);break;
        default:check(false,'Unknown action');
      }
      const result=book.snapshot(id);
      result.pro=book.pro.snapshot(id,plan);
      if(result.status==='approved' && (env.EDITOR_CODE || env.EDITOR_URL)) result.perk={name:env.EDITOR_NAME||'CutAI',code:env.EDITOR_CODE,url:env.EDITOR_URL};
      json(result);
    }catch(e){
      if(e.status && e.status<500) return json({error:e.message},e.status);
      console.error('Pilot request failed',e.type||e.code||e.status||'internal');
      json({error:'Provider unavailable. Refresh and try again.'},503);
    }
  });
}
if(import.meta.url===pathToFileURL(process.argv[1]).href) {
  const env=process.env;
  for(const key of ['ORIGIN','DEVELOPER_ID','SUPABASE_URL','SUPABASE_KEY','STRIPE_KEY','STRIPE_PRICE','STRIPE_WEBHOOK_SECRET']) check(env[key],key+' required');
  check(env.STRIPE_KEY.startsWith('sk_test_'),'Only Stripe test keys accepted');
  check(new URL(env.ORIGIN).origin===env.ORIGIN && (/^https:\/\//.test(env.ORIGIN)||/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(env.ORIGIN)),'Invalid public origin');
  check(/^https:\/\//.test(env.SUPABASE_URL) && env.SUPABASE_KEY.startsWith('sb_publishable_'),'Use Supabase HTTPS and publishable key only');
  if(env.EDITOR_URL) check(new URL(env.EDITOR_URL).protocol==='https:', 'Editor URL must be HTTPS');
  const book=ledger(env.DATABASE||'pilot.sqlite',env.DEVELOPER_ID);
  server(env,book,payments(book,new Stripe(env.STRIPE_KEY),env)).listen(Number(env.PORT||8787),'127.0.0.1');
}
