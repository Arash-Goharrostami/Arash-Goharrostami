// SVG keyframes and still previews share one timeline. No runtime JS in the cards.
export function scenes(time=null) {
const {sin,cos,PI}=Math, tau=2*PI
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const fmt=n=>+n.toFixed(2)
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
const loop=t=>.5-.5*cos(tau*t)
const pt=(x,y)=>fmt(x)+' '+fmt(y)
const path=(d,c,s='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const grad=(id,colors,axis='x2="0" y2="1"')=>`<defs><linearGradient id="${id}" ${axis}>${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient></defs>`
function motion(tag,attrs,channels,children='',n=36){
 let keys=''
 for(const [name,fn] of Object.entries(channels)){
  const value=t=>{const x=fn(t);return typeof x==='number'?fmt(x):x}
  attrs+=' '+name+'="'+value(time??0)+'"'
  if(time===null) keys+='<animate attributeName="'+name+'" dur="6s" repeatCount="indefinite" values="'+Array.from({length:n+1},(_,i)=>value(i/n)).join(';')+'"/>'
 }
 return '<'+tag+' '+attrs+'>'+keys+children+'</'+tag+'>'
}
const move=(x,y,body)=>motion('svg','width="440" height="340" overflow="visible"',{x,y},body)
const fade=(fn,body)=>motion('g','',{opacity:fn},body)
const shape=(d,c,s='none',w=1)=>motion('path',`fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"`,{d},'',24)
// Orthographic laptop. Hinge angle and camera orbit drive all four corners of each face.
function laptop(){
 const point=(t,x,z,h=0)=>{
  const a=.43*cos(t*tau),b=.34+.10*sin(t*tau)
  return pt(727+x*cos(a)-z*sin(a),152+(x*sin(a)+z*cos(a))*sin(b)-h*cos(b)-5*loop(t))
 }
 const lid=(t,x,y)=>{
  const a=1.77-.91*Math.pow(loop(t),5)
  return point(t,x,-46+y*cos(a),y*sin(a))
 }
 const plane=(map,x,y,w,h,c,s='none',sw=1)=>shape(t=>'M'+[map(t,x,y),map(t,x+w,y),map(t,x+w,y+h),map(t,x,y+h)].join('L')+'Z',c,s,sw)
 const deck=(...args)=>plane(point,...args)
 const screen=(...args)=>plane(lid,...args)
 return grad('alu','666666 f9f9f9 bbbbbb 777777','x2="1" y2=".2"')+
 oval(730,184,141,16,'#a5a5a5')+
 deck(-106,-47,212,106,'#444')+
 shape(t=>'M'+[point(t,-106,59),point(t,106,59),point(t,102,59,-7),point(t,-102,59,-7)].join('L')+'Z','url(#alu)')+
 deck(-106,-46,212,105,'url(#alu)','#555')+
 deck(-91,-34,182,54,'#333')+
 seq(5,i=>deck(-90,-33+i*10.6,180,9,'#171717','#666',.65))+
 seq(13,i=>deck(-80+i*13,-33,1.3,52,'#909090'))+
 deck(-33,25,66,29,'#cacaca','#777',.7)+
 screen(-105,0,210,113,'#191919','#555',2)+screen(-98,7,196,98,'#292929')+
 screen(-97,95,194,9,'#444')+seq(3,i=>screen(-92+i*7,98,4,3,'#ccc'))+
 screen(-96,8,35,86,'#202020')+
 seq(7,i=>screen(-91,86-i*9,13+(i*7)%16,2,'#777'))+
 seq(9,i=>{const x=-52+(i%3)*8,y=85-i*8
 return shape(t=>{const w=(33+(i*29)%87)*(.1+.9*ease((t-.05*i)*8)*(1-ease((t-.72)*5)))
 return 'M'+[lid(t,x,y),lid(t,x+w,y),lid(t,x+w,y+3),lid(t,x,y+3)].join('L')+'Z'},['#efefef','#999','#ccc'][i%3])})+
 screen(-52,12,8,3,'#fff')
}
// Each lane follows its own spline, synchronised with the circular transfer meter.
function transfer(){
 const progress=t=>ease(t/.72)*(1-ease((t-.9)*10))
 const stream=seq(9,i=>{
  const curve=(u,t)=>pt(654+118*u,113+(i-4)*19*(1-u)+sin(u*6.28-t*tau+i*.48)*25*sin(u*PI))
  return shape(t=>'M'+Array.from({length:23},(_,k)=>curve(k/22,t)).join('L'),'none','#606060',1)+
  seq(2,j=>motion('path','fill="none" stroke="#f4f4f4" stroke-linecap="round" stroke-width="2.4"',{
   d:t=>{const u=(t*2+j*.5+i*.137)%1;return 'M'+curve(Math.max(0,u-.067),t)+'L'+curve(u,t)},
   opacity:t=>{const u=(t*2+j*.5+i*.137)%1;return ease(u*10)*ease((1-u)*10)*(1-ease((t-.64)*11))}
  },'',90))
 })
 const check=t=>ease((t-.66)*12)*(1-ease((t-.91)*12))
 return stream+oval(805,113,72,72,'#222')+
 seq(48,i=>{const a=i*tau/48;return path('M'+pt(805+65*sin(a),113-65*cos(a))+'L'+pt(805+70*sin(a),113-70*cos(a)),'none','#888',1.4)})+
 oval(805,113,56,56,'#151515')+
 motion('circle','cx="805" cy="113" r="56" fill="none" stroke="#eee" stroke-width="5" stroke-dasharray="351.86" stroke-linecap="round" transform="rotate(-90 805 113)"',{'stroke-dashoffset':t=>352*(1-progress(t))})+
 fade(t=>1-check(t),seq(10,i=>fade(t=>Number(Math.round(9*progress(t))===i),`<text x="805" y="122" font-family="Arial" font-weight="700" fill="#eee" font-size="26" text-anchor="middle">${Math.round(i/9*100)}%</text>`)))+
 fade(check,path('M780 112l17 17 33-36','none','white',6))
}
// Axonometric cutaway. Floor plates separate from the glazed structural bays.
function villa(){
 const project=(x,y,z)=>pt(218+x-y,263+(x+y)*.28-z)
 function face(c,...corners){return path('M'+corners.map(p=>project(...p)).join('L')+'Z',c,'#494949',.55)}
 function block(x,y,w,d,h,top,l,r,z=0){
  return face(l,[x,y+d,z],[x+w,y+d,z],[x+w,y+d,h+z],[x,y+d,h+z])+
   face(r,[x+w,y,z],[x+w,y+d,z],[x+w,y+d,h+z],[x+w,y,h+z])+
   face(top,[x,y,h+z],[x+w,y,h+z],[x+w,y+d,h+z],[x,y+d,h+z])
 }
 const tree=(x,y,h)=>{
  const p=project(x,y,0)
  return `<g transform="translate(${p})">`+oval(0,0,13,3,'#999')+rect(-1,-18,2,18,0,'#444')+seq(6,i=>path('M0 '+(-h+i*6)+'l'+(-5-i*1.6)+' 18  '+(10+i*3.2)+' 0Z',i%2?'#555':'#666'))+'</g>'
 }
 const layer=(i,body)=>move(()=>0,t=>-i*10*ease((loop(t)-.06*i)*1.5),body)
 const bay=(x,y,w,d,z)=>block(x,y,w,d,31,'#808080','#4b4b4b','#252525',z)+
 seq(12,i=>block(x+i*w/12,y+d,1.3,1,31,'#fff','#ccc','#777',z))+
 seq(8,i=>block(x+w,y+i*d/8,1,1,31,'#fff','#ccc','#aaa',z))+
 block(x+6,y+d,28,2,31,'#eee','#d0d0d0','#777',z)
 return oval(220,276,184,32,'#b3b3b3')+tree(-114,-49,82)+tree(-135,-27,64)+tree(92,-80,76)+
 block(-107,-67,214,134,6,'#eee','#888','#555')+
 layer(1,bay(-77,-48,153,93,6))+
 layer(2,block(-93,-56,184,113,6,'#f8f8f8','#dedede','#888',37))+
 layer(3,bay(-51,-40,125,78,43))+
 layer(4,block(-64,-49,149,97,5,'#fafafa','#ddd','#888',74)+block(-40,-31,58,32,2,'#777','#555','#222',79)+seq(5,i=>block(-39+i*11,-31,1,32,1,'#eee','#aaa','#aaa',81)))+
 tree(-92,63,79)+tree(99,47,63)+tree(100,24,80)
}
// Bedding: independently settling pillows and a continuous draped quilt surface.
function bedding(){
 const pillow=(x,y,w,h,delay,color)=>move(()=>x,t=>y-24*Math.pow(loop(t+delay),6)+3*sin(t*tau+delay*9),
  path(`M0 0Q${w/2} 7 ${w} 0Q${w-5} ${h/2} ${w} ${h}Q${w/2} ${h-5} 0 ${h}Q5 ${h/2} 0 0Z`,color,'#777',1)+
  path(`M3 4Q${w/2} 10 ${w-4} 4M3 4l12 9M${w-4} 4l-10 10`,'none','#fff',.8))
 const wave=(x,t)=>sin(t*tau*2-x*.026)*6+cos(t*tau-x*.065)*2
 const point=(u,v,t)=>{
  const x=220+(u-.5)*(228+52*Math.min(1,v*1.6))
  const y=207+v*80+wave(x,t)*(1-v*.7)+Math.pow(v,3)*sin(31*u)*3-16*loop(t)*Math.pow(1-v,2)
  return pt(x,y)
 }
 const line=(from,to,n,fn)=>Array.from({length:n+1},(_,i)=>fn(from+(to-from)*i/n)).join('L')
 const across=(v,t,rev=false)=>line(rev?1:0,rev?0:1,26,u=>point(u,v,t))
 return grad('quilt','fafafa c8c8c8 e3e3e3 959595 b5b5b5')+grad('linen','ebebeb ffffff cccccc 999999')+
 grad('velvet','777777 555555 333333')+grad('fold','666666 444444 6b6b6b')+
 oval(220,296,187,12,'#262626')+rect(101,132,238,123,20,'url(#velvet)')+
 seq(13,i=>rect(111+17*i,142,15,80,7,'url(#velvet)'))+
 seq(2,i=>{const x=51+i*338;return rect(x-24,227,48,53,4,'#272727')+rect(x-25,226,50,5,2,'#888')+rect(x-3,174,6,52,2,'#aaa')+
 fade(t=>.2+.65*loop(t+i*.2),oval(x,181,31,31,'#616161'))+path('M'+(x-14)+' 154h28l10 34h-48Z','url(#linen)')+oval(x,225,12,2,'#ccc')})+
 rect(88,228,264,71,10,'#252525')+
 pillow(111,160,108,58,0,'url(#linen)')+pillow(221,160,108,58,.12,'url(#linen)')+
 pillow(148,179,73,43,.21,'url(#fold)')+pillow(221,179,73,43,.31,'url(#fold)')+
 shape(t=>'M'+across(0,t)+'L'+across(1,t,true)+'Z','url(#quilt)')+
 seq(13,i=>shape(t=>'M'+line(0,1,8,v=>point(i/12,v,t)),'none',i%2?'#aaa':'#eee',1))+
 seq(4,i=>shape(t=>'M'+across(.25+i*.23,t),'none','#aaa',.9))+
 shape(t=>'M'+across(0,t)+'L'+across(.23,t,true)+'Z','url(#linen)','#bbb',.8)+
 shape(t=>'M'+across(.43,t)+'L'+across(.65,t,true)+'Z','url(#fold)')+
 seq(28,i=>shape(t=>'M'+line(.43,.69,3,v=>point((i+.5)/28,v,t)),'none','#888',.9))
}
return {laptop:laptop(),transfer:transfer(),villa:villa(),bedding:bedding()}
}
