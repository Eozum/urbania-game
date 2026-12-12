const Zones=(()=>{
 const types={
  home:{name:'Résidentiel',color:'#2eb867',ground:'#94dd88'},
  shop:{name:'Commercial',color:'#2887e3',ground:'#88caf9'},
  plant:{name:'Industriel',color:'#e4ac20',ground:'#f7d365'}
 }
 const valid=type=>Object.hasOwn(types,type)
 const served=(tiles,i)=>Roads.links(tiles,i).length>0
 function restore(data,blocked,tiles){
  const lots=new Map()
  if(Array.isArray(data))for(const row of data){
   if(!Array.isArray(row))continue
   const [i,type,stage]=row
   if(Number.isInteger(i)&&i>=0&&i<4096&&!blocked[i]&&!tiles.has(i)&&valid(type)){
    lots.set(i,{type,stage:[0,1,2].includes(stage)?stage:0})
   }
  }
  return lots
 }
 function plan(start,end,type,blocked,tiles,lots){
  const route=[],changed=[]
  let ready=0
  for(let b=Math.min(start>>6,end>>6);b<=Math.max(start>>6,end>>6);b++){
   for(let a=Math.min(start%64,end%64);a<=Math.max(start%64,end%64);a++){
    const i=a+64*b
    if(blocked[i]||tiles.has(i))continue
    route.push(i)
    if(lots.get(i)?.type!==type){
     changed.push(i)
     if(served(tiles,i))ready++
    }
   }
  }
  return {route:route.length?route:[end],changed,ready,type,cost:0,error:route.length?'':blocked[end]||'Route'}
 }
 // Advance a small batch on each tick, keeping construction independent of camera speed.
 function grow(lots,tiles){
  const dirty=[]
  for(const [i,lot] of lots){
   if(lot.stage===2||!served(tiles,i))continue
   lot.stage++
   dirty.push(i)
   if(dirty.length===5)break
  }
  return dirty
 }
 function paint(c,lot,i,x,y,connected,detail){
  const {type,stage}=lot
  const {ground,color}=types[type]
  c.save();c.translate(x,y)
  function poly(fill,...points){
   c.fillStyle=fill;c.beginPath();c.moveTo(points[0],points[1])
   for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fill()
  }
  // Square footprint with a lit west wall and a shaded east wall.
  function box(x,y,w,h,top,left,right){
   poly(left,x-w,y-h,x,y-h+w/2,x,y+w/2,x-w,y)
   poly(right,x+w,y-h,x,y-h+w/2,x,y+w/2,x+w,y)
   poly(top,x-w,y-h,x,y-h-w/2,x+w,y-h,x,y-h+w/2)
  }
  poly(color,-32,0,0,-16,32,0,0,16)
  poly(ground,-29,0,0,-14.5,29,0,0,14.5)
  if(stage===0){
   c.fillStyle='#153729';c.font='bold 11px Arial';c.textAlign='center'
   c.fillText({home:'R',shop:'C',plant:'I'}[type],0,4)
  }else if(stage===1){
   box(0,0,21,3,'#c7ae83','#ad8a5b','#947046')
   for(const dx of [-16,0,16])box(dx,dx?0:8,2,12,'#fff2ad','#fca426','#b4621c')
   poly('#fff7e2',-18,-9,2,1,2,5,-18,-5)
   for(let n=0;n<4;n++)poly('#f18b37',-18+n*5,-9+n*2.5,-15+n*5,-7.5+n*2.5,-15+n*5,-3.5+n*2.5,-18+n*5,-5+n*2.5)
  }else{
   const variant=(i*17+(i>>6)*7)%3
   poly('#12343f38',-15,0,5,-10,28,0,8,11)
   if(type==='home'){
    const h=13+(variant===2?9:0)
    box(0,0,17,h,'#edc586','#fff2c8','#dfbd86')
    poly('#ffe1ac',-17,-h,0,8.5-h,-8.5,-h-7)
    poly(['#dd653e','#407d75','#a5483e'][variant],-8.5,-h-7,8.5,-h-16,20,-h,0,10-h)
    poly(['#ff9560','#6bb6a5','#ea7654'][variant],-20,-h,-8.5,-h-7,8.5,-h-16,-1,-h-10)
    poly('#805238',-8,4,-3,6.5,-3,-3,-8,-5.5)
    for(let n=0;n<h-6;n+=9){
     poly('#427386',4,3-n,13,-1.5-n,13,-7-n,4,-2.5-n)
     if(detail)poly('#cdf5ef',8,1-n,9,.5-n,9,-5-n,8,-4.5-n)
    }
    box(-18,3,4,5,'#92c547','#538f3d','#366b38')
   }else if(type==='shop'){
    const h=16+variant*6
    box(0,0,21,h,'#ecfbff','#f4f3df','#31789b')
    for(let j=0;j<h-4;j+=7){
     poly('#6ac9ed',-19,-3-j,-2,5.5-j,-2,1-j,-19,-7.5-j)
     poly('#164d76',2,5-j,19,-3.5-j,19,-8-j,2,.5-j)
    }
    box(0,-h,22,2,'#b8e4f4','#358fcb','#1a568c')
    box(3,-h-2,7,3,'#f8ffff','#80aabb','#557d91')
    for(let j=0;j<6;j++){
     let X=-21+j*3.5,Y=-10+j*1.75
     poly(j%2?'#fff':'#227bc2',X,Y,X+3.5,Y+1.75,X+.5,Y+6,X-3,Y+4.25)
    }
   }else{
    box(0,0,22,14,'#e6b151','#ffdc78','#ad6c37')
    for(let j=0;j<3;j++){
     const X=-22+7.3*j,Y=-14+3.65*j
     poly('#805b3b',X,Y,X+7.3,Y+3.65,X+7.3,Y-3.35)
     poly('#ffebae',X,Y,X+7.3,Y-3.35,X+29.3,Y-14.35,X+22,Y-11)
    }
    for(let j=0;j<3;j++)poly('#405765',3+j*6,7-j*3,7+j*6,5-j*3,7+j*6,-1-j*3,3+j*6,1-j*3)
    const h=18+variant*4
    box(-7,-17,4,h,'#5b4b42','#d17047','#9d4533')
    box(-7,-17-h+6,4,4,'#74453c','#fff0d6','#dbc5af')
    poly('#555b5a',-16,1,-6,6,-6,-2,-16,-7)
   }
  }
  if(!connected&&stage>0){
   c.fillStyle='#ba4729';c.beginPath();c.arc(0,-32,6,0,Math.PI*2);c.fill()
   c.fillStyle='white';c.font='bold 10px Arial';c.textAlign='center';c.fillText('!',0,-28)
  }
  c.restore()
 }
 return {types,valid,served,plan,grow,paint,restore}
})()
