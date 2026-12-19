import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const tau=Math.PI*2
const metal=(color,metalness=.25,roughness=.5)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
const gold=metal(0xe4a340,.55,.31),rim=metal(0xffd575,.42,.3),navy=metal(0x092036),red=metal(0xdb3427)
const walnut=metal(0x673420),wood=metal(0xa6572d),rope=metal(0x492718),canvas=metal(0xffe4b3,.02)
const vec=(...args)=>new T.Vector3(...args)
const group=name=>{const g=new T.Group();g.name=name;return g}
function mesh(parent,geometry,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,mat)
 m.position.set(x,y,z)
 parent.add(m)
 return m
}
function ring(parent,r,width,mat,z=0){
 return mesh(parent,new T.TorusGeometry(r,width,9,72),mat,0,0,z)
}
function ball(parent,r,mat,...pos){
 return mesh(parent,new T.SphereGeometry(r,12,10),mat,...pos)
}
function rod(parent,from,to,r,material,top=r){
 const start=vec(...from),end=vec(...to),axis=end.clone().sub(start)
 const part=mesh(parent,new T.CylinderGeometry(top,r,axis.length(),10),material,...start.lerp(end,.5).toArray())
 part.quaternion.setFromUnitVectors(vec(0,1,0),axis.normalize())
 return part
}
function curve(parent,points,mat,r,n=32){
 const centerline=new T.CatmullRomCurve3(points)
 return mesh(parent,new T.TubeGeometry(centerline,n,r,7,false),mat)
}
// Combine fixed parts by finish. The moving needle and sails stay independent.
function batch(parent){
 const pieces=new Map()
 for(const child of parent.children){
  if(!child.isMesh)continue
  child.updateMatrix()
  const list=pieces.get(child.material)||[]
  list.push(child.geometry.applyMatrix4(child.matrix))
  pieces.set(child.material,list)
 }
 parent.remove(...parent.children.filter(c=>c.isMesh))
 for(const [mat,parts] of pieces){
  mesh(parent,mergeGeometries(parts),mat)
  parts.forEach(p=>p.dispose())
 }
 return parent
}
function roseTexture(){
 const c=document.createElement('canvas')
 c.width=c.height=768
 const ctx=c.getContext('2d')
 ctx.translate(384,384)
 ctx.fillStyle='#0b2034';ctx.fillRect(-384,-384,768,768)
 ctx.strokeStyle='#e4b773'
 ctx.fillStyle='#ffe3a4'
 for(const radius of [256,264,348]){
  ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.lineWidth=2;ctx.stroke()
 }
 for(let i=0;i<120;i++){
  ctx.fillRect(-1,-370,i%5?2:4,i%5?10:20)
  ctx.rotate(tau/120)
 }
 for(let i=0;i<16;i++){
  for(let s of [-1,1]){
   ctx.fillStyle=s===1?'#f6ce80':'#896339'
   ctx.beginPath();ctx.moveTo(0,i%4===0?-250:i%2?-130:-198)
   ctx.lineTo(s*23,-39);ctx.lineTo(0,0);ctx.fill()
  }
  ctx.rotate(tau/16)
 }
 ctx.textAlign='center';ctx.font='bold 72px Georgia'
 for(const letter of 'NESW'){
  ctx.fillStyle=letter==='N'?'#ff8c63':'#ffdf9a'
  ctx.fillText(letter,0,-284)
  ctx.rotate(tau/4)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}

export function compass(){
 const body=group('Brass voyage compass')
 rod(body,[0,0,-.16],[0,0,.04],.93,gold)
 ring(body,.93,.055,gold,.06)
 ring(body,.87,.014,rim,.09)
 ring(body,.95,.027,rim,-.1)
 mesh(body,new T.CircleGeometry(.89,80),new T.MeshBasicMaterial({map:roseTexture()}),0,0,.065)
 for(let i=0;i<8;i++)ball(body,.022,navy,.92*Math.sin(i*tau/8),.92*Math.cos(i*tau/8),.11)
 const needle=group('Bearing')
 rod(needle,[0,0,.14],[0,.64,.14],.092,red,.002)
 rod(needle,[0,0,.14],[0,-.64,.14],.092,canvas,.002)
 ball(needle,.1,rim,0,0,.16)
 ball(needle,.047,navy,0,0,.232)
 body.add(needle)
 return {body:batch(body),needle}
}

export function wheel(){
 const body=group('Crew selection helm')
 ring(body,.66,.073,walnut)
 ring(body,.64,.017,gold,.07)
 rod(body,[0,0,-.08],[0,0,.1],.19,wood)
 ring(body,.17,.03,rim,.1)
 ball(body,.095,gold,0,0,.12)
 for(let i=0;i<8;i++){
  const t=i*tau/8,at=r=>[r*Math.cos(t),r*Math.sin(t),0]
  rod(body,at(.12),at(.94),.036,wood,.055)
  rod(body,at(.36),at(.51),.06,gold,.03)
  rod(body,at(.78),at(.9),.055,rim,.075)
  ball(body,.073,wood,...at(.96))
  ball(body,.03,rim,...at(.66).slice(0,2),.072)
 }
 return batch(body)
}

export function sailingShip(){
 const ship=group('Trade wind schooner'),hull=group('Planked hull')
 ship.add(hull)
 const width=u=>.43*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.9)),.6)+.035
 const gunwale=u=>-.31+.29*u**4
 const p=(u,row,side)=>[u*(1.3-.22*(1-row)),gunwale(u)-(.57-.09*u*u)*(1-row),side*width(u)*Math.sqrt(row)]
 for(let side of [-1,1]){
  for(let row=0;row<6;row++){
   const g=new T.PlaneGeometry(1,1,32,1)
   for(let v=0;v<=1;v++)for(let i=0;i<=32;i++){
    const u=i/16-1
    g.attributes.position.setXYZ(v*33+i,...p(u,(row+v)/6,side))
   }
   g.computeVertexNormals()
   mesh(hull,g,[navy,walnut,wood,gold,walnut,wood][row])
  }
  for(let lift of [0,.105]){
   const points=[]
   for(let i=-16;i<=16;i++){
    const pt=vec(...p(i/16,1,side));pt.y+=lift;points.push(pt)
    if(lift&&i%2===0)rod(hull,p(i/16,1,side),pt.toArray(),.01,walnut)
   }
   curve(hull,points,lift?walnut:rim,.018)
  }
  for(let i=-4;i<=4;i++){
   const pt=p(i/5,.78,side)
   ball(hull,.055,gold,...pt)
   ball(hull,.038,navy,pt[0],pt[1],pt[2]+.03*side)
  }
 }
 const deck=new T.PlaneGeometry(1,1,32,1)
 for(let i=0;i<66;i++)deck.attributes.position.setXYZ(i,...p((i%33)/16-1,1,i<33?-1:1))
 deck.computeVertexNormals();mesh(hull,deck,wood)
 rod(hull,[.95,-.25,0],[1.75,.18,0],.041,walnut,.022)
 const sails=[]
 for(const [x,height,span] of [[-.53,1.42,1.03],[.53,1.09,.87]]){
  rod(hull,[x,-.4,0],[x,height,0],.04,walnut,.022)
  ball(hull,.046,rim,x,height,0)
  for(const side of [-1,1]){
   rod(hull,[x,height-.12,0],[x,-.29,side*.42],.0065,rope)
   rod(hull,[x,height-.16,0],[x<0?-1.24:1.68,x<0?.02:.15,0],.007,rope)
  }
  for(let level=0;level<2;level++){
   const top=(height-.16)*(level?.51:1),wide=span*(level?1:.74),tall=(height-.16)*.46+(level?.13:0)
   rod(hull,[x-.2*wide,top,-wide*.55],[x+.2*wide,top,wide*.55],.023,wood)
   const g=new T.PlaneGeometry(1,1,16,14)
   for(let j=0;j<15;j++)for(let i=0;i<17;i++){
    const u=i/8-1,v=j/14
    g.attributes.position.setXYZ(j*17+i,x+.18*u*wide+.28*Math.sin(v*3.04),top-tall*v-.085*u*u*v,u*wide*(.5+v*.06))
   }
   g.computeVertexNormals()
   const sail=mesh(ship,g,canvas)
   sails.push(sail)
   for(const v of [.12,.91]){
    const pts=[]
    for(let i=0;i<=16;i++){
     const u=i/8-1
     pts.push(vec(x+.18*u*wide+.28*Math.sin(v*3.04)+.007,top-tall*v-.085*u*u*v,u*wide*(.5+v*.06)))
    }
    curve(hull,pts,red,.013,20)
   }
  }
  const flag=mesh(hull,new T.ConeGeometry(.074,.38,4),red,x-.19,height-.055,0)
  flag.rotation.z=Math.PI/2
 }
 batch(hull)
 const sea=group('Bow wake')
 for(let i=0;i<9;i++){
  const line=ring(sea,1,.009,metal(i%3===0?0x8cebe7:0x3987b4))
  line.rotation.x=Math.PI/2
  line.scale.set(1+i*.069,.46+i*.07,1)
  line.position.set(-.18,-.7-i*.01,0)
 }
 ship.add(sea)
 return {body:ship,sea,sails}
}

