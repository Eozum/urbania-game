const Zones=(()=>{
 const types={
  home:{name:'Résidentiel',color:'#2eb867',ground:'#94dd88',names:['Villa provençale','Maison moderne','Chalet','Résidence à balcons','Maison de ville']},
  shop:{name:'Commercial',color:'#2887e3',ground:'#88caf9',names:['Café','Bureaux vitrés','Marché couvert','Hôtel','Supermarché']},
  plant:{name:'Industriel',color:'#e4ac20',ground:'#f7d365',names:['Usine textile','Entrepôt logistique','Silos à grains','Fonderie','Atelier solaire']}
 }
 const valid=type=>Object.hasOwn(types,type)
 const served=(tiles,i,lot)=>lot?lot.cells.some(j=>served(tiles,j)):Roads.links(tiles,i).length>0
 function footprint(i,w,h){
  if(!Number.isInteger(i)||i<0||i>=4096||![1,2].includes(w)||![1,2].includes(h)||i%64+w>64||(i>>6)+h>64)return []
  return Array.from({length:w*h},(_,n)=>i+n%w+64*Math.floor(n/w))
 }
 function parcel(i,type,stage=0,w=1,h=1,model=i%5){
  return {type,stage,w,h,model,cells:footprint(i,w,h)}
 }
 function serialize(lots){
  return Array.from(new Set(lots.values()),l=>[l.cells[0],l.type,l.stage,l.w,l.h,l.model])
 }
 function restore(data,blocked,tiles){
  const lots=new Map()
  if(Array.isArray(data))for(const row of data){
   if(!Array.isArray(row))continue
   const [i,type,stage,w=1,h=1,model]=row
   if(!valid(type)||!Number.isInteger(i))continue
   const lot=parcel(i,type,[1,2].includes(stage)?stage:0,w,h,
    Number.isInteger(model)&&model>=0&&model<5?model:i%5)
   if(!lot.stage&&lot.cells.length!==1)continue
   if(lot.cells.every(j=>!blocked[j]&&!tiles.has(j)&&!lots.has(j))){
    for(const j of lot.cells)lots.set(j,lot)
   }
  }
  return lots
 }
 function expand(indices,lots){
  const result=new Set(indices)
  for(const i of indices)for(const j of lots.get(i)?.cells||[])result.add(j)
  return [...result]
 }
 function plan(start,end,type,blocked,tiles,lots){
  const route=[],changed=[]
  for(let b=Math.min(start>>6,end>>6);b<=Math.max(start>>6,end>>6);b++){
   for(let a=Math.min(start%64,end%64);a<=Math.max(start%64,end%64);a++){
    const i=a+64*b
    if(blocked[i]||tiles.has(i))continue
    route.push(i)
    if(lots.get(i)?.type!==type)changed.push(i)
   }
  }
  const whole=expand(changed,lots)
  return {route:route.length?[...new Set([...route,...whole])]:[end],changed:whole,
   ready:whole.filter(i=>served(tiles,i)).length,type,cost:0,error:route.length?'':blocked[end]||'Route'}
 }
 // Prefer depth perpendicular to a street, preserving frontage for other parcels.
 function assemble(i,type,lots,tiles,model){
  const vertical=Roads.links(tiles,i).some(([dx])=>dx!==0)
  const pairs=vertical?[[2,1],[1,2]]:[[1,2],[2,1]]
  for(const [w,h] of [[2,2],...pairs,[1,1]]){
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const candidate=parcel(i-x-64*y,type,1,w,h,model)
    if(candidate.cells.includes(i)&&candidate.cells.every(j=>{
     const l=lots.get(j)
     return l?.type===type&&l.stage===0
    }))return candidate
   }
  }
 }
 function grow(lots,tiles){
  const dirty=[],counts={home:0,shop:0,plant:0}
  for(const l of new Set(lots.values()))if(l.stage)counts[l.type]++
  for(const [i,l] of lots){
   if(l.stage===2||!served(tiles,i,l))continue
   if(l.stage===1){
    if(i!==l.cells[0]||dirty.includes(l))continue
    l.stage=2
    dirty.push(l)
   }else{
    const lot=assemble(i,l.type,lots,tiles,counts[l.type]++%5)
    for(const j of lot.cells)lots.set(j,lot)
    dirty.push(lot)
   }
   if(dirty.length===5)break
  }
  return dirty.flatMap(l=>l.cells)
 }
 return {types,valid,served,plan,grow,restore,serialize,expand,parcel}
})()
