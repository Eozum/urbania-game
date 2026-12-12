// Orthographic drawing in lot coordinates. One cell spans 32 units per axis.
function paintBuilding(c,lot,x,y,connected,detail){
 const {w,h,type,model:m,stage}=lot
 const W=32*Math.max(w,h),D=32*Math.min(w,h),large=D===64
 const {color,ground}=Zones.types[type]
 c.save()
 // The renderer visits the front cell last. Draw the entire parcel from its back vertex.
 c.translate(x-(w-h)*32,y-16-(w+h-2)*16)
 if(h>w)c.scale(-1,1)
 const p=(a,b,z=0)=>[a-b,(a+b)*.5-z]
 function poly(fill,...points){
  c.fillStyle=fill;c.beginPath();c.moveTo(...points[0])
  for(let j=1;j<points.length;j++)c.lineTo(...points[j])
  c.closePath();c.fill()
 }
 function flat(a,b,z,u,v,fill){
  poly(fill,p(a,b,z),p(u,b,z),p(u,v,z),p(a,v,z))
 }
 function box(a,b,z,u,v,H,top,front,side){
  poly(front,p(a,v,z),p(u,v,z),p(u,v,z+H),p(a,v,z+H))
  poly(side,p(u,b,z),p(u,v,z),p(u,v,z+H),p(u,b,z+H))
  flat(a,b,z+H,u,v,top)
 }
 function cylinder(a,b,z,r,H,light,dark,top){
  const [X,Y]=p(a,b,z)
  const g=c.createLinearGradient(X-r,0,X+r,0)
  g.addColorStop(0,light);g.addColorStop(.35,top);g.addColorStop(1,dark)
  c.fillStyle=g;c.beginPath();c.ellipse(X,Y,r,r*.49,0,0,Math.PI);c.lineTo(X-r,Y-H);c.lineTo(X+r,Y-H);c.fill()
  c.fillStyle=top;c.beginPath();c.ellipse(X,Y-H,r,r*.49,0,0,Math.PI*2);c.fill()
 }
 const garden=type==='home'
 flat(0,0,0,W,D,stage?garden?'#7fa95a':'#949f9e':color)
 flat(1,1,0,W-1,D-1,stage?garden?'#add676':type==='shop'?'#d1dce0':'#c6bdab':ground)
 if(!stage){
  c.fillStyle='#153729';c.font='bold 11px Arial';c.textAlign='center'
  c.fillText({home:'R',shop:'C',plant:'I'}[type],0,20)
  c.restore();return
 }
 const A=4,B=4,U=W-5,V=D-(large?14:7)
 const cream=['#fff2dc','#fff0ce','#ceb692'],brick=['#c0714a','#d98b60','#a05039']
 const metal=['#eaf3f3','#bacdd1','#748991'],blue=['#99e3f7','#55b1cc','#286986']
 const timber=['#ffdea6','#db904c','#975131']
 function windows(a,b,u,v,z,rows,step=9,glass='#30617a'){
  for(let j=0;j<rows;j++){
   const k=z+j*step
   for(let i=a+2;i<u-4;i+=7){
    poly(glass,p(i,v,k),p(i+4,v,k),p(i+4,v,k+5),p(i,v,k+5))
    if(detail)flat(i-.3,v,k,i+4.3,v+.9,'#fffae7')
   }
   for(let i=b+2;i<v-4;i+=7){
    poly('#234b63',p(u,i,k),p(u,i+4,k),p(u,i+4,k+5),p(u,i,k+5))
    if(detail)poly('#9ae4ed',p(u,i,k+4),p(u,i+4,k+4),p(u,i+4,k+5),p(u,i,k+5))
   }
  }
 }
 function door(a,b,z,width=5,H=9,fill='#564239'){
  poly(fill,p(a,b,z),p(a+width,b,z),p(a+width,b,z+H),p(a,b,z+H))
  if(detail)flat(a,b,z,a+width,b+1.5,'#e1d8b8')
 }
 function roof(a,b,u,v,z,rise,light,dark){
  const mid=(b+v)/2
  poly('#ecd3ac',p(u,b,z),p(u,v,z),p(u,mid,z+rise))
  poly(dark,p(a-1,b-1,z),p(u+1,b-1,z),p(u+1,mid,z+rise),p(a-1,mid,z+rise))
  poly(light,p(a-1,v+1,z),p(u+1,v+1,z),p(u+1,mid,z+rise),p(a-1,mid,z+rise))
  if(detail)for(let t=a;t<u;t+=3)
   poly('#592b241f',p(t,v+1,z),p(t+.45,v+1,z),p(t+.45,mid,z+rise),p(t,mid,z+rise))
 }
 function vent(a,b,z){
  box(a,b,z,a+6,b+5,3,...metal)
  flat(a+1,b+1,z+3,a+5,b+4,'#586b75')
 }
 function tree(a,b){
  box(a-1,b-1,0,a+1,b+1,5,...timber)
  cylinder(a,b,3,4,6,'#65a445','#32764b','#90c548')
  cylinder(a,b,9,3,2,'#90c548','#589242','#b3dc56')
 }
 function stack(a,b,z,H){
  cylinder(a,b,z,3.8,H,'#bb573b','#72362b','#e78555')
  for(const k of [H-12,H-5])cylinder(a,b,z+k,3.9,3,'#f9dfbb','#ad9f89','#fff2d6')
  cylinder(a,b,z+H,2.7,.6,'#493f39','#493f39','#493f39')
 }
 function shutters(){
  for(let a=A+2;a<U-8;a+=12){
   door(a,V,0,8,10,'#4e646d')
   for(let j=1;j<10;j+=2)door(a,V,j,8,.6,'#9cb6b7')
   flat(a-1,V,11,a+9,V+2,'#f2b548')
  }
 }
 flat(A+2,B+2,0,U+4,V+3,'#243b4333')
 if(stage===1){
  box(A,B,0,U,V,2,'#e6c594','#ad8a5b','#947046')
  for(let a=A;a<=U;a+=10)for(const b of [B,V])box(a,b,2,a+1.5,b+1.5,11,...timber)
  for(let a=A;a<U-2;a+=4)box(a,V,5,a+4,V+1,3,...(a%8?timber:cream))
 }else if(garden){
  const H=[14,20,16,large?48:32,25][m]
  flat(6,V,0,11,D,'#f1dfb8')
  box(A,B,0,U,V,H,...[cream,cream,timber,cream,brick][m])
  windows(A,B,U,V,3,Math.floor(H/9))
  door(6,V,0)
  if(m===0||m===2){
   roof(A,B,U,V,H,m===2?15:9,m===2?'#40776d':'#ed7949',m===2?'#275458':'#b64430')
   box(8,9,H+6,11,12,8,...brick)
  }else if(m===1){
   box(3,3,H,U+1,V+1,2,...metal)
   box(7,6,H+2,U-4,V-4,9,...cream)
   windows(7,6,U-4,V-4,H+4,1)
   flat(8,7,H+11,U-6,V-6,'#84bc66')
  }else if(m===3){
   for(let k=10;k<H;k+=9){
    box(5,V,k,U-1,V+3,1.3,...metal)
    box(5,V+2,k+1,U-1,V+3,2.5,...blue)
   }
   vent(8,8,H)
   if(large){vent(16,8,H);box(33,22,H,46,36,5,...metal);flat(8,27,H,27,42,'#a0c27b')}
  }else{
   const n=W===32?2:4
   for(let j=0;j<n;j++){
    const a=A+j*(U-A)/n,u=a+(U-A)/n
    box(a,B,H,u,V,3+j%2*4,...(j%2?cream:timber))
    door(a+2,V,0,4)
   }
  }
  tree(U-1,D-4)
  if(large){tree(4,D-8);flat(17,V+3,0,39,D-3,'#e6f4f4');flat(18,V+4,0,38,D-4,'#55cddd')}
 }else if(type==='shop'){
  const H=[13,large?53:36,15,39,14][m]
  box(A,B,0,U,V,H,...(m===1?blue:m===3?brick:cream))
  windows(A,B,U,V,3,Math.floor(H/9))
  door(A+3,V,0,6,9,'#214963')
  if(m===0||m===4){
   const accent=m===0?'#d84e38':'#1874b5'
   box(A-1,B-1,H,U+1,V+1,2,'#f4faf4',accent,'#286780')
   for(let a=A;a<U;a+=3){
    const fill=m===4||a%2?accent:'#fff7db'
    poly(fill,p(a,V,11),p(a+3,V,11),p(a+3,V+4,9),p(a,V+4,9))
   }
   if(m===0){
    cylinder(W/2,V-5,H+2,6,2,'#b24525','#723720','#ffb351')
    cylinder(W/2,V-5,H+4,4,6,'#ffe9c4','#d4b99e','#fffdea')
    cylinder(W/2,V-5,H+10,3,.2,'#663421','#663421','#663421')
   }
   else{vent(8,8,H+2);vent(16,8,H+2)}
  }else if(m===2){
   roof(A,B,U,V,H,8,'#42a49e','#276b73')
   for(let a=A;a<U-2;a+=6)box(a,V+1,0,a+5,V+4,4,a%4?'#f59b32':'#86bd43','#b37e48','#6c4632')
  }else{
   for(let k=9;k<H;k+=9){
    box(A-.5,V,k,U+.5,V+.7,1,...metal)
    box(U,B-.5,k,U+.7,V,1,...metal)
   }
   box(A-.5,B-.5,H,U+.5,V+.5,1,...metal)
   box(A+3,B+3,H+1,U-3,V-3,5,...metal)
   if(m===3){
    box(U-5,V,9,U,V+2,25,'#fe8256','#bd3d37','#9a372e')
    for(let k=13;k<33;k+=4)door(U-4,V+2,k,3,1.5,'#fff6bb')
   }else box(10,10,H+6,11,11,10,...metal)
  }
  if(large)for(let a=6;a<U;a+=10)flat(a,V+4,0,a+1,D-1,'#fff')
 }else{
  if(m===2){
   const r=large?11:7
   for(let b=11;b<=V-8;b+=15)for(let a=10;a<=U-5;a+=17){
    cylinder(a,b,0,r,26,'#d7c6a9','#778190','#f6f1d8')
    cylinder(a,b,20,r+.4,2,'#ca783b','#ac503e','#f3ab53')
    cylinder(a,b,26,r*.65,3,'#929fab','#455969','#c7d7da')
   }
   box(A,V-6,0,U,V,9,...metal);shutters()
  }else{
   const H=m===1?17:14
   box(A,B,0,U,V,H,...(m===3?brick:m===0?timber:metal))
   windows(A,B,U,V,5,1)
   if(m===0){
    const n=W===32?3:6
    for(let j=0;j<n;j++){
     const a=A+j*(U-A)/n,u=A+(j+1)*(U-A)/n
     poly('#93aab6',p(u,B,H),p(u,B,H+7),p(u,V,H+7),p(u,V,H))
     poly('#487280',p(a,V,H),p(u,V,H),p(u,V,H+7))
     poly('#ffedbf',p(a,V,H),p(u,V,H+7),p(u,B,H+7),p(a,B,H))
    }
    stack(8,8,H+1,24)
   }else if(m===1){
    roof(A,B,U,V,H,5,'#668bac','#3d627e')
    for(let a=A;a<U-4;a+=10)flat(a,V+1,0,a+1,D,'#fff5b4')
   }else if(m===3){
    stack(10,9,H,32);stack(U-5,10,H,24)
    box(A,V-10,H,U,V,7,...brick)
    windows(A,V-10,U,V,H+1,1)
   }else{
    for(let a=A+1;a<U-8;a+=10)for(let b=B+1;b<V-7;b+=9){
     flat(a,b,H+.1,a+9,b+7,'#234c78')
     flat(a+4,b,H+.2,a+4.5,b+7,'#76afcd')
     flat(a,b+3,H+.2,a+9,b+3.4,'#76afcd')
    }
   }
   shutters()
  }
  if(large)for(let a=6;a<U-8;a+=15)box(a,V+5,0,a+12,V+11,5,...(a%2?blue:brick))
 }
 if(!connected){
  const [X,Y]=p(W/2,D/2,stage===1?19:54)
  c.fillStyle='#ba4729';c.beginPath();c.arc(X,Y,6,0,Math.PI*2);c.fill()
  c.fillStyle='white';c.font='bold 10px Arial';c.textAlign='center';c.fillText('!',X,Y+4)
 }
 c.restore()
}
