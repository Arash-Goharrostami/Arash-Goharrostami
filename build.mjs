import {scenes} from './scenes.mjs'
import {readFileSync,mkdirSync,writeFileSync as write} from 'node:fs'
const owner='Arash-Goharrostami'
const site='https://arash.goharrostami.ir'
const repo='workPlace-threeJS'
const projects=[
 ['portfolio','Interactive 3D Portfolio','Explore my work through a virtual desk built with Three.js.',site],
 ['cdm','CDM · Concurrent Download Manager','A Rust download manager with parallel transfers, pause and resume.',null],
 ['architects','Ramsar Architects Association','Website for the local architecture community in Ramsar.',null],
 ['nikahome','NikaHome','Online bedding store for pillows, duvets and bed linen.',null]
]
let stats=''
if(!process.argv.includes('--offline')){
 const res=await fetch('https://api.github.com/repos/'+owner+'/'+repo)
 if(!res.ok) throw Error('GitHub API '+res.status)
 const data=await res.json()
 stats='   ·   '+data.stargazers_count+' stars   ·   '+data.forks_count+' forks'
}
const text=(x,y,s,size=17,c='#eee',w=500)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${w}" fill="${c}">${s}</text>`
const box=(x,y,w,h,c,r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const svg=(w,h,body,bg='#242424')=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${box(0,0,w,h,bg)}${body}</svg>`
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const stroke=(d,c='#eee',w=2,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
const tag=(s,c='#aaa')=>text(28,36,s,14,c,700)
const photo=readFileSync('arash.png').toString('base64')
const poster=readFileSync('linkedin.jpg').toString('base64')
const panel='#1d2023'
const header=svg(900,477,`
<defs>
 <clipPath id="cover"><rect width="900" height="250" rx="12"/></clipPath>
 <clipPath id="portrait"><circle cx="119" cy="208" r="85"/></clipPath>
</defs>
<g clip-path="url(#cover)">
 <image width="900" height="225" xlink:href="data:image/jpeg;base64,${poster}"/>
 <rect x="476" y="80" width="401" height="31" fill="#070707"/>
 <text x="829" y="101" text-anchor="end" font-family="Arial,sans-serif" font-size="17" font-weight="500" fill="#ddd">Full-Stack Developer  /  JavaScript + TypeScript</text>
</g>
<rect y="225" width="900" height="252" fill="${panel}"/>
<circle cx="119" cy="208" r="90" fill="#080808"/>
<image x="34" y="123" width="170" height="170" clip-path="url(#portrait)" xlink:href="data:image/png;base64,${photo}"/>
${text(30,341,'Arash Goharrostami',32,'#f5f5f5',700)}
${text(30,374,'Full-Stack Developer',21,'#eee',500)}
${text(30,410,'I’ve spent over seven years building software. I use JavaScript and TypeScript to build apps',18,'#c7c9cb')}
${text(30,436,'that help parents track school rides in real time and retailers sell online. I’m now building',18,'#c7c9cb')}
${text(30,462,'CDM, a Rust download manager that fetches several parts of a file at once.',18,'#c7c9cb')}
`,panel)
const icons=[
 '<path fill="#eee" d="M17 8Q18 3 22 2Q22 6 17 8M16 10C8 5 3 14 8 23Q12 30 16 27Q21 30 25 21Q18 17 24 11Q21 7 16 10"/>',
 '<path fill="#eee" d="M4 5h11v10H4zm13 0h11v10H17zM4 17h11v10H4zm13 0h11v10H17z"/>',
 '<ellipse cx="16" cy="16" rx="10" ry="14" fill="#eee"/><ellipse cx="16" cy="20" rx="7" ry="8" fill="#222"/><path d="M12 12l4 4 4-4-4-2z" fill="#333"/><circle cx="13" cy="8" r="1.6"/><circle cx="19" cy="8" r="1.6"/>'+stroke('M4 27l6-2m12 0 6 2','#eee',3),
 stroke('M10 2h12q3 0 3 3v22q0 3-3 3H10q-3 0-3-3V5q0-3 3-3M14 5h4M14 27h4'),
 '<path fill="#eee" d="M2 23a14 14 0 0 1 28 0z"/>'+stroke('M9 12L5 5m18 7 4-7')+'<circle cx="10" cy="18" r="1.6"/><circle cx="22" cy="18" r="1.6"/>'
]
const platforms=['macOS','Windows','Linux','iOS','Android'].map((name,i)=>`<g transform="translate(${28+i*125} 148)">${icons[i]}${text(38,22,name,17,'white',600)}${text(3,56,['Native client','Native client','Planned','Simulator tested','Planned'][i],14,'#bbb')}</g>`).join('')
const {laptop,transfer,villa,bedding}=scenes()
const portfolio=svg(900,218,tag('01    /    PERSONAL WEBSITE','#474747')+
 text(28,84,projects[0][1],34,'#111',700)+text(28,119,projects[0][2],18,'#333')+
 box(28,144,139,40,'#151515',20)+text(49,170,'Visit site   ↗',17,'white',600)+text(186,170,'JavaScript · Three.js'+stats,15,'#333')+laptop,'#bcbcbc')
const cdm=svg(900,230,tag('02    /    RUST     ·     IN DEVELOPMENT','#ccc')+
 text(28,81,projects[1][1],30,'white',700)+text(28,115,projects[1][2],18,'#ddd')+platforms+transfer,'#303030')
const architects=svg(440,326,tag('03    /    ARCHITECTURE','#444')+
 text(28,74,projects[2][1],24,'#171717',700)+text(28,100,'Association website · Ramsar',16,'#444')+villa,'#cdcdcd')
const shop=svg(440,326,tag('04    /    BEDDING STORE','#ccc')+text(28,74,'NikaHome',28,'white',700)+text(28,100,'Pillows, duvets and bed linen',16,'#ddd')+bedding,'#424242')
mkdirSync('cards',{recursive:true})
const img=(id,art,alt,width,url)=>{
 write('cards/'+id+'.svg',art)
 const html=`<img width="${width}%" src="./cards/${id}.svg" alt="${alt}">`
 return url?`<a href="${url}">${html}</a>`:html
}
const contacts=[
 ['Email','mailto:arash.goharrostami@gmail.com'],['Website',site],['LinkedIn','https://www.linkedin.com/in/arash-goharrostami-078355295/'],['Telegram','https://t.me/ArashGoharrostami'],['Instagram','https://www.instagram.com/arash.goharrostami/']
]
const contactMarks=[
 '<rect x="1" y="4" width="22" height="16" rx="3"/><path d="M2 6l10 7 10-7"/>',
 '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.6" ry="10"/><path d="M2 12h20"/>',
 '<g fill="#e1e3e5" stroke="none"><circle cx="4" cy="4" r="2.2"/><path d="M2 8h4v14H2zm7 0h4v2c2-3.6 9-3.8 9 3.7V22h-4v-7.5c0-4.1-5-4-5 0V22H9z"/></g>',
 '<path d="M1 11L23 2l-4 20-8-6-4 3v-6zM7 13L19 6l-8 10"/>',
 '<rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.7"/><circle cx="18" cy="6.2" r=".65"/>'
]
const nav=contacts.map(([name,url],i)=>{
 const x=[30,26,22,18,14][i]
 const tile=svg(180,88,`
 <rect x="${i===0?12:0}" width="${i===0||i===4?168:180}" height="88" fill="${panel}"/>
 <rect width="180" height="50" fill="${panel}"/>
 <path d="M${i===0?30:0} 10H${i===4?150:180}" stroke="#3b3e40"/>
 <g transform="translate(${x} 33)" fill="none" stroke="#e1e3e5" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${contactMarks[i]}</g>
 ${text(x+35,51,name,18,'#e1e3e5',500)}`,panel)
 return img(name,tile,name,20,url)
}).join('')
const tiles=[portfolio,cdm,architects,shop].map((art,i)=>{
 const [id,title,desc,url]=projects[i]
 return img(id,art,title+' — '+desc+(i===1?' macOS and Windows clients, iOS simulator tested, Linux and Android planned.':''),i<2?100:49,url)
})
const footer=[['Portfolio source','/'+repo],['All repositories','?tab=repositories']].map(([label,path],i)=>img('link'+i,svg(440,50,text(20,32,label+'   ↗',18)),'Open '+label,49,'https://github.com/'+owner+path)).join(' ')
write('README.md',[
 img('header',header,'Arash Goharrostami — Full-Stack Developer · JavaScript + TypeScript · 7+ years building web apps, APIs and real-time services. Currently building CDM in Rust.',100)+'<br>'+nav,'## Selected projects',tiles[0],tiles[1],tiles[2]+' '+tiles[3],footer
].join('\n\n')+'\n')
