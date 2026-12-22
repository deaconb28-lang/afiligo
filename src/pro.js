// Demo only. The hosted pilot verifies billing and stores creator consent separately.
let proFirst=true, proActive=5, proSales=2, proPrice=59.99
function proToggle(){
  const on=s.plan==='Pro'
  confirmP(on?'Return to free?':'Activate AfiliGo Pro?',on?'Your demo invitations will be saved.':'Demo only. '+(s.proUsed?'$149 monthly.':'$99 for month one, then $149 monthly.')+' Commissions and fees apply separately.',on?'Return to free':'Activate demo',()=>{
    proFirst=!s.proUsed
    s.proUsed=true
    s.plan=on?'Free':'Pro'
    render()
    notify(on?'Free plan selected':'AfiliGo Pro unlocked · Demo only')
    if(!on)burst(b,32)
  })
}
function proResults(){
  const p=proCore.forecast({first:proFirst,active:proActive,sales:proSales,price:Math.round(100*proPrice),reward:Math.round(100*s.config.fee)})
  const fmt=v=>cash(v/100)
  const y=v=>133-114*v/Math.max(p.cost,p.revenue,1)
  return '<div class="proSheet proDark"><b>Estimated return after campaign costs</b>'+
    '<div class="proCash" style="color:'+(p.net<0?'#ffa89a':'#c1fb47')+'">'+fmt(p.net)+'</div>'+
    '<div>'+p.roi+'% ROI · '+(p.breakEven===null?'No break-even at this price':p.breakEven+' sales to break even')+'</div>'+
    '<svg viewBox="0 0 500 150" width="100%" aria-hidden="true">'+[19,57,95,133].map(h=>'<path d="M14 '+h+'h470" stroke="#393a40"/>').join('')+
    [[p.plan,p.cost,'#b2a0ff'],[0,p.revenue,'#c1fb47']].map(([a,z,color])=>'<path class="drawPro" d="M14 '+y(a)+'L484 '+y(z)+'" stroke="'+color+'" stroke-width="4"/><circle class="proDot" cx="484" cy="'+y(z)+'" fill="'+color+'" r="6"/>').join('')+'</svg>'+
    sp('<small>0 sales</small><small>'+p.count+' sales</small>')+
    sp('<b style="color:#c1fb47">Revenue</b>'+fmt(p.revenue))+
    sp('<b style="color:#b2a0ff">Costs incl. '+fmt(p.plan)+' Pro</b>'+fmt(p.cost))+
    '<small>Example only. Excludes refunds, store fees, taxes and operating costs.</small></div>'
}
function proRefresh(){
  $('proResult').innerHTML=proResults()
  $('activeTotal').textContent=proActive
  $('salesTotal').textContent=proSales
}
function proPlans(){
  const paid=s.plan==='Pro', selected=s.proInvited||[]
  const results=proCore.rank(s.proBrief||audience(),s.proChannel||'Any')
  const matches=[...results.filter(x=>selected.includes(x.id)),...results.filter(x=>!selected.includes(x.id))].slice(0,paid?10:3)
  const dial=(text,key,id,v)=>'<label>'+sp(text+'<b id="'+id+'">'+v+'</b>')+'<input type="range" min="0" max="10" value="'+v+'" oninput="'+key+'=+this.value;proRefresh()"></label>'
  return head('AfiliGo Pro',badge(paid?'Pro · Demo':'Free plan'))+
    '<div class="proBanner">'+sp('<div>'+eyebrow('Developer membership')+h('10 affiliate matches a month')+(s.proUsed?'$149 per month':'$99 for month one, then $149 per month')+' · Creator rewards and fees are separate.</div>'+C(paid?'Return to free':'Try Pro in demo',proToggle,'black'))+'</div>'+
    '<div class="proColumns"><div class="proSheet">'+h('Estimate monthly returns')+
    chips(['First month · $99','Ongoing · $149'],proFirst?0:1,i=>proFirst=!i)+
    '<label>Revenue per sale ($)<input type=number min=0 max=99999 step=.01 value="'+proPrice+'" oninput="proPrice=Math.min(99999,Math.max(0,+this.value||0));proRefresh()"></label>'+
    dial('Affiliates posting','proActive','activeTotal',proActive)+dial('Sales per active affiliate','proSales','salesTotal',proSales)+
    sub('Each sale costs '+cash(s.config.fee)+' in commission plus '+cash(s.config.fee*.2)+' in marketplace fees.')+'</div><div id="proResult">'+proResults()+'</div></div>'+
    sp(h('Find your affiliates')+badge(selected.length+' / 10 invited'))+
    sub('AfiliGo ranks sample profiles by audience and channel. Posting and sales depend on the creator.')+
    '<div class="row proBrief"><input id="proAudience" aria-label="Audience" maxlength=160 value="'+esc(s.proBrief||audience())+'"><select aria-label="Preferred channel" id="proChannel">'+['Any',...channels].map(c=>'<option '+(s.proChannel===c?'selected':'')+'>'+c+'</option>').join('')+'</select>'+
    C('Update matches',()=>{s.proBrief=$('proAudience').value.trim();s.proChannel=$('proChannel').value;proStay()})+'</div>'+
    '<div class="proColumns">'+matches.map((m,i)=>'<div class="proPerson" style="animation-delay:'+i*45+'ms">'+
      (m.id<4?pic('person'+m.id,58,'circle'):'<strong>'+m.name.split(' ').map(w=>w[0]).join('')+'</strong>')+
      line(m.name,m.bio+' · '+m.channel+'<br>Match · '+esc(m.why))+
      (selected.includes(m.id)?badge('Invited ✓'):chip(paid?'Invite':'Unlock',paid?()=>{s.proInvited=[...selected,m.id];proStay();notify('Demo invitation saved for '+m.name)}:proToggle,true))+'</div>').join('')+'</div>'+
    h('Compare costs per sale')+table(['Source','Creator reward','AfiliGo fee','Total cost'],['Developer invite','Marketplace'].map((v,i)=>[v,cash(s.config.fee),cash(s.config.fee*(i?.2:.05)),cash(unit(s.config.fee,i?.2:.05))]))+
    sp(line('Managed recruitment','Request a custom campaign brief for your app.')+chip('Request a demo quote',()=>edit('Describe your campaign',audience(),v=>{s.crm.push(v);notify('Request saved in demo')})))+
    sp(line('Free plan','5% on directly invited creator rewards · 20% on marketplace rewards on either plan')+chip('Invite partners',43))
}
function proStay(){
  const y=b.querySelector('.desk').scrollTop
  render()
  b.querySelector('.desk').scrollTop=y
}
