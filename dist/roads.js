// Tile IDs are row-major. The grid origin is the upper vertex of the map.
const Roads=(()=>{
 const price=20, initial=50000
 const key=(a,b)=>a>=0&&a<64&&b>=0&&b<64?a+64*b:-1
 function pick(x,y){
  return key(Math.floor(32+x/64+y/32),Math.floor(32-x/64+y/32))
 }
 function path(start,end,horizontal){
  let a=start%64,b=start>>6,x=end%64,y=end>>6
  const result=[start]
  function alongA(){while(a!==x)result.push(key(a+=Math.sign(x-a),b))}
  function alongB(){while(b!==y)result.push(key(a,b+=Math.sign(y-b)))}
  if(horizontal){alongA();alongB()}else{alongB();alongA()}
  return result
 }
 function network(blocked,saved=[],zoning=[]){
  const tiles=new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<4096&&!blocked[i]).slice(0,initial/price))
  const lots=Zones.restore(zoning,blocked,tiles)
  const history=[]
  const budget=()=>initial-tiles.size*price
  function plan(start,end,remove=false,type=null){
   if(start<0||end<0||start>=4096||end>=4096)return null
   if(Zones.valid(type))return Zones.plan(start,end,type,blocked,tiles,lots)
   const first=Math.abs(start%64-end%64)>=Math.abs((start>>6)-(end>>6))
   let route=path(start,end,first)
   if(!remove&&route.some(i=>blocked[i])){
    const other=path(start,end,!first)
    if(!other.some(i=>blocked[i]))route=other
   }
   if(remove)route=Zones.expand(route,lots)
   const changed=route.filter(i=>remove?tiles.has(i)||lots.has(i):!tiles.has(i))
   const cost=(remove?changed.filter(i=>tiles.has(i)).length:changed.length)*price*(remove?-1:1)
   const error=remove?'':blocked[route.find(i=>blocked[i])]||(route.some(i=>lots.has(i))?'Zone à démolir':'')||(cost>budget()?'Budget insuffisant':'')
   return {route,changed,cost,error,remove}
  }
  function apply(edit){
   if(!edit||edit.error||!edit.changed.length)return false
   edit.previous=edit.changed.map(i=>[i,tiles.has(i),lots.get(i)])
   for(const i of edit.changed){
    if(edit.type)lots.set(i,Zones.parcel(i,edit.type))
    else if(edit.remove){tiles.delete(i);lots.delete(i)}
    else tiles.add(i)
   }
   history.push(edit)
   if(history.length>100)history.shift()
   return true
  }
  function undo(){
   const edit=history.pop()
   if(!edit)return false
   // Growth may since have merged cells across two separate zoning actions.
   for(const i of edit.changed){
    const current=lots.get(i)
    if(current?.cells.length>1){
     for(const j of current.cells)lots.set(j,Zones.parcel(j,current.type))
    }
   }
   for(const [i,road,lot] of edit.previous){
    road?tiles.add(i):tiles.delete(i)
    lot?lots.set(i,lot):lots.delete(i)
   }
   return true
  }
  return {tiles,lots,budget,history,plan,apply,undo,grow:()=>Zones.grow(lots,tiles)}
 }
 const axes=[[1,0],[0,1],[-1,0],[0,-1]]
 function links(tiles,i){
  return axes.filter(([x,y])=>tiles.has(key(i%64+x,(i>>6)+y)))
 }
 // Paint connected arms in local square coordinates before isometric projection.
 function paint(c,tiles,i,x,y){
  const neighbors=links(tiles,i)
  c.save()
  c.transform(1,.5,-1,.5,x,y)
  c.lineCap='butt'
  for(const [width,color] of [[28,'#888f87'],[26,'#d8d6bf'],[21,'#454e56'],[19,'#58636b']]){
   const half=width/2
   c.fillStyle=color
   c.fillRect(-half,-half,width,width)
   for(const [dx,dy] of neighbors){
    if(dx)c.fillRect(dx>0?0:-16.25,-half,16.25,width)
    else c.fillRect(-half,dy>0?0:-16.25,width,16.25)
   }
  }
  c.fillStyle='#ffefb6'
  for(const [dx,dy] of neighbors){
   c.save()
   c.rotate(Math.atan2(dy,dx))
   if(neighbors.length>=3){
    c.fillStyle='#faf9e6'
    for(let n=-7;n<=7;n+=2.8)c.fillRect(11,n-.8,3,1.6)
   }else{
    c.fillRect(6,-.65,7,1.3)
    c.fillStyle='#f6f1dc'
    c.fillRect(10,-9,6,.65);c.fillRect(10,8.35,6,.65)
   }
   c.restore()
  }
  if(neighbors.length===1){
   c.rotate(Math.atan2(neighbors[0][1],neighbors[0][0]))
   c.fillRect(-7,-7,1.5,14)
  }
  c.restore()
 }
 return {pick,network,links,paint,price}
})()
