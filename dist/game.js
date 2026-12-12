const $=q=>document.querySelector(q),menu=$('#menu'),game=$('#game'),view=$('#view'),ctx=view.getContext('2d'),guide=$('dialog')
const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>{b.innerHTML=icon(b.dataset.icon);b.setAttribute('aria-label',b.title)})
function contours(){
 const el=$('#lines'),c=el.getContext('2d')
 el.width=innerWidth;el.height=innerHeight;c.strokeStyle='#77956724'
 for(let [x,y] of [[0,0],[innerWidth,innerHeight],[innerWidth,0],[0,innerHeight]]){
  for(let r=40;r<Math.min(innerWidth*.36,520);r+=16){
   c.beginPath()
   for(let a=0;a<6.31;a+=.012){
    let rad=r*(1+.11*Math.cos(4*a+r*.002)+.07*Math.sin(a*7))
    c.lineTo(x+rad*Math.cos(a),y+rad*.8*Math.sin(a))
   }c.stroke()
  }
 }
}
let selected=0,world,camX=0,camY=0,z=1,grid=false,keys=new Set(),drag=null
const buttons=[...document.querySelectorAll('#zoom button')]
function select(i){
 selected=i
 document.querySelectorAll('.card').forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
}
regions.forEach(([name,type],i)=>{
 const b=document.createElement('button')
 b.className='card';b.innerHTML='<canvas width="840" height="570"></canvas><div class="check">'+icon('M5 12L10 17L19 7')+'</div><b>'+name+'</b><small>'+icon('M3 3H21V21H3ZM12 3V21M3 12H21')+'64 × 64<span></span>'+type+'</small>'
 b.onclick=()=>select(i);$('#cards').append(b)
 const c=b.querySelector('canvas').getContext('2d')
 c.imageSmoothingQuality='high'
 const w=[1120,1600,1520][i],h=w*570/840
 c.drawImage(landscape(i).sheet,mid-w/2,1152-h/2,w,h,0,0,840,570)
})
select(0)
const clamp=(n,m)=>Math.max(-m,Math.min(m,n))
function draw(){
 if(game.hidden)return
 const a=clamp(camX/64+camY/32,31.5),b=clamp(camY/32-camX/64,31.5)
 camX=(a-b)*32;camY=(a+b)*16
 let scale=view.width/innerWidth*z
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#b9e3e3';ctx.fillRect(0,0,view.width,view.height)
 ctx.setTransform(scale,0,0,scale,view.width/2-camX*scale,view.height/2-camY*scale)
 world.render(ctx,camX,camY,view.width/scale,view.height/scale,z,scale)
 if(grid){
  ctx.strokeStyle='#1f392848';ctx.lineWidth=1/z;ctx.beginPath()
  for(let i=0;i<=64;i++)for(let s of [-1,1]){
   ctx.moveTo(s*i*32,i*16-1024);ctx.lineTo(s*(i-64)*32,i*16)
  }ctx.stroke()
 }
 preview()
 $('#zoom span').textContent=Math.round(100*z)+'%'
 $('#pos').textContent='X '+Math.floor(a+32)+'　Y '+Math.floor(b+32)
}
function resize(){
 contours()
 view.width=innerWidth*devicePixelRatio;view.height=innerHeight*devicePixelRatio;overlay.width=view.width;overlay.height=view.height;draw()
}
function center(){camX=camY=0;z=innerWidth<700?.6:1;draw()}
function zoom(f,x=innerWidth/2,y=innerHeight/2){
 let next=Math.min(5,Math.max(Math.min(.25,innerWidth/4300,innerHeight/2304),z*f))
 camX+=(x-innerWidth/2)*(1/z-1/next);camY+=(y-innerHeight/2)*(1/z-1/next);z=next;draw()
}
function reset(){keys.clear();drag=stroke=pointer=null;preview()}
function leave(){reset();game.hidden=true;menu.hidden=false;$('footer').hidden=false;world=null}
function start(){
 world=landscape(selected);menu.hidden=true;$('footer').hidden=true;game.hidden=false;loadRoads()
 $('#back span').textContent=regions[selected][0];center()
}
$('#play').onclick=start;$('#back button').onclick=leave
buttons[0].onclick=()=>zoom(.8);buttons[1].onclick=()=>zoom(1.25);buttons[2].onclick=center
buttons[3].onclick=()=>{grid=!grid;buttons[3].setAttribute('aria-pressed',grid);draw()}
$('#help').onclick=()=>{reset();guide.showModal()}
$('dialog button').onclick=()=>guide.close()
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
view.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?20:1),160)*.002),e.clientX,e.clientY)}
const overlay=$('#overlay'),ink=overlay.getContext('2d'),notice=$('#notice')
const modes=[...document.querySelectorAll('[data-mode]')]
const money=n=>n.toLocaleString('fr-FR')+' €'
let mode='pan',network,stroke=null,pointer=null,storageOK=true
const sessions=new Map()
function loadRoads(){
 const name='urbania.roads.v1.'+selected
 let saved=[],zoning=[]
 storageOK=true
 try{
  saved=JSON.parse(localStorage.getItem(name)||'[]')
  if(!Array.isArray(saved))saved=[]
  const city=JSON.parse(localStorage.getItem('urbania.city.v1.'+selected)||'null')
  if(Array.isArray(city?.roads)&&Array.isArray(city?.lots)){
   saved=city.roads;zoning=city.lots
  }
 }catch{storageOK=false}
 if(!sessions.has(selected))sessions.set(selected,Roads.network(world.blocked,saved,zoning))
 network=sessions.get(selected)
 if(network.tiles.size||network.lots.size)world.updateRoads(network.tiles,network.lots)
 updateStats()
 setMode('pan')
}
function updateStats(){
 const counts={home:0,shop:0,plant:0}
 let waiting=0,building=0
 for(const [i,lot] of network.lots){
  if(i!==lot.cells[0])continue
  if(!Zones.served(network.tiles,i,lot))waiting++
  else if(lot.stage===2)counts[lot.type]++
  else building++
 }
 for(const type of Object.keys(counts))$('#count-'+type).textContent=counts[type]
 $('#status').textContent=[building?building+' en chantier':'',waiting?waiting+' sans route':''].filter(Boolean).join(' · ')||'Bâtiments actifs'
}
function refresh(dirty){
 world.updateRoads(network.tiles,network.lots,dirty)
 updateStats()
 try{
  const lots=Zones.serialize(network.lots)
  localStorage.setItem('urbania.city.v1.'+selected,JSON.stringify({roads:[...network.tiles],lots}))
  storageOK=true
 }
 catch{storageOK=false}
 draw()
}
function setMode(next){
 stroke=drag=pointer=null
 mode=next
 for(const button of modes)button.setAttribute('aria-pressed',button.dataset.mode===mode)
 view.classList.toggle('editing',mode!=='pan')
 preview()
}
for(const button of modes){
 const tool=button.dataset.mode
 const label=Zones.types[tool]?.name||({pan:'Caméra',road:'Route',erase:'Démolir'})[tool]
 if(Zones.valid(tool)){
  const tone={home:'#228c52',shop:'#2276bf',plant:'#af730d'}[tool]
  button.style.setProperty('--tone',tone)
  $('#stats').insertAdjacentHTML('beforeend','<span title="'+label+'" style="--tone:'+tone+'">'+button.innerHTML+'<b id="count-'+tool+'">0</b></span>')
 }
 button.insertAdjacentHTML('beforeend','<span>'+label+'</span>')
 button.onclick=()=>setMode(mode===tool?'pan':tool)
}
$('#stats').insertAdjacentHTML('beforeend','<span id="status"></span>')
setInterval(()=>{
 if(game.hidden||guide.open||document.hidden||stroke||!network)return
 const dirty=network.grow()
 if(dirty.length)refresh(dirty)
},1500)
$('#undo').onclick=()=>{
 stroke=null
 if(network.undo())refresh()
 else preview()
}
function tileAt(e){
 return Roads.pick(camX+(e.clientX-innerWidth/2)/z,camY+(e.clientY-innerHeight/2)/z)
}
function preview(){
 if(!network)return
 ink.setTransform(1,0,0,1,0,0)
 ink.clearRect(0,0,overlay.width,overlay.height)
 $('#cash').textContent=money(network.budget())
 $('#undo').disabled=!network.history.length
 const remove=mode==='erase'
 let text=mode==='pan'?'':remove?'Glisse pour démolir · remboursement intégral':'Glisse pour tracer · 20 € / case'
 const zone=Zones.types[mode]
 if(zone)text=zone.name+' · Glisse pour zoner le long d’une route'
 if(mode==='pan'&&pointer&&!drag){
  const i=tileAt(pointer),l=network.lots.get(i)
  if(l?.stage){
   const label=l.stage===1?'Chantier':Zones.types[l.type].names[l.model]
   text=label+' · '+l.w+' × '+l.h+(Zones.served(network.tiles,i,l)?'':' · Sans route')
  }
 }
 let edit=null
 if(mode!=='pan'&&pointer&&!drag){
  const end=tileAt(pointer)
  edit=network.plan(stroke?.start??end,end,remove,mode)
  if(edit){
   const scale=overlay.width/innerWidth*z
   ink.setTransform(scale,0,0,scale,overlay.width/2-camX*scale,overlay.height/2-camY*scale)
   for(const i of edit.route){
    const x=(i%64-(i>>6))*32,y=(i%64+(i>>6)-63)*16
    const color=edit.error?'#e13323':remove?'#ff8b23':zone?.color||'#0aaf70'
    ink.beginPath();ink.moveTo(x,y-16);ink.lineTo(x+32,y);ink.lineTo(x,y+16);ink.lineTo(x-32,y);ink.closePath()
    ink.fillStyle=color+'77';ink.fill()
    ink.strokeStyle=color;ink.lineWidth=2/z;ink.stroke()
   }
   const n=edit.changed.length
   if(edit.error)text=edit.error+' · tracé impossible'
   else if(zone){
    text=n?zone.name+' · '+n+' case'+(n>1?'s':'')+' · '+edit.ready+' avec accès routier':'Zone déjà définie'
    if(n&&edit.changed.some(i=>network.lots.get(i)?.stage))text+=' · Remplacement'
   }
   else if(remove&&n&&!edit.cost)text='Démolir · '+n+' case'+(n>1?'s':'')
   else if(!n)text=remove?'Rien à démolir':'Route existante'
   else text=(remove?'Démolir':'Route')+' · '+n+' case'+(n>1?'s':'')+' · '+(remove?'+':'−')+money(Math.abs(edit.cost))
  }else if(stroke)text='Hors de la carte'
 }
 if(!storageOK)text+=' · Sauvegarde locale indisponible'
 notice.hidden=!text;notice.textContent=text;notice.classList.toggle('invalid',!!edit?.error)
 return edit
}
function cancel(){
 if(stroke){stroke=pointer=null;preview()}
 else if(mode!=='pan')setMode('pan')
 else leave()
}
view.oncontextmenu=e=>{e.preventDefault();if(mode!=='pan')cancel()}
view.onpointerdown=e=>{
 if(drag||stroke||e.button>1)return
 if(mode==='pan'||e.button===1)drag=e
 else{
  const start=tileAt(e)
  if(start<0)return
  stroke={start,id:e.pointerId}
  pointer=e
 }
 view.setPointerCapture(e.pointerId);e.preventDefault();preview()
}
view.onpointermove=e=>{
 if(drag){
  if(e.pointerId!==drag.pointerId)return
  camX+=(drag.clientX-e.clientX)/z;camY+=(drag.clientY-e.clientY)/z;drag=e;draw()
 }else if(!stroke||stroke.id===e.pointerId){
  pointer=e;preview()
 }
}
view.onpointerup=e=>{
 if(stroke?.id===e.pointerId){
  pointer=e
  const edit=preview()
  stroke=pointer=null
  if(network.apply(edit))refresh()
  else if(!edit?.error)preview()
 }
 if(drag?.pointerId===e.pointerId){drag=null;pointer=e;preview()}
}
view.onpointerleave=()=>{if(!stroke){pointer=null;preview()}}
view.onlostpointercapture=e=>{
 if(stroke?.id===e.pointerId||drag?.pointerId===e.pointerId)reset()
}
window.onblur=reset;window.onresize=resize;resize()
window.onkeydown=e=>{
 if(!guide.open&&!game.hidden&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();$('#undo').click();return
 }
 if(guide.open||e.altKey||e.ctrlKey||e.metaKey)return
 let k=e.key.toLowerCase()
 if(game.hidden){
  if(['1','2','3'].includes(k))select(+k-1)
  if(k==='enter'&&!e.repeat&&(!e.target.closest('button')||e.target.closest('.card'))){e.preventDefault();start()}
  return
 }
 if(k==='escape'){if(!e.repeat)cancel();return}
 const zoningKey={Digit1:'home',Digit2:'shop',Digit3:'plant',Numpad1:'home',Numpad2:'shop',Numpad3:'plant'}[e.code]
 if(zoningKey){setMode(zoningKey);return}
 if(['r','b','v'].includes(k)){setMode({r:'road',b:'erase',v:'pan'}[k]);return}
 if(k===' '){e.preventDefault();center()}
 if(k==='g'&&!e.repeat)buttons[3].click()
 if(k==='+'||k==='=')zoom(1.2)
 if(k==='-')zoom(1/1.2)
 if(k.startsWith('arrow'))e.preventDefault()
 keys.add(k)
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
let last=0
function frame(t){
 const held=(...list)=>Number(list.some(k=>keys.has(k)))
 const dx=held('d','arrowright')-held('q','a','arrowleft'),dy=held('s','arrowdown')-held('z','w','arrowup')
 if(!game.hidden&&(dx||dy)){
  let speed=Math.min(50,t-last)*.65/z/Math.hypot(dx,dy)
  camX+=dx*speed;camY+=dy*speed;draw()
 }
 last=t;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
