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
 $('#zoom span').textContent=Math.round(100*z)+'%'
 $('#pos').textContent='X '+Math.floor(a+32)+'　Y '+Math.floor(b+32)
}
function resize(){
 contours()
 view.width=innerWidth*devicePixelRatio;view.height=innerHeight*devicePixelRatio;draw()
}
function center(){camX=camY=0;z=innerWidth<700?.6:1;draw()}
function zoom(f,x=innerWidth/2,y=innerHeight/2){
 let next=Math.min(5,Math.max(Math.min(.25,innerWidth/4300,innerHeight/2304),z*f))
 camX+=(x-innerWidth/2)*(1/z-1/next);camY+=(y-innerHeight/2)*(1/z-1/next);z=next;draw()
}
function reset(){keys.clear();drag=null}
function leave(){reset();game.hidden=true;menu.hidden=false;$('footer').hidden=false;world=null}
function start(){
 world=landscape(selected);menu.hidden=true;$('footer').hidden=true;game.hidden=false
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
view.onpointerdown=e=>{
 if(drag||e.button>1)return
 view.setPointerCapture(e.pointerId);drag=e;e.preventDefault()
}
view.onpointermove=e=>{
 if(drag?.pointerId!==e.pointerId)return
 camX+=(drag.clientX-e.clientX)/z;camY+=(drag.clientY-e.clientY)/z;drag=e;draw()
}
view.onlostpointercapture=()=>drag=null
window.onblur=reset;window.onresize=resize;resize()
window.onkeydown=e=>{
 if(guide.open||e.altKey||e.ctrlKey||e.metaKey)return
 let k=e.key.toLowerCase()
 if(game.hidden){
  if(['1','2','3'].includes(k))select(+k-1)
  if(k==='enter'&&!e.repeat&&(!e.target.closest('button')||e.target.closest('.card'))){e.preventDefault();start()}
  return
 }
 if(k==='escape')leave()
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
