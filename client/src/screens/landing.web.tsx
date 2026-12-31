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
const arrow=<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 17 17 3M4 3h13v13"/></svg>;
export function Landing(){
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
 <header id="start" className="ag-wrap"><a href="#start">{logo}</a><nav><a href="/creator">For creators</a><a href="/developer">For developers</a><a href="#fees">Pricing</a><a href="#faq">FAQ</a></nav><a className="ag-btn" href="/demo">Explore demo {arrow}</a></header>
 <main>
 <section className="ag-hero ag-wrap">
 <div><div className="ag-tag"><i/> The app affiliate marketplace</div>
 <h1>“What app<br/>is <em>that?</em>”</h1>
 <p>Give your followers a link. Get a commission when they subscribe to an app you recommend.</p>
 <div className="ag-actions"><a href="/creator" className="ag-btn lime">I’m a creator {arrow}</a><a href="/developer" className="ag-btn">I’m a developer {arrow}</a></div>
 <small>Interactive demo · All sales and payments are simulated.</small></div>
 <div className="ag-shot"><img src="/assets/afg/sky.webp" alt="Creator filming a rooftop video on her phone"/>
 <div className="ag-bubble">link please!! <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 17 17 3M4 3h13v13"/></svg></div>
 <a className="ag-sale" aria-label="Preview a sale notification" href="/creator/alerts?preview=1"><span><img src="/assets/afg/mark.svg" alt=""/></span><div><b>New subscriber</b><small>Rocco · Demo sale</small></div><strong>+$15</strong></a></div>
 </section>
 <section className="ag-dark" id="fees"><div className="ag-wrap ag-grid"><div><div className="ag-tag">For developers</div><h2>What’s a new subscriber worth to you?</h2><p>Set a commission, pick your creators and see what each sale costs. You cover the fee. The creator keeps the full commission.</p><a href="/developer" className="ag-text">Open developer workspace {arrow}</a></div>
 <div className="ag-calc"><div className="ag-line">Creator commission <b>${fee}</b></div>
 <input aria-label="Creator commission" data-testid="reward" aria-valuenow={fee} type="range" min="1" max="100" step="1" value={fee} onChange={e=>setFee(+e.target.value)}/>
 <button className="ag-line" aria-label="Creator source" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{sources.find(x=>x[0]===source)?.[1]} <span>{menu?'−':'+'}</span></button>
 {menu && sources.map(([key,label])=><button className="ag-line" key={key} onClick={()=>{setSource(key);setMenu(false)}}>{label}</button>)}
 <div className="ag-line cost">Cost per subscriber<strong data-testid="total">{cash(total)}</strong></div>
 <small>{cash(amount)} to the creator + {cash(total-amount)} to AfiliGo · Demo rates</small>
 <a className="ag-btn lime" href={'/developer/campaigns/new?fee='+fee+'&source='+source}>Try these numbers in a campaign {arrow}</a>
 </div></div></section>
 <section className="ag-wrap ag-grid ag-steps" id="creator-guide"><div><div className="ag-tag">For creators</div><h2>From a comment to a commission.</h2><a className="ag-text" href="/creator">Open creator app {arrow}</a></div>
 <ol>{[['Find an app you’d use.','Compare commissions and check what counts as a sale before you apply.'],['Pitch one video.','Tell the developer who you reach and what you’ll show. Approval unlocks your link.'],['Share the link.','Disclose the partnership and track qualifying subscriptions, refunds and cleared earnings.']].map(([title,copy],i)=><li key={title}><b>0{i+1}</b><div><strong>{title}</strong><p>{copy}</p></div></li>)}</ol></section>
 <aside className="ag-wrap"><div><b>AfiliGo Pro</b><p>Preview 10 creator matches a month. $99 for the first month, then $149/month. Commissions and fees are separate.</p></div><a href="/developer/plans" className="ag-btn">Explore Pro {arrow}</a></aside>
 <section className="ag-wrap ag-grid ag-questions" id="faq"><h2>Good to know.</h2><div>{questions.map(([q,a],i)=><article key={q}><button className="ag-line" aria-expanded={question===i} onClick={()=>setQuestion(question===i?-1:i)}>{q}<span aria-hidden="true">{question===i?'−':'+'}</span></button>{question===i&&<p>{a}</p>}</article>)}</div></section>
 </main>
 <footer className="ag-wrap">{logo}<a href="#fees">Pricing</a><a href="#faq">FAQ</a><a href="#start">Back to top</a></footer>
 </div>
}
const styles=`
.ag{--lime:#c1fb47;--ink:#101110;--paper:#f8f8f2;height:100%;overflow:auto;scroll-behavior:smooth;background:var(--paper);color:var(--ink);font:18px/1.45 Inter400,Arial,sans-serif;letter-spacing:-.035em}
.ag *{box-sizing:border-box}.ag a,.ag button{font:inherit;color:inherit;letter-spacing:inherit;cursor:pointer;text-decoration:none;border:0;background:none;padding:0}.ag a:focus-visible,.ag button:focus-visible,.ag input:focus-visible{outline:4px solid #6090ff;outline-offset:4px}
.ag .ag-wrap{width:min(90%,1340px);margin:auto}.ag header,.ag nav,.ag footer,.ag .ag-line,.ag aside,.ag-actions,.ag-sale,.ag-tag{display:flex;align-items:center;justify-content:space-between}
.ag header{height:96px;border-bottom:1px solid #10111022}.ag nav,.ag footer{gap:32px;font:16px Inter600,Arial,sans-serif}.ag nav a:hover,.ag footer a:hover{text-decoration:underline}.ag-logo{display:block;width:144px;height:auto}
.ag .ag-btn{display:inline-flex;align-items:center;justify-content:center;gap:22px;background:var(--ink);color:white;font:17px Inter600,Arial,sans-serif;padding:18px 25px;border-radius:99px;transition:transform .2s;white-space:nowrap}.ag .ag-btn:hover,.ag .ag-sale:hover{transform:translateY(-4px)}.ag .ag-btn span,.ag .ag-text span{font:22px/1 Arial}.ag header .ag-btn{padding:13px 21px;font-size:15px}.ag .lime{background:var(--lime);color:var(--ink)}
.ag-hero,.ag-grid{display:grid;grid-template-columns:1.04fr 1fr;align-items:center;gap:5%}.ag-hero{padding:clamp(38px,4vw,65px) 0 clamp(64px,6vw,94px)}.ag-tag{justify-content:flex-start;gap:10px;font:600 12px/1.2 monospace;text-transform:uppercase;letter-spacing:.09em}.ag-tag i{width:11px;height:11px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 4px var(--lime);margin-left:4px}
.ag h1,.ag h2{font:normal min(8.37vw,126px)/.94 Tight850,Arial,sans-serif;letter-spacing:-.048em;word-spacing:.035em;margin:.32em 0 .26em}.ag h1{margin-left:-.035em}.ag h1 em{font:italic 1.08em/.85 Georgia,'Times New Roman',serif;letter-spacing:-.065em;background:linear-gradient(transparent 74%,var(--lime) 74% 90%,transparent 90%);padding-right:.08em}
.ag p{font-size:clamp(18px,1.58vw,24px);max-width:22em;line-height:1.42;margin:0 0 1.45em}.ag-actions{justify-content:flex-start;gap:10px}.ag small{display:block;font-size:13px;line-height:1.5;opacity:.75;letter-spacing:-.015em}.ag-hero small{margin-top:17px}
.ag-shot{position:relative;aspect-ratio:1/1.02}.ag-shot>img{width:100%;height:100%;position:absolute;object-fit:cover;object-position:50% 26%;border-radius:32px}
.ag-bubble,.ag .ag-sale{position:absolute;border-radius:20px;background:white;box-shadow:0 10px 32px #0002;font:22px Tight700,Arial;letter-spacing:-.035em}.ag-bubble{right:6%;top:8%;transform:rotate(7deg);padding:13px 21px}.ag-bubble:after{content:'';position:absolute;bottom:-11px;left:21px;border:8px solid transparent;border-top-color:white;border-left-color:white}
.ag .ag-sale{bottom:9%;left:-5%;gap:14px;padding:15px 19px;transform:rotate(-5deg);transition:transform .25s}.ag-sale span{background:var(--lime);padding:10px;border-radius:14px;display:grid}.ag-sale img{width:30px;height:30px}.ag-sale b{font:19px Tight700,Arial}.ag-sale small{font:13px Inter400,Arial;margin:3px 0 0}.ag-sale strong{font:34px Tight800,Arial;margin-left:14px}
.ag-dark{background:var(--ink);color:white}.ag-grid{padding:92px 0;gap:8%}.ag h2{font-size:min(5.7vw,84px);letter-spacing:-.04em;line-height:1}.ag-dark .ag-tag{color:var(--lime)}.ag .ag-text{display:inline-block;font:18px Inter600,Arial;border-bottom:2px solid;padding-bottom:5px}.ag-calc{background:#242622;border-radius:26px;padding:36px}.ag .ag-line{width:100%;text-align:left;gap:10px}.ag-calc input{width:100%;margin:22px 0;accent-color:var(--lime);cursor:pointer}.ag-calc button.ag-line{padding:16px;background:#343632;border-radius:12px;font-size:16px;margin-bottom:6px}.ag .cost{margin-top:25px;border-top:1px solid #ffffff35;padding-top:18px}.cost strong{font:clamp(38px,4vw,62px) Tight800,Arial;color:var(--lime);letter-spacing:-.06em}.ag-calc .ag-btn{margin-top:26px;width:100%;white-space:normal}
.ag ol{padding:0;margin:0}.ag li{display:flex;gap:22px;border-top:1px solid #14141430;padding:23px 0}.ag li b{font:15px monospace;padding:6px 10px;background:var(--lime);align-self:flex-start;border-radius:20px}.ag li strong,.ag aside b{font:28px Tight700,Arial}.ag li p,.ag aside p,.ag article p{font-size:17px;margin:8px 0 0;max-width:38em}
.ag aside{background:var(--lime);padding:36px 4%;gap:30px;border-radius:24px}.ag-questions{align-items:start}.ag article{border-top:1px solid #0003}.ag article button.ag-line{padding:22px 0;font:23px Tight700,Arial}.ag article p{margin:0 0 22px}.ag footer{border-top:1px solid #0002;padding:36px 0}.ag footer img{margin-right:auto}
@media(max-width:1080px){.ag nav{gap:18px}.ag-actions .ag-btn{padding:16px;font-size:15px;gap:9px}.ag-grid{gap:5%}.ag-calc{padding:22px}.ag .ag-sale{scale:.85;transform-origin:left}.ag-hero small{font-size:12px}.ag-bubble{font-size:17px}}
@media(max-width:820px){.ag nav{display:none}.ag header{height:72px}.ag-logo{width:112px}.ag header .ag-btn{padding:11px 16px;font-size:14px;gap:10px}.ag-hero,.ag-grid{grid-template-columns:1fr;gap:34px}.ag .ag-wrap{width:min(89%,580px)}.ag-hero{padding:42px 0 55px}.ag h1{font-size:min(16vw,105px);margin-top:.36em}.ag h2{font-size:min(12vw,66px)}.ag-actions .ag-btn{flex:1;gap:6px;padding:15px 4px;font-size:clamp(12px,3.6vw,17px)}.ag-tag{font-size:10px}.ag-shot{aspect-ratio:1.1}.ag-shot>img{border-radius:22px}.ag .ag-sale{scale:.76;left:2%;bottom:6%}.ag-bubble{font-size:15px;top:6%;padding:10px 14px}.ag-grid{padding:58px 0}.ag aside{display:block;padding:26px}.ag aside a{margin-top:22px}.ag footer{font-size:13px;gap:15px;flex-wrap:wrap}.ag footer img{width:87px}.ag .ag-line,.ag-calc .ag-btn{font-size:16px}.ag-calc{padding:19px}.ag article button.ag-line{font-size:21px}.ag-questions h2{margin:0}.ag-hero small{font-size:11px}}
@media(prefers-reduced-motion:reduce){.ag{scroll-behavior:auto}.ag *{transition:none!important}}
`;
