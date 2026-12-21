const parcels=[]
function gift(p,m,strap){
  const base=group(p),lid=group(p)
  part(base,cube,m,0,-.06,0,.95,.72,.95)
  part(base,cube,strap,0,-.06,0,.961,.72,.142)
  part(base,cube,strap,0,-.06,0,.142,.72,.961)
  lid.position.y=.39
  part(lid,cube,m,0,0,0,1,.19,1)
  part(lid,cube,strap,0,0,0,1.012,.20,.142)
  part(lid,cube,strap,0,0,0,.142,.21,1.012)
  const knot=group(lid);bow(knot,strap);knot.position.y=.16;knot.scale.set(.63,.51,.53)
  parcels.push({p,m,strap,base,lid,start:null})
}
// Two complementary paper fragments per wall, cut along the same broken seam.
function tear(side){
  const outline=new T.Shape()
  outline.moveTo(side*.475,-.36)
  for(const [x,y] of [[-.19,-.36],[-.32,-.13],[-.175,-.07],[-.285,.08],[-.13,.23],[-.21,.36]])outline.lineTo(x,y)
  outline.lineTo(side*.475,.36);outline.closePath()
  return new T.ExtrudeGeometry(outline,{depth:.024,bevelEnabled:false})
}
const torn=[tear(-1),tear(1)]
const musicMarks=['♪','♫'].map(mark=>paint(128,128,ctx=>{
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.shadowColor='#ffa32b';ctx.shadowBlur=10
  ctx.fillStyle='#fff2b2';ctx.font='bold 94px Georgia,serif'
  ctx.fillText(mark,64,65)
}))
function prepareBox(b){
  const pieces=group(b.p)
  b.pieces=pieces;b.walls=[];b.stars=[]
  b.notes=Array.from({length:5},(_,i)=>sprite(musicMarks[i%2],0xffefaa,1,1,pieces,0,0,0,0,false))
  part(pieces,cube,b.m,0,-.407,0,.94,.026,.94)
  for(let j=0;j<4;j++){
    const wall=group(pieces)
    wall.rotation.y=j*pi/2
    for(let i=0;i<2;i++){
      const flap=group(wall)
      part(flap,torn[i],b.m,0,.36,0)
      if(i)part(flap,cube,b.strap,0,.36,.025,.142,.72,.009)
      b.walls.push(flap)
    }
  }
  b.light=aura(pieces,0,.36,.14,3.7,0xffc051,0)
  for(let i=0;i<23;i++){
    const star=sprite(i%3?spark:haze,i%4?0xffdf89:0xfffce5,1,1,pieces,0,0,0,0)
    b.stars.push(star)
  }
}
const gentle=matchMedia('(prefers-reduced-motion: reduce)')
function openBox(x,y){
  const cursor=new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2)
  const ray=new T.Raycaster()
  ray.setFromCamera(cursor,camera)
  let choice,nearest=Infinity,padded,pad=24
  for(const b of parcels){
    if(!b.p.visible)continue
    const hit=ray.intersectObjects(b.base.visible?[b.base,b.lid]:[b.pieces,b.lid],true).find(h=>h.object.isMesh)
    if(hit&&hit.distance<nearest){choice=b;nearest=hit.distance}
    const center=b.p.getWorldPosition(new T.Vector3()).project(camera)
    const d=Math.hypot((center.x-cursor.x)*innerWidth/2,(center.y-cursor.y)*innerHeight/2)
    if(d<pad){padded=b;pad=d}
  }
  const b=choice||padded
  if(!b)return false
  playMusic(parcels.indexOf(b))
  if(b.start===null){
    if(!b.pieces)prepareBox(b)
    b.start=performance.now()
  }
  return true
}
function animateBoxes(){
  const now=performance.now()
  for(const b of parcels){
    if(b.start===null)continue
    const age=(now-b.start)/1000
    const {base,lid,pieces,light}=b
    if(age>=4.4){
      b.start=null;pieces.visible=false;base.visible=true
      lid.position.set(0,.39,0);lid.rotation.set(0,0,0)
      continue
    }
    const close=Math.min(1,Math.max(0,(age-3.45)/.95))
    const stay=1-close*close*(3-2*close)
    const rise=Math.min(age/.65,1)
    const out=(1-(1-rise)**3)*stay
    const arc=4*rise*(1-rise)
    const reduced=gentle.matches
    pieces.visible=true;base.visible=reduced
    light.material.opacity=(.35+.53*arc+.09*sin(age*4))*stay
    if(reduced){
      lid.position.set(0,.39,0);lid.rotation.set(0,0,0)
      for(const group of [b.walls,b.stars,b.notes])for(const o of group)o.visible=false
      continue
    }
    b.notes.forEach((note,i)=>{
      const u=(age-.12-i*.44)/1.85
      note.visible=u>0&&u<1
      if(!note.visible)return
      note.position.set((i%2?1:-1)*(.32+u*1.08)+.24*sin(u*6+i),.18+u*3.35,.47+.42*sin(u*3+i))
      note.material.opacity=Math.min(1,5*u,3*(1-u))*stay
      note.material.rotation=.24*sin(i+u*7)
      note.scale.setScalar(.48+.25*sin(pi*u))
    })
    lid.position.set(.64*out,.39+out*(1.32+.07*sin(age*4))+.84*arc,-.18*out)
    lid.rotation.set(-.38*out,-1.2*out,-.46*out-.32*arc)
    b.walls.forEach((o,i)=>{
      o.visible=true
      const side=i%2?1:-1
      const u=Math.min(1,Math.max(0,(age-.05-(i%3)*.027)/(.56+.04*(i%4))))
      const r=(1-(1-u)**2)*stay
      o.position.set(side*(.15+.12*(i%3))*r,-.42+4*u*(1-u)*(.32+.16*(i%3))*stay,.45+(.21+.08*(i%4))*r)
      o.rotation.set((1.23+.05*(i%5))*r,.33*side*r,.28*side*r)
    })
    b.stars.forEach((s,i)=>{
      const u=Math.max(0,(age-(i%6)*.055)/(1.5+i%5*.31))
      const angle=i*2.4,r=(.5+(i%7)*.24)*Math.sin(Math.min(1,u)*pi*.66)
      s.visible=u>0&&u<1
      if(!s.visible)return
      s.position.set(r*cos(angle),.21+u*(5.8+(i%4)*.5)-4.8*u*u,r*sin(angle))
      s.material.opacity=Math.max(0,1-u)*Math.min(1,10*u)*(.7+.3*sin(i+age*10))
      s.scale.setScalar((i%3?.36:.17)*(.8+.3*sin(age*7+i)))
    })
  }
}
