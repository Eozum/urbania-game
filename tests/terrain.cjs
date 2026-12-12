const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
let log=[], depth=0
const ctx=new Proxy({save(){depth++},restore(){depth--}}, {get(t,k){return t[k]??((...args)=>{assert(args.slice(k==='drawImage'?1:0).every(Number.isFinite));log.push(k+args.slice(0,2))})}})
const landscape=vm.runInNewContext(fs.readFileSync('dist/terrain.js','utf8')+';landscape',{document:{createElement:()=>({getContext:()=>ctx})}})
for(let i=0;i<3;i++){
 const scene=landscape(i)
 const draw=(z,x=0,dpr=1)=>{
  log=[]
  scene.render(ctx,x,0,500,340,z,z*dpr)
  assert.equal(depth,0)
  return log
 }
 assert.equal(draw(.5).length,1)
 const normal=draw(1,0,2),near=draw(1.5),fine=draw(5)
 assert(normal.length>1&&near.length>normal.length&&fine.length>near.length)
 draw(5,350)
 assert.deepEqual(draw(5),fine)
 console.log(i,normal.length,near.length,fine.length)
}