// Each study has a rind color, spiral color, width ratio and silhouette.
export const specimens=[
 [1,0x9155df,0x462080,1],[27,0xf13f52,0x9d1338,1.1,'heart'],[2,0xe54527,0x811d13,.9,'ribbed'],[85,0x55399f,0x250f54,1.04,'pear'],
 [35,0x76c9ff,0x1e4379,1.12,'star'],[120,0x1bcbff,0x0748ba,.89,'flame'],[83,0xffdb45,0xb34713,.99,'star'],
 [69,0xffeee8,0xb45384,1.14,'ribbed'],[60,0xb934a0,0x4b104a,1.08,'flame'],[31,0xff6495,0xb41743,1.07,'heart'],
 [23,0xffbeda,0x822996,.96,'pear'],[47,0x85ec90,0x167675,1.02,'ribbed'],[32,0x933ed0,0x502064,.93,'flame'],
 [46,0x6156af,0xd19dff,1.13],[45,0xf27e1e,0xab2148,.92,'star'],[36,0x92f5ff,0x337eba,1.13,'ribbed'],
 [62,0xfd6abc,0xfdd87d,.89,'pear'],[61,0x333396,0xa7ffff,.95,'heart'],[63,0xf8b858,0x8d390c,1.12,'star'],
 [80,0xb4bfdc,0x384464,1.08,'flame'],[81,0xdd9441,0x893616,.97,'ribbed'],[84,0xb9fafa,0x489be2,.9,'star'],
 [86,0xffef68,0xef901b,1.09,'flame'],[87,0x9e1e18,0xff8727,.94,'flame'],[89,0xcee94d,0x388739,.9,'pear'],
 [90,0xeeedff,0x75a2df,1.06,'ribbed'],[98,0xfc9d2c,0x572514,1.03,'pear'],[101,0xffdc70,0xa45510,.88,'ribbed'],
 [112,0x9e7154,0x3b1925,1.13,'pear'],[121,0xffc33c,0xb64104,1.04,'ribbed'],[114,0xb51f39,0x380e2f,.89,'star'],
 [82,0xff8822,0xc32600,1,'flame'],[6,0xffacc7,0xad3976,1.03,'star'],[92,0xe54b42,0xffce94,1.13],
 [21,0x9bc653,0x2a4524,1.06,'pear'],[25,0xf98e9c,0x9e394b,1.05,'ribbed'],[26,0x684c9b,0x23204f,.98,'star'],
 [14,0xe6c9ab,0x913843,.92],[122,0x53c5e2,0x1454a5,.93,'flame'],[126,0x9cd9ff,0x244987,1.02,'star'],
 [22,0x583c81,0x24143d,1.06,'ribbed'],[3,0xf57699,0x942449,.96],[4,0xcbe949,0x718326,1.12,'pear'],
 [5,0x4b5b7e,0x0c2537,1.03],[7,0xfceaca,0xc48145,.9,'flame'],[8,0x8d3a86,0xf889bf,1.12,'ribbed'],
 [10,0x73c038,0x174931,.92,'star'],[11,0xbec3cc,0x455570,1.02,'star'],[17,0x68e1f7,0x485ab6,1.05],
 [28,0xa29076,0x503133,.94,'ribbed']
]
export function spiralFruit(){
 const body=group('Spiral fruit')
 const skin=metal(0x9155df,.14,.37),ink=metal(0x462080,.2)
 const flesh=group('Rind')
 mesh(flesh,new T.SphereGeometry(.683,48,36),skin)
 const surface=(u,v,r)=>vec(r*Math.sin(u)*Math.cos(v),r*Math.sin(v),r*Math.cos(u)*Math.cos(v))
 for(let j=-2;j<=2;j++){
  const n=[6,9,10,9,6][j+2]
  for(let i=0;i<n;i++){
   const u=(i+(j%2)*.5)*tau/n,v=j*.557
   const bulge=ball(flesh,.233,skin,...surface(u,v,.5).toArray())
   bulge.scale.y=.96
   const line=[]
   for(let k=0;k<=34;k++){
    const a=k*.29,r=.013+.0079*k
    line.push(surface(u+Math.cos(a)*r/Math.cos(v),v+Math.sin(a)*r,.734-r*r*.88))
   }
   curve(flesh,line,ink,.016,40)
  }
 }
 batch(flesh)
 const original=flesh.children.map(m=>m.geometry.attributes.position.array.slice())
 body.add(flesh)
 const branch=group('Curled stem')
 curve(branch,[[0,.62,0],[.05,.91,.01],[.31,1.04,.04],[.4,.93,.04],[.3,.86,.04],[.26,.94,.04]].map(p=>vec(...p)),gold,.046)
 curve(branch,[[.025,.84,0],[-.19,.96,0],[-.42,.91,0],[-.57,.85,.05]].map(p=>vec(...p)),gold,.035)
 const leaf=ball(branch,.16,metal(0x709b37),-.23,.88,.015)
 leaf.scale.set(1.55,.42,.62);leaf.rotation.z=-.39
 body.add(branch)
 return {body,set(index){
  const [,color,outline,scale,shape]=specimens[index]
  skin.color.setHex(color);ink.color.setHex(outline)
  flesh.scale.set(scale,1/scale,scale)
  branch.position.y=.64/scale-.64
  branch.rotation.y=index*1.13
  // Shape both the rind and spiral tubes from their original coordinates.
  flesh.children.forEach((m,i)=>{
   const position=m.geometry.attributes.position
   for(let j=0;j<position.count;j++){
    const [x,y,z]=[original[i][j*3],original[i][j*3+1],original[i][j*3+2]]
    if(shape==='heart'){
     const notch=.21*Math.exp(-20*x*x)*Math.max(y,0)
     position.setXYZ(j,x*(1+.48*y),y-notch+.12*Math.abs(x),z*.8)
    }else if(shape==='ribbed'){
     const lobes=1+.065*Math.sin(Math.atan2(z,x)*5)
     position.setXYZ(j,x*lobes,y,z*lobes)
    }else if(shape==='pear'){
     position.setXYZ(j,x*(1-.4*y),y,z*(1-.4*y))
    }else if(shape==='star'||shape==='flame'){
     const a=Math.atan2(z,x)
     const r=shape==='star'?1+.13*Math.cos(a*6):(1-.44*y)*(1+.1*Math.cos(a*5+5*y))
     position.setXYZ(j,x*r,y,z*r)
    }else position.setXYZ(j,x,y,z)
   }
   position.needsUpdate=true
   m.geometry.computeVertexNormals()
   m.geometry.computeBoundingSphere()
  })
 }}
}
