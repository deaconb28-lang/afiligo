// Keep internal IDs stable, including after a reset or back gesture.
const screens=[32,1,2,3,4,5,6,7,39,33,8,9,13,14,10,11,12,15,17,19,20,18,48,35,21,25,26,41,23,24,42,27,43,28,46,47,44,22,45,29,30,31]
const labels={32:'Choose role',33:'My campaigns',35:'Settings',42:'Applications',18:'Profile & storefront',48:'Public profile'}
$('jump').replaceChildren(...screens.map((n,i)=>new Option((i+1)+'  '+(labels[n]||titles[n-1]),n)))
const nextScreen=()=>screens[(screens.indexOf(page)+1)%screens.length]
const approved=i=>s.applications[i]?.status==='Approved'
const pendingApps=()=>Object.keys(s.applications).map(Number).filter(i=>s.applications[i].status==='Pending')
const activeLink=i=>approved(i)&&s.links.find(l=>l.name===apps[i]&&!l.archived)

function rolePicker(){
    return '<div class="pick greenbox">'+wave+'<img class=pickLogo src="__MARK__" alt=""></div>'+ttl('How will you use AfiliGo?')+
    [['Creator','Earn commission by sharing apps you love.','user-round'],['Developer','Grow your app with approved affiliates.','layers']].map(([title,desc,icon],i)=>
    B('<span class="ico on">'+ic(icon,32)+'</span>'+line(title,desc)+arrow,i?developerEntry():s.connected?6:1,'role row light',title)).join('')+
    (document.documentElement.hasAttribute("data-pilot")?B("Rocco pilot sign in",()=>location.assign("/pilot"),"chip"):"")+flex+mid(sub('You can switch roles anytime.'))
}
function details(i){
    const a=s.applications[i],v=rating(i),pending=a?.status==='Pending'
    return (i?mid(pic(apps[i],100)):pic('banner',0,'cover'))+sp(ttl(apps[i])+mini('App trust ↗',39))+
    sub(i?desc[i]:esc(audience()))+boxy(h(offer(i))+sub((i?30:s.window)+' day attribution · '+(i?30:s.days)+' day hold'))+
    sp(stat(v.fresh?'New':cash(v.epc),'Per click')+stat(v.fresh?'—':v.win+'%','Earned')+stat(i?'Open':money(free()),'Available'))+
    (a?note(ic(approved(i)?'badge-check':'clock-3')+line(a.status==='Pending'?'Application pending':a.status,esc(a.reason||'The app owner will review your profile.'))):sub('Apply with your profile. The app owner must approve you before you can create links.'))+
    toolsButton(i)+earnButton()+flex+(approved(i)?C('Get my link',enroll):pending?C('View application',33,'outline'):C(a?'Apply again':'Apply to promote',applyNow))+
    (approved(i)?C('Brand assets',10,'outline'):'')
}
function applyNow(){
    if(!profileCheck()||(!app&&!eligible()))return
    const i=app
    if(s.applications[i]?.status==='Pending'||approved(i))return
    openP('Apply to '+apps[i],'The app owner will see your public profile, channel and performance.')
    row('Channel',s.social+' · @'+s.handle)
    const pitch=input('How will you share this app?','I’ll share a short demo with my audience on '+s.social+'.','area')
    btn('Submit application',()=>{
        if(!pitch.value.trim())return notify('Add a short introduction')
        s.applications[i]={status:'Pending',pitch:pitch.value.trim().slice(0,500),channel:s.social}
        go(33);notify('Application sent to '+apps[i])
    },'lime')
}
function partnerships(){
    return sp(ttl('Campaigns')+ib('plus',6,'Find campaign'))+
    C(ic('link')+'My links',13,'black')+
    (s.invites.some(x=>x.id===0&&!x.accepted)?soft(line('Rocco invitation','Accept to apply directly')+mini('Accept',acceptInvite,true)):'')+
    ['Pending','Approved','Declined'].map(status=>{
        const ids=apps.map((_,i)=>i).filter(i=>s.applications[i]?.status===status)
        return ids.length?'<div>'+eyebrow(status)+ids.map(i=>menu(pic(apps[i],58),apps[i],()=>openApp(i),status==='Approved'?offer(i):status==='Pending'?'Waiting for review':'View feedback',arrow,'sep')).join('')+'</div>':''
    }).join('')+flex+C('Discover more apps',6,'outline')
}
function decision(i,yes){
    const a=s.applications[i]
    if(a?.status!=='Pending')return
    const finish=reason=>{
        a.status=yes?'Approved':'Declined';a.reason=reason
        if(yes&&!s.joined.includes(i))s.joined.push(i)
        recordNotice(apps[i]+(yes?' approved you':' application declined'),reason,i)
        render();if(yes)burst(b);notify('Creator notified')
    }
    if(yes)return finish('You can now create your affiliate link.')
    openP('Decline application','Give Maya feedback before she reapplies.')
    let reason=input('Feedback','Please include a specific example for this audience.','area')
    btn('Confirm decline',()=>finish(reason.value.trim()||'You can apply again.'),'black')
}
function reviewPage(){
    let ids=Object.keys(s.applications).map(Number).filter(i=>s.applications[i].pitch)
    ids.sort((i,j)=>Number(s.applications[j].status==='Pending')-Number(s.applications[i].status==='Pending'))
    return head('Applications',badge(pendingApps().length+' pending'))+
    sub('Demo inbox for all app owners. Each decision applies to one app.')+
    (ids.length?'<div class="stack scroll">'+ids.map(i=>{
        const a=s.applications[i]
        return edge(sp(r(pic(apps[i],55)+h(apps[i]))+badge(a.status))+r(pic('face',62,'circle')+line('Maya Chen','@'+esc(s.handle)+' · '+esc(a.channel))+flex+chip('View profile',48))+
        sub(esc(a.pitch))+(a.status==='Pending'?r(C('Approve',()=>decision(i,true))+C('Decline',()=>decision(i,false),'outline')):sp(sub(esc(a.reason))+chip('Creator view',()=>openApp(i)))))
    }).join('')+'</div>':edge(h('No applications yet')+sub('Creators apply from campaign details. Approve an application to unlock affiliate links.')+C('Try the creator flow',s.connected?6:1)))
}
function storefront(pub){
    const ids=s.store.filter(activeLink)
    return sp(h(pub?'Creator profile':'My profile')+(pub?mini('Back',back):mini('Public view',48)))+
    r(pic('face',90,'circle')+line('Maya Chen','@'+esc(s.handle))+(s.connected?ic('badge-check',32):''))+
    sub(esc(s.bio))+boxy(eyebrow('Affiliate performance')+sp(stat(s.links.reduce((v,l)=>v+l.sales,0),'Sales')+stat(s.joined.length,'Apps')+stat(s.links.reduce((v,l)=>v+l.clicks,0),'Clicks')))+
    (pub?'':sp(mini('Edit profile',storeEdit)+mini('Copy link',()=>copy('https://afiligo.to/'+s.handle))+mini('Add app',addStore,true)))+
    h('My picks')+sub('I earn a commission if you subscribe through my links.')+
    '<div>'+ids.map(i=>menu(pic(apps[i],55),apps[i],()=>pub?visit(i):storeItem(i,s.store.indexOf(i)),desc[i],pub?arrow:ic('ellipsis'),'sep')).join('')+'</div>'+
    (pub?C('Join AfiliGo',32):'')
}
function settingsPage(){
    return ttl('Settings')+menu('badge-check','Connected channels',3,s.connected?s.social:'Connect a channel')+menu('bookmark','Saved apps',()=>catalog(-1))+menu('landmark','Payout method',bank,s.method)+menu('bell','Notifications',15)+menu('refresh-cw','Switch role',32)+menu('log-out','Sign out',()=>{s.connected=false;stack=[];page=32;render()})
}
function recordNotice(title,body,i,id){
    s.inbox.unshift({title,body,i,id});s.unread++;save()
}
function chime(){
    try{
        const ac=new AudioContext()
        ;[1175,1760,2349].forEach((hz,i)=>{
            const osc=ac.createOscillator(),gain=ac.createGain(),at=ac.currentTime+[0,.105,.115][i]
            osc.frequency.value=hz;osc.connect(gain);gain.connect(ac.destination)
            gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(i===2?.022:.08,at+.01)
            gain.gain.exponentialRampToValueAtTime(.0001,at+.45);osc.start(at);osc.stop(at+.5)
        })
        setTimeout(()=>ac.close(),850)
    }catch{}
}
function showCha(){
    openP('Ch-ching!','Sample notification · Your balance stays the same.')
    d.insertAdjacentHTML('beforeend','<div class="cha">'+pic('Rocco',54)+line('Rocco · New subscriber','Commission pending')+'<b>+'+cash(s.fee)+'</b></div>')
    btn('View notifications',()=>go(15),'lime');btn('Replay',showCha)
    if(s.sound)chime();burst(d,26)
}
function notifications(){
    return ttl('Notifications')+B('<div class=stack><b>Ch-ching!</b><small>Preview a sale notification</small></div>'+ic('play',34),showCha,'greenbox between previewAlert','Show notifications')+
    menu(s.sound?'volume-2':'volume-x','Sale sound',()=>{s.sound=!s.sound;render();if(s.sound)chime()},'',badge(s.sound?'On':'Off'))+
    h('Recent activity')+'<div>'+s.inbox.map(x=>menu(pic(apps[x.i],52),esc(x.title),()=>x.id?receipt(s.events.find(e=>e.id===x.id)):openApp(x.i),esc(x.body),arrow,'sep')).join('')+
    menu('badge-check','Welcome to AfiliGo',6,'Apply to an app to start earning.',arrow,'sep')+'</div>'
}
function fundingPage(){
    return head('Funding',C('Add funds',topUp,'black'))+kpis(['Available','Committed','Budget'],[free(),s.spent,s.cap].map(money))+progress(s.spent/s.cap*100)+twocol(edge(h('Affiliate controls')+sp('Budget alert'+badge(s.alert+'%'))+sp('Auto-pause'+badge(s.auto?'On':'Off'))+chip('Billing controls',22)+chip('Test fraud checks',fraudTest)+sub((s.blocked||0)+' events blocked')),edge(h('Disputes')+(s.events.filter(e=>e.status==='Disputed').map(e=>B(e.type+' · '+cash(e.pay),()=>resolveEvent(e),'note light')).join('')||badge('No disputed payments'))))
}



