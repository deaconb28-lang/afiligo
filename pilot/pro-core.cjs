// Money in integer USD cents. No assumptions about renewals, store fees or tax.
function forecast({active=5, sales=2, price=5999, reward=1500, first=true}={}) {
  const count=active*sales, plan=first?9900:14900;
  const fee=Math.round(reward*.20), unit=price-reward-fee;
  const revenue=count*price, cost=plan+count*(reward+fee);
  return {count,plan,fee,revenue,cost,net:revenue-cost,roi:Math.round((revenue-cost)*100/cost),
    breakEven:unit>0?Math.ceil(plan/unit):null};
}
const pool=[
 ['Maya Chen','Parenting · Kids education','Instagram'],
 ['Jordan Lee','Family finance · Saving','YouTube'],
 ['Sam Rivera','Tech · Study apps','TikTok'],
 ['Ava Parker','Family · Kids activities','Newsletter'],
 ['Noah Bell','Budgeting · Finance','TikTok'],
 ['Priya Shah','Education · Teachers','YouTube'],
 ['Kai Jones','Fitness · Training','Instagram'],
 ['Tess Reed','Health · Wellness','TikTok'],
 ['Lucas Park','Productivity · Tech','Newsletter'],
 ['Ella Diaz','Parenting · Family routines','YouTube'],
 ['Leo Woods','Fitness · Running','TikTok'],
 ['Mia Patel','Study tips · Education','Instagram'],
 ['Owen Cole','Entrepreneurs · Apps','Newsletter'],
 ['Nia Ellis','Kids finance · Family budgeting','Instagram']
].map(([name,bio,channel],id)=>({id,name,bio,channel}));
const groups=['family parenting parents parent family families kids children moms dads',
  'finance financial money investing saving savings budgeting budget literacy',
  'education educational learning lessons teachers teaching study school students',
  'fitness running gym sport workout training','wellness health sleep wellbeing',
  'tech technology productivity apps software developers'];
function terms(text) {
  const words=text.toLowerCase().match(/[a-z0-9]+/g)||[];
  const set=new Set(words.filter(w=>w.length>2 && !['and','the','for','who','with','their','are'].includes(w)));
  for(const group of groups) {
    const [key,...related]=group.split(' ');
    if(related.some(w=>set.has(w))) set.add(key);
  }
  return [...set];
}
// Corpus-weighted information retrieval. Match the audience first, then the channel.
function rank(brief, channel='Any', people=pool) {
  const query=terms(brief), docs=people.map(p=>terms(p.bio));
  const weight=t=>1+Math.log((1+docs.length)/(1+docs.filter(d=>d.includes(t)).length));
  const sum=words=>words.reduce((v,t)=>v+weight(t)**2,0);
  const queryWeight=sum(query);
  return people.map((p,i)=>{
    const shared=query.filter(t=>docs[i].includes(t));
    const overlap=sum(shared)/Math.sqrt(queryWeight*sum(docs[i])||1);
    const preferred=channel!=='Any' && p.channel===channel;
    const score=channel==='Any'?overlap:.7*overlap+(preferred?.3:0);
    return {...p, score, why:[...shared, ...(preferred?[channel]:[])].join(' · ')||'Broader audience'};
  }).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name));
}
module.exports={forecast,rank,pool};
