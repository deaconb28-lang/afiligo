import { Asset } from 'expo-asset';
import images from '@/ui/images';
import { useEffect, useState } from 'react';
import { creatorEntry, developerEntry } from '@/lib/nav';
import { cash, feeRate, unit, type Source } from '@/lib/model';

const legacy = new Map<string,()=>string>([
 ['creator',creatorEntry],['developer',developerEntry],['demo',()=>'/demo'],
 ['alerts',()=>'/creator/alerts?preview=1'],['assistant',()=>'/developer/assistant'],
 ['draft',()=>'/developer/campaigns/new?fee=15&source=Marketplace']
]);
const questions=[
 ['When do I get my link?', 'Connect a social account and tell the developer how you’d show their app. Once they approve you, create a tracking link for that campaign.'],
 ['What counts as a sale?', 'Each listing sets its own rules. In the Rocco demo a new customer must buy an annual plan within 30 days of following your link. A download alone doesn’t count.'],
 ['When can I cash out?', 'Rocco holds commissions for 30 days in the demo to allow for refunds. Try advancing the clock in Events to see a pending sale clear. No real money moves.'],
 ['Can I try both sides?', 'Yes. Switch between Creator and Developer in the demo. Apply to a campaign, approve yourself from the developer workspace and simulate your first sale.']
];
const sources: [Source,string][]=[['Marketplace','AfiliGo marketplace · 20%'],['Direct','My own invitation · 5%']];
const logo=<img className="ag-logo" src="/assets/afg/wordmark.svg" alt="AfiliGo"/>;
const arrow=<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M2 10H18M11 3l7 7-7 7"/></svg>;
const apps = ['Rocco','Form','Rescued','Recall'] as const;
const views = [
  ['Overview','Which creators brought in subscribers?', 'Review clicks, paid subscriptions and commissions for each creator in your campaign.', 'Open developer workspace','/developer','overview'],
  ['Marketplace','Find an app your audience will use.', 'Compare rates, check the qualifying purchase and tell the developer how you’d show the app.', 'Browse as a creator','/creator','discovery'],
  ['Earnings','See when a sale clears.', 'Check the commission on a referral and follow it from pending to available after the refund window.', 'Try the creator demo','/creator','earnings'],
] as const;
const pictures=Object.fromEntries([...apps,'overview','discovery','earnings'].map(name=>[name,Asset.fromModule(images[name as keyof typeof images]).uri]));
export function Landing(){
 const [view,setView]=useState(0);
 const [fee,setFee]=useState(15),[source,setSource]=useState<Source>('Marketplace');
 const [menu,setMenu]=useState(false),[question,setQuestion]=useState(-1);
 const amount=fee*100,total=unit(amount,feeRate(source));
 useEffect(()=>{
   const follow=()=>{
     const key=location.hash.slice(1),route=legacy.get(key);
     if(route)location.replace(route());
     else if(key)document.getElementById(key)?.scrollIntoView();
   };
   follow();window.addEventListener('hashchange',follow);
   return ()=>window.removeEventListener('hashchange',follow);
 },[]);
 return <div className="ag" id="ag-scroll">
 <style>{styles}</style>
 <header id="start" className="ag-wrap">
 <a href="#start" aria-label="AfiliGo home">{logo}</a>
 <nav aria-label="Main"><a href="#product">Product</a><a href="#fees">Pricing</a><a href="#faq">FAQ</a><a href="#creator-guide">For creators</a></nav>
 <div className="links"><a className="ag-btn pale" href="/demo">Explore demo</a><a className="ag-btn" href="/developer">Get started {arrow}</a></div>
 </header>
 <main>
 <section className="hero">
 <h1>Grow your app with creators.<br/>Pay per subscriber.</h1>
 <ul>{['Set your commission','Approve creators','Track sales by referral link'].map(x=><li key={x}>{arrow}{x}</li>)}</ul>
 <a href="/developer" className="ag-btn primary" aria-label="I’m a developer">Build a campaign {arrow}</a>
 <a href="/creator" className="secondary" aria-label="I’m a creator">I’m a creator</a>
 <div className="apps"><small>Explore the sample campaigns</small><div>{apps.map(n=><a key={n} href="/creator" aria-label={'See '+n+' in the demo marketplace'}><img src={pictures[n]} alt=""/>{n}</a>)}</div></div>
 </section>
 <section id="product" className="product ag-wrap">
 <h2>Follow a sale from both sides.</h2>
 <p>Try a sample campaign. All subscriptions and payments are simulated.</p>
 <div className="switch">{views.map(([name],i)=><button key={name} aria-pressed={i===view} onClick={()=>setView(i)}>{name}</button>)}</div>
 <div className="stage">
 <div className="copy" key={view}><h3>{views[view][1]}</h3><p>{views[view][2]}</p>
 <a className="ag-text" href={views[view][4]}>{views[view][3]} {arrow}</a></div>
 <div className={'device '+(view===0?'desktop':'phone')}><img key={view} src={pictures[views[view][5]]} alt={views[view][0]+' in the AfiliGo demo'}/></div>
 </div>
 <a href="/creator/alerts?preview=1" className="notification" aria-label="Preview a sale notification"><img src="/assets/afg/mark.svg" alt=""/>Preview a sale notification {arrow}</a>
 </section>
 <section className="ag-dark" id="fees"><div className="ag-wrap ag-grid"><div><div className="ag-tag">Campaign pricing</div><h2>What will each subscriber cost?</h2><p>Choose a commission and see how the fee changes when you invite a creator yourself.</p><a href="/developer" className="ag-text">Set up your app {arrow}</a></div>
 <div className="ag-calc"><div className="ag-line">Creator commission <b>${fee}</b></div>
 <input aria-label="Creator commission" data-testid="reward" aria-valuenow={fee} type="range" min="1" max="100" step="1" value={fee} onChange={e=>setFee(+e.target.value)}/>
 <button className="ag-line" aria-label="Creator source" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{sources.find(x=>x[0]===source)?.[1]} <span>{menu?'−':'+'}</span></button>
 {menu && sources.map(([key,label])=><button className="ag-line" key={key} onClick={()=>{setSource(key);setMenu(false)}}>{label}</button>)}
 <div className="ag-line cost">Cost per subscriber<strong data-testid="total">{cash(total)}</strong></div>
 <small>{cash(amount)} to the creator + {cash(total-amount)} to AfiliGo · Demo rates</small>
 <a className="ag-btn lime" href={'/developer/campaigns/new?fee='+fee+'&source='+source}>Try these numbers in a campaign {arrow}</a>
 </div></div></section>
 <section className="ag-wrap ag-grid ag-steps" id="creator-guide"><div><div className="ag-tag">For creators</div><h2>How to get your first referral link.</h2><a className="ag-text" href="/creator">Open creator app {arrow}</a></div>
 <ol>{[['Find an app you’d use.','Compare commissions and check what counts as a sale before you apply.'],['Send your idea.','Tell the developer who you reach and what you’ll show. Approval unlocks your link.'],['Share the link.','Disclose the partnership and track qualifying subscriptions, refunds and cleared earnings.']].map(([title,copy],i)=><li key={title}><b>0{i+1}</b><div><strong>{title}</strong><p>{copy}</p></div></li>)}</ol></section>
 <aside className="ag-wrap"><div><b>AfiliGo Pro</b><p>Preview 10 creator matches a month. $99 for the first month, then $149/month. Commissions and fees are separate.</p></div><a href="/developer/plans" className="ag-btn">Explore Pro {arrow}</a></aside>
 <section className="ag-wrap ag-grid ag-questions" id="faq"><h2>Common questions</h2><div>{questions.map(([q,a],i)=><article key={q}><button className="ag-line" aria-expanded={question===i} onClick={()=>setQuestion(question===i?-1:i)}>{q}<span aria-hidden="true">{question===i?'−':'+'}</span></button>{question===i&&<p>{a}</p>}</article>)}</div></section>
 </main>
 <footer className="ag-wrap">{logo}<a href="#fees">Pricing</a><a href="#faq">FAQ</a><a href="#start">Back to top</a></footer>
 </div>
}
const styles=`
.ag{--ink:#17181b;--muted:#585f68;--line:#dfe3e8;height:100%;overflow:auto;scroll-behavior:smooth;color:var(--ink);background:radial-gradient(ellipse 73% 710px at 50% 3%,#e1e9f6 0%,#eff3f9 47%,#fff 96%) no-repeat,#fff;font:16px/1.5 Inter400,Arial,sans-serif;letter-spacing:-.025em}
.ag *{box-sizing:border-box}.ag a,.ag button{color:inherit;text-decoration:none;cursor:pointer;font:inherit;letter-spacing:inherit;border:0;background:none;padding:0}.ag :focus-visible{outline:3px solid #5187dd;outline-offset:4px}.ag .ag-wrap{width:min(89%,1160px);margin:auto}.ag header,.ag nav,.ag .links,.ag .ag-btn,.ag .ag-text,.ag .notification,.apps div,.apps a,.hero ul,.hero li,.ag aside,.ag footer,.ag .ag-line{display:flex;align-items:center}
.ag header,.ag aside,.ag footer,.ag .ag-line{justify-content:space-between}.ag header{height:82px;gap:18px}.ag .ag-logo{width:146px;display:block}.ag nav{gap:32px}.ag nav a,.ag footer a,.ag .secondary{font:14px Inter600,Arial,sans-serif}.ag nav a:hover,.ag footer a:hover,.ag .secondary:hover{text-decoration:underline;text-underline-offset:4px}.ag .links{gap:10px}
.ag .ag-btn{display:inline-flex;justify-content:center;gap:10px;padding:14px 22px;white-space:nowrap;background:linear-gradient(114deg,#090909,#292929 33%,#080808 60%,#232323 80%,#080808);color:white;border-radius:60px;font:15px Inter600,Arial,sans-serif;box-shadow:0 2px 3px #0002,inset 0 1px 1px #ffffff35;transition:transform .2s,box-shadow .2s}
.ag .ag-btn:hover{transform:translateY(-2px);box-shadow:0 6px 15px #0002}.ag .pale{background:white;color:var(--ink);border:1px solid #0001}.ag header .ag-btn{font-size:14px;padding:12px 18px}
.ag h1,.ag h2,.ag h3,.ag p,.ag ol,.ag ul{margin:0;padding:0}.ag h1,.ag h2,.ag h3{font:normal clamp(42px,5.45vw,81px)/1.055 Tight670,Arial,sans-serif;letter-spacing:-.049em;text-wrap:balance}.hero{text-align:center;padding:clamp(50px,5.4vw,90px) 3% 75px;border-bottom:1px solid #0001}.ag h1{color:#232528}.hero ul{justify-content:center;gap:32px;margin:32px auto 34px;list-style:none;font:17px Inter480,Arial,sans-serif}.hero li{gap:9px}.hero li svg{color:#646973;width:15px}.ag .primary{padding:17px 29px;font-size:16px}.ag .secondary{display:block;width:max-content;margin:15px auto 0;color:#464c54}
.apps{margin:53px auto 0}.ag small{font-size:14px;line-height:1.5;letter-spacing:-.014em;display:block;color:var(--muted)}.apps div{justify-content:center;gap:clamp(36px,6vw,98px);margin-top:25px}.apps a{gap:10px;font:27px Tight700,Arial,sans-serif;letter-spacing:-.035em;filter:grayscale(1);opacity:.7;transition:filter .2s,opacity .2s}.apps a:hover,.apps a:focus-visible{filter:none;opacity:1}.apps img{width:34px;border-radius:9px}
.ag h2{font-size:clamp(37px,4.25vw,61px)}.ag p{color:var(--muted);font-size:18px;line-height:1.5;margin-top:18px}.product{text-align:center;padding:78px 0}.switch{display:inline-flex;background:#f0f2f5;border:1px solid #0001;border-radius:44px;padding:5px;margin:30px 0 23px}.ag .switch button{padding:12px 23px;border-radius:35px;font:15px Inter600,Arial}.switch button[aria-pressed=true]{background:white;box-shadow:0 1px 5px #0002}
.stage{display:grid;align-items:center;grid-template-columns:35% 65%;text-align:left;height:clamp(425px,39vw,540px);background:linear-gradient(120deg,#f3f6fa,#dee8f8);padding:0 0 0 5%;gap:6%;overflow:hidden;border-radius:32px;border:1px solid #0001}.ag h3{font-size:clamp(32px,3.25vw,46px)}.ag .ag-text,.ag .notification{gap:10px;display:inline-flex;font:16px Inter600,Arial;margin-top:26px}.ag .ag-text:hover,.ag .notification:hover{text-decoration:underline}.device{background:white;border-radius:16px;box-shadow:0 14px 45px #354b7126;overflow:hidden}.device img{width:100%;height:auto;display:block}.desktop{padding:2%;margin-right:4%}.phone{width:min(54%,310px);justify-self:center;border:7px solid #1f2023;border-radius:41px;align-self:start;margin:40px 12% 0 0}.phone img{padding:4px 0}.ag .notification img{width:22px}.ag .notification{font-size:14px}
.ag-grid{display:grid;grid-template-columns:1fr 1fr;gap:9%;align-items:center;padding:86px 0}.ag-tag{display:block;font:15px Inter600,Arial;color:#646b78;margin-bottom:18px}.ag-dark{background:#f6f7fa}.ag-calc{background:#fff;border-radius:24px;box-shadow:0 8px 26px #23355a0a;border:1px solid var(--line);padding:35px}.ag .ag-line{width:100%;text-align:left;gap:8px}.ag-calc input{accent-color:#151515;width:100%;margin:24px 0}.ag-calc button.ag-line{background:#f2f4f7;border-radius:11px;padding:16px;margin-bottom:5px}.ag .cost{margin:20px 0 5px;padding-top:18px;border-top:1px solid var(--line)}.cost strong{font:clamp(34px,4vw,54px) Tight700,Arial;letter-spacing:-.05em}.ag-calc .ag-btn{margin-top:25px;width:100%;white-space:normal}
.ag ol li{list-style:none;display:flex;gap:20px;padding:24px 0;border-top:1px solid var(--line)}.ag ol li b{color:#676d76;font:16px Inter600,Arial;padding-top:4px}.ag ol strong,.ag aside b,.ag article button.ag-line{font:24px Tight650,Arial;letter-spacing:-.025em}.ag ol p,.ag article p,.ag aside p{font-size:16px;margin:8px 0 0;max-width:40em}.ag aside{background:#eaf0fa;gap:20px;padding:38px 4%;border-radius:24px}.ag-questions{align-items:start}.ag article{border-top:1px solid var(--line)}.ag article button.ag-line{padding:21px 0;font-size:22px}.ag article p{margin:0 0 20px}.ag footer{border-top:1px solid var(--line);padding:34px 0;gap:24px}.ag footer img{margin-right:auto}
@media(max-width:1000px){.ag nav{gap:17px}.ag header .ag-btn{font-size:13px;padding:11px 14px}.ag .ag-logo{width:118px}.hero ul{gap:20px;font-size:15px}.ag .ag-wrap{width:92%}.ag-grid{gap:6%}.ag-calc{padding:23px}.stage{grid-template-columns:40% 60%;gap:4%}}
@media(max-width:810px){.ag nav{display:none}.ag .ag-wrap{width:min(90%,620px)}.ag header{height:68px;gap:8px}.ag .links{gap:8px}.hero{padding:56px 4% 48px}.ag h1{font-size:clamp(36px,9.3vw,59px);line-height:1.07}.hero ul{width:max-content;flex-direction:column;align-items:flex-start;gap:13px;margin:27px auto}.ag .primary{font-size:15px;padding:16px 25px}.apps{margin-top:42px}.apps div{gap:5%;margin-top:20px}.apps a{flex-direction:column;gap:6px;font-size:18px}.apps img{width:30px}.ag small{font-size:13px}.product{padding:51px 0}.ag h2{font-size:clamp(34px,8.5vw,47px)}.ag p{font-size:16px}.ag .switch button{padding:11px 14px;font-size:13px}.stage{height:auto;display:flex;flex-direction:column;align-items:stretch;gap:28px;padding:30px 22px 0;border-radius:22px}.device{margin:0 auto -4%;width:100%}.phone{margin:0 auto;width:80%;max-height:350px;border-radius:33px 33px 0 0;border-bottom:0}.ag .ag-text{margin-top:18px}.ag-grid{padding:52px 0;grid-template-columns:1fr;gap:30px}.ag aside{display:block;padding:27px}.ag aside a{margin-top:20px}.ag footer{gap:16px;flex-wrap:wrap}.ag footer .ag-logo{width:90px}.ag article button.ag-line{font-size:20px}}
@media(max-width:500px){.ag .links .pale{display:none}.ag .ag-logo{width:111px}.ag .switch button{padding:10px 9px}.ag .ag-calc{padding:18px}.ag .ag-calc .ag-btn{padding:13px;font-size:14px}.ag .ag-line{font-size:14px}}
@media(prefers-reduced-motion:reduce){.ag{scroll-behavior:auto}.ag *{transition:none!important}}
`;
