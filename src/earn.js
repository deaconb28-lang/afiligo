// An editor invite is a creator tool, never the link shared with viewers.
const editorInvite = { name: 'CutAI', code: '' }

function earnGuide() {
    openP('How to earn', 'Earn a commission when someone buys through your link. Views and clicks alone don’t pay.')
    const step = (title, detail) => {
        el('strong', d, title)
        el('p', d, detail)
    }
    step('1  •  Pick an app you actually use', 'Check the payout and which purchases count. Apply to promote. Once the developer approves you, tap Get my link.')
    step('2  •  Film a quick demo', 'Show a problem, record one feature that solves it, then show the result. Edit in your favorite app.')
    if (editorInvite.code) {
        el('p', d, editorInvite.name+' editor referral code · '+editorInvite.code)
        btn('Copy editor code', () => copy(editorInvite.code))
    } else el('p', d, editorInvite.name+' editor referral code · Coming soon', 'editorSoon')
    step('3  •  Use your link everywhere you post', 'Add your AfiliGo link to the description, a Story sticker or your bio. Tell viewers where to tap. Say “I earn a commission if you subscribe through my link.”')
    step('4  •  Track sales in Earnings', 'Qualifying sales appear as pending. After the hold, you can cash out available earnings. Refunds can reverse commissions.')
    const chart = el('div',d,null,'upside')
    chart.innerHTML = '<small>ONE POST  /  EXAMPLE</small><h3>One fee or every sale?</h3><div>$15 per qualifying sale vs. a $150 flat UGC fee</div><svg viewBox="0 0 320 153" role="img" aria-label="At 0 sales you earn zero. At 10 sales both pay $150. At 20 sales affiliate earnings reach $300."><path d="M12 120H304M12 18H304" stroke="#393a40"/><path d="M12 69H304" stroke="#fff" stroke-dasharray="5 5"/><path d="M12 120L304 18" stroke="#c1fb47" stroke-width="4"/><g fill="#c1fb47"><circle cx="12" cy="120" r="5"/><circle cx="158" cy="69" r="6"/><circle cx="304" cy="18" r="5"/></g><g fill="white" font-size="13" font-weight="650"><text x="12" y="59">UGC $150</text><text x="302" y="44" fill="#c1fb47" text-anchor="end">$300</text><text x="12" y="142">0 sales</text><text x="158" y="142" text-anchor="middle">10</text><text x="304" y="142" text-anchor="end">20 sales</text></g></svg><b>10 sales tie. From 11, you earn more.</b><p>With fewer sales, the flat fee wins. No sales means $0 in commission. Rates and eligibility vary by campaign.</p>'
    btn('Got it', () => {}, 'lime')
}
const earnButton = () => B('How to earn', earnGuide, 'chip')

function creatorTools(i, index=0) {
    const rate=i?rates[i]:s.config.fee
    openP(apps[i]+' creator kit',cash(rate)+' per qualifying subscriber. Estimates only.')
    const total=el('h2',d,'')
    const range=input('Qualifying sales',10,'range')
    range.min=0;range.max=100
    const delta=el('p',d,'')
    range.oninput=()=>{
        const earnings=round(rate*Number(range.value)), gap=round(earnings-150)
        total.textContent=range.value+' sales · '+cash(earnings)
        delta.textContent=gap===0?'Equal to a $150 flat UGC fee.':cash(Math.abs(gap))+(gap>0?' more':' less')+' than a $150 flat UGC fee.'
    }
    range.oninput()
    const [hook,shot]=filmScripts[i][index]
    const script='0–3s  “'+hook+'”\n\n3–15s  '+shot+'\n\n15–20s  “Try '+apps[i]+' through my link in bio. I earn a commission if you subscribe.”'
    el('strong',d,'20-second script · '+(index+1)+' of 2')
    el('p',d,script)
    btn('Copy script',()=>copy(script),'lime')
    btn('Another script',()=>creatorTools(i,1-index))
    btn('Use opening in caption',()=>{s.caption=hook+' Try '+apps[i]+' via my link in bio.';go(12)})
    const links=s.links.filter(l=>l.name===apps[i]&&!l.archived)
    if(approved(i)&&s.connected)for(const l of links)btn('Copy caption · '+l.label,()=>copy(disclosure+'\n'+hook+' Try '+apps[i]+' here https://'+l.path))
    else el('p',d,'Apply and get approved before sharing a personal link.')
    btn('How to earn',earnGuide)
}
const toolsButton=i=>B('Scripts & earnings calculator',()=>creatorTools(i),'chip')
