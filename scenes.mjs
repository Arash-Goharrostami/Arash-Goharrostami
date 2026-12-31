// SVG keyframes and still previews share one timeline. No runtime JS in the cards.
export function scenes(time=null) {
const {sin,cos,PI}=Math, tau=2*PI
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const fmt=n=>+n.toFixed(2)
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
const loop=t=>.5-.5*cos(tau*t)
const pt=(x,y)=>fmt(x)+' '+fmt(y)
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
const grad=(id,colors,axis='x2="0" y2="1"')=>`<defs><linearGradient id="${id}" ${axis}>${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient></defs>`
function motion(tag,attrs,channels,children='',n=36,seconds=6){
 let keys=''
 for(const [name,fn] of Object.entries(channels)){
  const value=t=>{const x=fn(t);return typeof x==='number'?fmt(x):x}
  attrs+=' '+name+'="'+value(time??0)+'"'
  if(time===null) keys+='<animate attributeName="'+name+'" dur="'+seconds+'s" repeatCount="indefinite" values="'+Array.from({length:n+1},(_,i)=>value(i/n)).join(';')+'"/>'
 }
 return '<'+tag+' '+attrs+'>'+keys+children+'</'+tag+'>'
}
// Mirror_Cube piece boundaries in WorkPlace/public/models/rubiksCube.glb,
// relative to the puzzle's core. The unequal outer pieces change its silhouette.
function cube(){
 const x=[-1.2,-.5,.5,1.8],y=[-2.1,-.5,.5,.9],z=[-1.6,-.5,.5,1.4]
 const quarter=PI/2
 const angle=(layer,t)=>{
  const u=ease((2*Math.min(t,1-t)-.06)/.88)
  const twist=[ease((u-.38)/.43),0,-ease((u-.12)/.4)][layer]
  return .68+quarter*(u+twist)
 }
 const shadow=motion('ellipse','cy="195" rx="89" ry="11" fill="#999"',{
  cx:t=>727+40*(.3*cos(angle(0,t))+.6*sin(angle(0,t)))
 },'',80,20)
 const tiles=seq(3,k=>{
  const project=([a,b,h],t)=>{
   const r=angle(k,t)
   return pt(727+40*(a*cos(r)-b*sin(r)),107+15*(a*sin(r)+b*cos(r))-37*h)
  }
  const tile=(corners,fill)=>motion('path',`fill="${fill}" stroke="#202020" stroke-width="2.8" stroke-linejoin="round"`,{
   d:t=>'M'+corners.map(p=>project(p,t)).join('L')+'Z'
  },'',80,20)
  const sides=seq(4,i=>{
   const along=i%2?y:x
   const edge=(v,h)=>[[v,y[3],h],[x[3],v,h],[v,y[0],h],[x[0],v,h]][i]
   const light=t=>cos(angle(k,t)-i*quarter)
   return motion('g','',{opacity:t=>Number(light(t)>0)},seq(3,j=>
    tile([edge(along[j],z[k]),edge(along[j+1],z[k]),edge(along[j+1],z[k+1]),edge(along[j],z[k+1])],
     i%2?'url(#silver)':'url(#steel)')),80,20)
  })
  const top=(l,r,b,f)=>tile([[l,b,z[k+1]],[r,b,z[k+1]],[r,f,z[k+1]],[l,f,z[k+1]]],k===2?'url(#mirror)':'#333')
  return sides+(k===2?seq(3,i=>seq(3,j=>top(x[i],x[i+1],y[j],y[j+1]))):top(x[0],x[3],y[0],y[3]))
 })
 return grad('mirror','ffffff e2e2e2 fafafa')+grad('silver','bcbcbc 999999 777777')+
  grad('steel','eeeeee bbbbbb dddddd')+shadow+tiles
}
function transfer(){
 const project=(x,y,z,t)=>{
  const a=.16+.5*loop(t+.25)
  return pt(762+x*cos(a)-y*sin(a),181+.32*(x*sin(a)+y*cos(a))-z)
 }
 const panel=(fill,corners,stroke='#444')=>motion('path',
  `fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"`,
  {d:t=>'M'+corners(t).map(p=>project(...p,t)).join('L')+'Z'},'',80,10)
 const wall=(color,x,y,r,f)=>panel(color,()=>[[x,y,0],[r,f,0],[r,f,61],[x,y,61]])
 const lid=(side,outer)=>panel(outer?'#eee':'#bbb',t=>{
  const open=outer ? .025 : .15,close=outer ? .85 : .725
  const angle=2.24*(ease((t-open)/.125)-ease((t-close)/.125))
  const reach=side*35*cos(angle),z=61+35*sin(angle)
  if(outer){
   const y=side*35
   return [[-56,y,61],[56,y,61],[56,y-reach,z],[-56,y-reach,z]]
  }
  const x=side*56
  return [[x,-35,61],[x-reach,-35,z],[x-reach,35,z],[x,35,61]]
 })
 const papers=seq(3,i=>{
  const start=.2+i*.14
  const sheet=(color,points,stroke)=>panel(color,t=>{
   const u=ease((t-start)/.25),a=(i===1?-1:1)*.32*(1-u)
   return points.map(([x,y])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),149-138*u-y*(.33+.13*sin(u*tau))])
  },stroke)
  return motion('g','',{opacity:t=>ease((t-start)*25)*(1-ease((t-start-.23)*50))},
   sheet('#fff',[[-32,-22],[23,-22],[32,-13],[32,22],[-32,22]])+
   sheet('#bbb',[[23,-22],[23,-13],[32,-13]],'#888')+
   seq(3,j=>{const y=-11+j*10,r=j===2?6:15
    return sheet('#999',[[-23,y],[r,y],[r,y+2],[-23,y+2]],'none')
   }),80,10)
 })
 // The rear flap passes behind the side flaps as it lifts off them.
 const rear=raised=>{
  const visible=t=>(t>=.0625 && t<.9375)===raised
  const flap=lid(-1,true)
  if(time!==null) return visible(time)?flap:''
  const states=[0,.0625,.9375,1].map(t=>visible(t)?'visible':'hidden').join(';')
  return `<g visibility="${states.split(';')[0]}"><animate attributeName="visibility" calcMode="discrete" dur="10s" repeatCount="indefinite" keyTimes="0;.0625;.9375;1" values="${states}"/>${flap}</g>`
 }
 return oval(762,188,89,20,'#202020')+
  panel('#222',()=>[[-56,-35,0],[56,-35,0],[56,35,0],[-56,35,0]])+
  wall('#555',-56,-35,56,-35)+wall('#777',-56,-35,-56,35)+
  rear(true)+lid(-1,false)+papers+wall('#999',56,-35,56,35)+wall('#ddd',-56,35,56,35)+
  lid(1,false)+rear(false)+lid(1,true)+
  panel('#fff',()=>[[-49,35,17],[49,35,17],[49,35,44],[-49,35,44]],'#bbb')+
  motion('path','id="filename" fill="none"',{d:t=>'M'+project(-49,35,26,t)+'L'+project(49,35,26,t)},'',80,10)+
  '<text font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#222" text-anchor="middle"><textPath xlink:href="#filename" startOffset="50%">archive.zip</textPath></text>'
}
// A quarter turn keeps the same two facades visible throughout the orbit.
function orbit(){
 const project=([x,y,z],t)=>{
  const angle=loop(t+.25)*PI/2
  return pt(220+x*cos(angle)-y*sin(angle),261+.28*(x*sin(angle)+y*cos(angle))-z)
 }
 const face=(color,...corners)=>{
  const outline=t=>'M'+corners.map(p=>project(p,t)).join('L')+'Z'
  return motion('path',`fill="${color}" stroke="${color}" stroke-width=".45" stroke-linejoin="round"`,{d:outline},'',48,36)
 }
 function slab(x,y,z,w,d,h,top,front,side){
  const r=x+w,f=y+d,u=z+h
  return face(front,[x,f,z],[r,f,z],[r,f,u],[x,f,u])+
   face(side,[r,y,z],[r,f,z],[r,f,u],[r,y,u])+
   face(top,[x,y,u],[r,y,u],[r,f,u],[x,f,u])
 }
 return {project,face,slab}
}
function villa(){
 const {face,slab}=orbit()
 function windows(x,y,z,w,d,h){
  const f=y+d,r=x+w
  return face('url(#glass)',[x,f,z],[r,f,z],[r,f,z+h],[x,f,z+h])+
   face('#303030',[r,y,z],[r,f,z],[r,f,z+h],[r,y,z+h])+
   seq(10,i=>face('#222',[x+i*w/10,f,z],[x+i*w/10+2,f,z],[x+i*w/10+2,f,z+h],[x+i*w/10,f,z+h]))+
   seq(6,i=>face('#888',[r,y+i*d/6,z],[r,y+i*d/6+1.5,z],[r,y+i*d/6+1.5,z+h],[r,y+i*d/6,z+h]))
 }
 return grad('glass','252525 555555 858585')+
  oval(220,266,180,40,'#b7b7b7')+
  slab(-142,-92,0,284,184,6,'#eee','#999','#777')+
  slab(-129,54,7,160,29,1,'#777','#ddd','#aaa')+
  seq(3,i=>slab(49,79-i*10,6,66,10,2+i*2,'#fafafa','#aaa','#888'))+
  slab(-125,-83,6,250,132,6,'#ddd','#aaa','#888')+
  windows(-111,-73,12,222,107,43)+
  slab(-117,-75,12,51,116,43,'#fff','#eee','#aaa')+
  slab(100,-71,12,17,43,43,'#fff','#eee','#999')+
  seq(8,i=>slab(12+i*5,35,12,2,6,43,'#444','#333','#222'))+
  slab(-133,-86,55,266,135,8,'#ddd','#fff','#aaa')+
  windows(-99,-72,63,193,85,40)+
  slab(-105,-75,63,44,94,40,'#fff','#eee','#aaa')+
  seq(8,i=>slab(95,-68+i*5,63,6,2,40,'#555','#444','#222'))+
  `<g opacity=".35">`+
  face('#aaa',[-118,41,63],[119,41,63],[119,41,80],[-118,41,80])+
  face('#888',[119,-74,63],[119,41,63],[119,41,80],[119,-74,80])+'</g>'+
  slab(-118,40,79,237,1,1,'#333','#333','#333')+
  slab(118,-74,79,1,115,1,'#333','#333','#333')+
  slab(-117,-82,103,230,114,8,'#fff','#eee','#999')+
  face('#ddd',[-110,-75,111],[106,-75,111],[106,25,111],[-110,25,111])+
  slab(-78,-62,111,58,32,5,'#fafafa','#999','#777')
}
function bedding(){
 const {project,face,slab}=orbit()
 function cushion(x,y,z,w,h,depth,fill){
  const outline=t=>{
   const p=(u,v)=>project([x+w*u,y+depth*v,z+h*(1-v)],t)
   return `M${p(0,0)}Q${p(.5,.08)} ${p(1,0)}Q${p(1.09,.5)} ${p(1,1)}Q${p(.5,1.08)} ${p(0,1)}Q${p(-.09,.5)} ${p(0,0)}Z`
  }
  return motion('path',`fill="url(#${fill})" stroke="#888" stroke-width=".7"`,{d:outline},'',48,36)
 }
 const linen='url(#linen)'
 return grad('linen','dedede ffffff f5f5f5 cccccc')+grad('velvet','999999 666666 444444')+
  grad('throw','555555 777777 555555')+
  oval(220,271,173,39,'#303030')+
  seq(4,i=>slab(i%2?83:-93,i<2?-110:99,0,10,10,13,'#444','#222','#171717'))+
  slab(-106,-126,7,212,15,93,'#aaa','#555','#333')+
  seq(12,i=>cushion(-104+i*17.4,-110,35,16,63,0,'velvet'))+
  slab(-101,-111,11,202,233,19,'#777','#555','#333')+
  slab(-98,-110,30,196,228,17,'#eee','#bbb','#aaa')+
  seq(2,i=>cushion(-94+i*96,-106,46,90,39,30,'linen'))+
  seq(2,i=>cushion(-70+i*73,-75,46,67,26,24,'velvet'))+
  slab(-104,-49,21,208,174,33,linen,'#ccc','#aaa')+
  seq(9,i=>face('#ccc',[-84+i*21,-20,54],[-83+i*21,-20,54],[-83+i*21,125,54],[-84+i*21,125,54]))+
  slab(-106,-48,53,212,32,7,linen,'#bbb','#999')+
  slab(-107,51,54,214,47,3,'url(#throw)','#444','#555')+
  face('#555',[107,51,54],[107,98,54],[107,98,13],[107,51,13])+
  seq(11,i=>face('#888',[107,52+i*4,54],[107,52.6+i*4,54],[107,52.6+i*4,11],[107,52+i*4,11]))+
  seq(11,i=>face('#999',[-107,52+i*4,57],[107,52+i*4,57],[107,52.6+i*4,57],[-107,52.6+i*4,57]))
}
return {cube:cube(),transfer:transfer(),villa:villa(),bedding:bedding()}
}
