// Run with Node from anywhere. No external dependencies.
const fs=require('node:fs'), path=require('node:path'), icons=require('../icons.json')
const write=(name,body)=>fs.writeFileSync(path.join(__dirname,name),body+'\n')
for(const dir of ['covers','states']) fs.mkdirSync(path.join(__dirname,dir),{recursive:true})
const colors=['#c1fb47','#cfbafa','#ffbb99','#99e1fe','#ffabc7','#92efcc','#ffdd74','#dadff8']
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const modes={
  orbit:i=>'<circle cx="630" cy="72" r="'+(20+i*26)+'"/>',
  tide:i=>'<path d="M-10 '+(202+i*16)+'q170 -215 365 -90t390 -180"/>',
  steps:i=>'<path d="M'+(50+i*42)+' 320v-75h70v-70h70v-70h70V35h70v-70"/>',
  focus:i=>'<rect x="'+(250+i*16)+'" y="'+(-142+i*16)+'" width="'+(600-i*32)+'" height="'+(600-i*32)+'" rx="'+(260-i*14)+'" transform="rotate(35 550 158)"/>',
  fan:i=>'<path d="M390 333L'+(270+i*i*3)+' -20"/>',
  loops:i=>'<ellipse cx="'+(309+i*22)+'" cy="155" rx="75" ry="129" transform="rotate(-34 '+(309+i*22)+' 155)"/>',
  slope:i=>'<path d="M0 '+(315+i*18)+'C480 340 255 '+(22+i*15)+' 730 '+(-100+i*18)+'"/>',
  tiles:i=>'<path stroke-width="24" stroke-dasharray="24 24" d="M'+(280+i*24)+' 308v-320" transform="rotate(-22 490 170)"/>',
}
const svg=(width,height,body)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+body+'</svg>'
Object.entries(modes).forEach(([name,draw],j)=>{
  for(const dark of [true,false]){
    const bg=dark?'#101113':colors[j],ink=dark?colors[j]:'#101113'
    write('covers/'+name+(dark?'-night':'-day')+'.svg',svg(720,300,
      '<rect width="720" height="300" fill="'+bg+'"/><g fill="none" stroke="'+ink+'" stroke-width="6">'+repeat(16,draw)+'</g><defs><linearGradient id="fade"><stop offset=".2" stop-color="'+bg+'"/><stop offset=".76" stop-color="'+bg+'" stop-opacity="0"/></linearGradient></defs><rect width="720" height="300" fill="url(#fade)"/>'))
  }
})
const states={approved:'badge-check',pending:'clock-3',applied:'send',saved:'bookmark',search:'search',empty:'folder-open',published:'megaphone',firstSale:'coins',cashOut:'wallet',verified:'shield-check',ready:'link',record:'camera',paused:'pause',review:'clipboard',insights:'chart-no-axes-column',invite:'mail'}
Object.entries(states).forEach(([name,key],j)=>{
 const twist=j%2?9:-9
 write('states/'+name+'.svg',svg(320,240,`
 <ellipse cx="160" cy="210" rx="86" ry="8" fill="#101113" opacity=".07"/>
 <g stroke="#101113" stroke-width="5" stroke-linejoin="round">
  <rect x="96" y="46" width="136" height="136" rx="30" transform="rotate(${-twist*2} 164 114)" fill="${colors[j%8]}"/>
  <g transform="rotate(${twist} 160 122)">
   <rect x="87" y="56" width="138" height="138" rx="32" fill="#101113"/>
   <rect x="91" y="49" width="138" height="138" rx="32" fill="white"/>
   <g transform="translate(118 76) scale(3.5)" fill="none" stroke-linecap="round" stroke-width="2">${icons[key]}</g>
  </g>
  <path d="M253 24q1 28 28 30-27 1-28 29-3-28-29-29 26-2 29-30Z" fill="#c1fb47"/>
  <path d="M62 135q1 18 18 19-17 1-18 19-2-18-18-19 16-1 18-19Z" fill="#ffda65"/>
 </g>`))
})
let md='# AfiliGo reserve artwork\n\nPick only the files you need. The standalone HTML and Expo builds do not bundle this folder. Copy selected WebPs into client/assets and use a static require as in the import map. For SVG use an SVG renderer or export to PNG. Run node assets/reserve/build.cjs to rebuild the vectors and catalog. State symbols use Lucide under [these notices](../NOTICES.txt). Source sheets live in [design/Sources](../../design/Sources). The A in Archive is retired.\n'
let imports=''
for(const dir of ['categories','rewards','covers','states']){
 const files=fs.readdirSync(path.join(__dirname,dir)).sort()
 md+='\n## '+dir+'\n\n| | | | |\n|---|---|---|---|\n'
 for(let i=0;i<files.length;i+=4)md+='|'+files.slice(i,i+4).map(f=>'<img width="135" alt="'+f+'" src="'+dir+'/'+f+'"><br>'+f).join('|')+'|\n'
 if(files[0].endsWith('.webp')) imports+='export const '+dir+' = {\n'+files.map(f=>"  "+f.split('.')[0]+": require('./"+dir+"/"+f+"'),").join('\n')+'\n} as const;\n'
}
write('README.md',md)
write('imports.ts',imports)
