const regions=[['Val Fleuri','Plaine'],['Lac Boréal','Montagne'],['Îles d’Ambre','Archipel']]
const size=64, half=32, mid=2112
function landscape(id){
 const sheet=document.createElement('canvas')
 let c=sheet.getContext('2d'), detail=0, fine=0
 sheet.width=4224;sheet.height=2304
 let seed=5011+id
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const {sin,cos,hypot}=Math
 function poly(fill,...v){
  c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
 }
 function oval(color,x,y,w,h){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
 }
 function tree(pine){
  oval('#193d3636',6,1,18,6);c.fillStyle='#77462d';c.fillRect(-2,-24,5,27)
  let [light,main,dark]=pine?['#3c9b71','#217963','#145557']:
  id===2?(rand()<.52?['#ffb337','#f5832e','#bf4928']:['#ffdc51','#efa534','#b76624']):
  rand()<.52?['#a6d841','#76b633','#378037']:['#72c448','#419c45','#236a40']
  if(detail){
   c.fillStyle='#bd854c';c.fillRect(-2,-14,1.5,16)
   poly('#563521',2,1,6,3,1,2,-2,3,-4,2)
  }
  if(pine){
   for(let i=0;i<3;i++){
    let w=17-i*3,y=-11-i*12
    poly(main,-w,y,0,y-30,w,y,0,y+7)
    poly(dark,0,y+7,0,y-30,w,y)
    poly(light,-w,y,0,y-30,-6,y+4)
    if(detail){
     for(let k=-2;k<=2;k++){
      const x=k*w*.32, h=y+4-Math.abs(k)*2
      poly(k<0?main:dark,x-4,h-3,x,h+3,x+4,h-3)
      if(fine)poly('#bde99885',x-3,h-4,x,h+1,x-1,h-4,x+2,h-9)
     }
    }
   }
  }else{
   poly(main,-16,-15,-19,-31,-10,-46,3,-50,15,-42,20,-24,14,-14,2,-8)
   poly(dark,2,-8,9,-28,15,-42,20,-24,14,-14)
   poly(light,-19,-31,-10,-46,3,-50,15,-42,4,-33,-9,-26)
   poly('#fff3af35',-10,-46,3,-50,4,-33)
   if(detail){
    poly('#153d2726',-16,-15,-9,-26,2,-8)
    poly('#fffbd323',4,-33,9,-28,2,-8,-9,-26)
    for(let i=0;i<(fine?26:7);i++){
     let x=sin(i*4.1)*12,y=-30+cos(i*2.7)*12
     poly(i%3?'#ffffa54a':'#0a551929',x-2,y,x+1,y-2,x+3,y-2,x,y+1)
    }
   }
  }
 }
 function peak(h){
  let w=h*.72
  oval('#193d3638',8,0,w,w*.36)
  poly('#879b9b',-w,0,0,-h,w,0,0,w*.35)
  poly('#526978',0,-h,w,0,0,w*.35,-w*.16,-h*.32)
  poly('#b9c9bc',-w,0,0,-h,-w*.45,-h*.12,-w*.48,5)
  if(detail){
   poly('#162c4440',w*.17,-h*.67,w*.39,-h*.12,0,w*.35)
   poly('#faffff38',-w*.16,-h*.32,-w*.5,0,0,w*.35)
   if(fine)for(let k=1;k<7;k++){
    let x=k*w*.09,y=-h*(.5-k*.067)
    poly('#132f4d45',x,y,x+w*.16,y+h*.12,x+w*.12,y+h*.13)
   }
  }
  if(h>60){
   poly('#fffef3',-w*.56,-h*.44,0,-h,w*.5,-h*.5,w*.23,-h*.54,0,-h*.36,-w*.26,-h*.56)
   poly('#c4dded',0,-h,w*.5,-h*.5,w*.23,-h*.54,0,-h*.36)
  }
 }
 let cells=[], roads=new Set(), lots=new Map(), blocked=[]
 for(let a=0;a<size;a++)for(let b=0;b<size;b++){
  let u=a-b,v=a+b-63,x=mid+half*u,y=1152+16*v
  let noise=sin(u*.52+v*.39)*.55+cos(v*.73-u*.29)*.38
  let d=[Math.abs(v*.64+u*.44+5*sin(u*.23)+2)-3.4,
   hypot(u*.81,v+3)-10-2.2*sin(u*.32)-2*cos(v*.43),
   Math.max(10-hypot(u+10,v+4),9-hypot(u-11,v-6),7-hypot(u+3,v-19),12-hypot(u-16,v+20),14-hypot(u+25,v-24),12-hypot(u+35,v+11),14-hypot(u-38,v),15-hypot(u,v+40),16-hypot(u-8,v-44))+1.3*sin(v*.65+u*.33)
  ][id]+noise
  const index=a+b*64
  const mountain=id===1&&d>2&&v< -9&&sin(u*.23)+cos(v*.36)>.3
  if(d<0||mountain)blocked[index]=d<0?'Eau':'Montagne'
  cells.push({x,y,d,u,v,a,b,index,mountain})
 }
 cells.sort((a,b)=>a.y-b.y)
 // The overview pass records both RNG streams, so culling never changes scenery.
 function paint(left,top,right,bottom,initial){
 for(const cell of cells){
  let {x,y,d,u,v,a,b}=cell
  if(x<left-34||x>right+34||y<top-44||y>bottom+18)continue
  if(initial)cell.groundSeed=seed
  else seed=cell.groundSeed
  c.save();c.translate(x,y)
  let tint=sin(u*.23+v*.17)+cos(v*.35-u*.11)+rand()*.75
  let grass=[['#92ca58','#a4d75e','#b3dc66'],['#72b977','#85c67b','#9bd584'],['#c4ca54','#dad55d','#e4d96b']][id][tint<-.35?0:tint<1?1:2]
  let color=d<0?(d> -1.6?'#59d9ce':d> -3?'#37c4cd':id===1?'#289cc3':'#25adce'):d<1.3?'#ffdf95':grass
  if(a===63||b===63)poly(d<0?'#208fab':'#aa8051',-32,0,32,0,32,27,0,43,-32,27)
  poly(color,-32.8,0,0,-16.6,32.8,0,0,16.6)
  if(d<0){
   for(let i=0;i<3;i++)oval('#dcffff88',rand()*30-15,rand()*14-7,1+rand()*6,.75)
  }else if(d>1.3){
   for(let i=0;i<4;i++){
    let X=rand()*32-16,Y=rand()*14-7
    poly('#446d283b',X,Y,X-3,Y-5,X+1,Y-2,X+4,Y-6,X+2,Y)
    if(rand()<.09)oval(rand()<.6?'#fffbd1':'#ffb12b',X,Y-4,2,2)
   }
  }else if(d<.6)poly('#fff4ca',-27,0,0,-14,27,0,0,14)
  if(detail){
   // Independent microtexture anchored to the tile, including the shoreline.
   let state=cell.groundSeed
   const noise=()=> (state=state*48271%2147483647)/2147483647
   for(let i=0;i<(fine?15:5);i++){
    let X=(noise()-.5)*43,Y=(noise()-.5)*(26-Math.abs(X)*.78)
    if(d<0){
     let w=1+noise()*4
     poly('#e7fffe8a',X-w,Y,X,Y-.6,X+w,Y,X,Y+.35)
     if(fine&&i%3===0)oval('#0e7ca54d',X+1,Y+1,w*.7,.38)
    }else if(d<=1.3){
     oval('#a16b3954',X,Y,1.45,.82)
     oval('#fff9dc',X-.3,Y-.5,1.1,.55)
    }else{
     let h=1+noise()*2.5
     poly('#37772f85',X,Y,X-1,Y-h,X+.4,Y-1,X+2,Y-h,X+1,Y)
     poly('#ffffaa96',X,Y,X+.5,Y-h-1,X+1,Y)
     if(fine&&i<3&&noise()<.24){
      c.fillStyle='#52832c';c.fillRect(X,Y-4,.6,4)
      for(let j=0;j<5;j++)oval('#fffde4',X+cos(j*1.257)*1.3,Y-4+sin(j*1.257)*1.1,.85,.77)
      oval('#ffad1b',X,Y-4,.8,.8)
     }
    }
   }
  }
  c.restore()
 }
 for(const cell of cells){
  const {x,y,d,u,v}=cell
  if(x<left-145||x>right+145||y<top-60||y>bottom+180)continue
  if(lots.has(cell.index)){
   const lot=lots.get(cell.index)
   if(cell.index===lot.cells.at(-1))paintBuilding(c,lot,x,y,Zones.served(roads,cell.index,lot),detail)
   continue
  }
  if(roads.has(cell.index)){
   Roads.paint(c,roads,cell.index,x,y)
   continue
  }
  if(initial)cell.objectSeed=seed
  else seed=cell.objectSeed
  if(d<.55)continue
  let forest=sin(u*.39+v*.19)+cos(v*.3-u*.16)+rand()*1.7
  c.save();c.translate(x+rand()*16-8,y)
  if(cell.mountain)peak(58+rand()*115)
  else if(d>1.4&&forest>(id===0?1.52:1.04)){
   let s=.65+rand()*.7;c.scale(s,s);tree(id===1||rand()<(id===2?.1:.22))
  }else if(rand()<.05){let s=rand()*.26+.09;c.scale(s,s);peak(45)}
  c.restore()
 }
 }
 paint(0,0,sheet.width,sheet.height,true)
 function render(context,x,y,w,h,zoom,pixelScale){
  if(pixelScale<=1&&zoom<=1){
   context.drawImage(sheet,-mid,-1152)
   return
  }
  c=context
  detail=zoom>=1.25
  fine=zoom>=2.25
  c.save()
  c.translate(-mid,-1152)
  paint(mid+x-w/2,1152+y-h/2,mid+x+w/2,1152+y+h/2,false)
  c.restore()
 }
 function updateRoads(tiles,parcels,dirty){
  lots=parcels
  roads=tiles
  c=sheet.getContext('2d')
  detail=fine=0
  if(dirty){
   // Repaint only the affected footprints, including foreground occlusion.
   for(const lot of new Set(dirty.map(i=>lots.get(i)))){
    const i=lot.cells.at(-1)
    const x=mid+32*(i%64-(i>>6))-68,y=1152+16*(i%64+(i>>6)-63)-125
    c.save();c.beginPath();c.rect(x,y,136,146);c.clip()
    c.clearRect(x,y,136,146);paint(x,y,x+136,y+146,false);c.restore()
   }
   return
  }
  c.clearRect(0,0,sheet.width,sheet.height)
  paint(0,0,sheet.width,sheet.height,false)
 }
 return {sheet,render,blocked,updateRoads}
}
