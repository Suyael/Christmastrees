const $=id=>document.getElementById(id)
const show=(id,on=true)=>$(id).hidden=!on
const on=(id,fn)=>$(id).onclick=fn
let notice
function say(s){
  clearTimeout(notice);$('toast').textContent=s;show('toast')
  notice=setTimeout(()=>show('toast',false),2800)
}
let world
try{world=makeWorld($('stage'))}catch(err){
  $('toast').textContent='请用开启了硬件加速的 Edge 或 Chrome 打开此文件。'
  show('toast');throw err
}
let t=0,last=0,e=0,target=0,turn=0,angle=0,spin=0,spinSpeed=0,swirl=0,zoom=1,lens=1
let mode='tree',g=0,slide=0,wish=0,lang=0,album=[],replacing=-1
const wrap=(i,n)=>(i%n+n)%n, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function frame(now){
  const dt=Math.min(.085,(now-last)/1000)
  last=now;if(!still)t+=dt
  const ease=1-Math.exp(-dt*5)
  e+=(target-e)*ease
  g+=((mode==='wish'?1:0)-g)*ease
  lens+=(zoom-lens)*ease;angle+=(turn-angle)*(1-Math.exp(-dt*10))
  spinSpeed*=Math.exp(-dt*1.2);spin+=dt*spinSpeed
  swirl=spin+Math.sin(t*.22)*.08
  const pct=Math.round(e*100)
  if(arc.getAttribute('aria-valuenow')!==String(pct)){
    arc.setAttribute('aria-valuenow',pct)
    $('sweep').setAttribute('stroke-dashoffset',100-pct)
    $('pointer').setAttribute('transform','rotate('+pct*3.6+' 180 180)')
  }
  world.draw(t,still?0:dt,e,g,angle+Math.sin(t*.25)*.125,swirl,lens,isOpen()&&!document.body.classList.contains('pure'))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
function setMode(next){
  if(mode!=='tree'&&next==='tree'&&resumeDial)dial(true)
  if(mode==='tree'&&next!=='tree')resumeDial=isOpen()&&!smallScreen.matches
  mode=next
  $('pinchLabel').textContent=mode==='wish'?'放大':mode==='view'?'收起':'照片'
  $('pinchLabel').parentElement.title=mode==='wish'?'捏合 · 放大或还原贺卡':mode==='view'?'收起照片':'捏合 · 查看照片'
  for(const [m,id] of [['wish','wishes'],['view','memory']]){
    document.body.classList.toggle(m,mode===m);show(id,mode===m)
  }
  if(mode==='tree')focused=false
  else dial(false)
}
function unfold(n){
  setMode('tree');target=n;spinSpeed=0
  if(n>=1&&cursor===null)dial(false)
  $('toggle').textContent=n>.5?'收拢':'展开'
  $('expand').setAttribute('aria-pressed',String(n>.5))
}
function stir(){
  if(mode!=='tree')closeView()
  spinSpeed=4.4
}
function reset(){unfold(0);spin=0;turn=0;zoom=1}
// Pairs of fir sprigs rise from the gold wire. The ornament stays transparent between them.
function bindWreath(){
  let seed=911
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  let art=''
  function node(type,attrs){art+='<'+type+' '+attrs+' />'}
  const dot=(x,y,r,color,a)=>node('circle','cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" opacity="'+a+'" fill="'+color+'" stroke="none"')
  for(let i=0;i<260;i++){
    const a=rand()*Math.PI*2,r=163+(rand()-.5)*25
    dot(180+r*Math.cos(a),180+r*Math.sin(a),(.31+rand()*.64).toFixed(2),'#ffe2a0',(.21+rand()*.66).toFixed(2))
  }
  for(const start of [0,180]){
    for(const flip of [-1,1]){
      art+='<g transform="translate(180 180) rotate('+start+') scale('+flip+' 1)">'
      for(const angle of [8,21,34,48,62]){
        const s=1-.006*angle
        art+='<g transform="rotate('+angle+') translate(0 -162) scale('+s+')">'
        node('path','d="M-4 1Q18 -5 52 7" stroke="#dfbc7e" stroke-width=".83" opacity=".9"')
        for(let i=0;i<31;i++){
          const x=1.19*i, y=.006*x*x-.119*x
          const dx=9+rand()*8, dy=(i%2?1:-1)*(5+rand()*8)*(1-i/43)+x*.087
          const color=['#5caa85','#e1c488','#88b492','#568f77','#dfb66c'][i%5]
          node('path','d="M'+x+' '+y+' q'+dx*.5+' '+dy*.13+' '+dx+' '+dy+'" stroke="'+color+'" opacity=".85" stroke-width="'+(i%3?.8:1.3)+'"')
        }
        if([8,34,62].includes(angle)){
          for(const [x,y,r] of [[5,2,3.8],[11,-2,3.45],[13,4,3.05]])dot(x,y,r,'url(#berry)',1)
        }else{
          node('use','href="#pin" transform="translate(11 1) scale(.87)"')
        }
        art+='</g>'
      }
      art+='</g>'
    }
  }
  $('boughs').innerHTML=art
}
bindWreath()
const smallScreen=matchMedia('(max-width:960px), (max-aspect-ratio:5/4), (max-height:570px)')
function dial(open){
  $('dial').classList.toggle('open',open)
  $('dial').inert=!open
  $('dial').setAttribute('aria-hidden',String(!open))
  $('star').setAttribute('aria-expanded',String(open))
  $('star').title=open?'收起花环':'打开花环'
  $('star').setAttribute('aria-label',$('star').title)
}
const isOpen=()=>$('dial').classList.contains('open')
dial(!smallScreen.matches)
smallScreen.onchange=()=>dial(!smallScreen.matches && mode==='tree')
on('star',()=>dial(!isOpen()))
const arc=$('progress')
let cursor=null
function scrub(ev){
  const b=arc.getBoundingClientRect()
  const angle=Math.atan2(ev.clientX-b.left-b.width/2,b.top+b.height/2-ev.clientY)
  let n=wrap(angle/(Math.PI*2),1)
  if(cursor!==null&&Math.abs(n-cursor)>.65)n=cursor>.5?1:0
  cursor=n;unfold(n)
}
$('hit').onpointerdown=ev=>{ev.target.setPointerCapture(ev.pointerId);scrub(ev)}
$('hit').onpointermove=ev=>{if(cursor!==null)scrub(ev)}
$('hit').onlostpointercapture=()=>{cursor=null;if(target>.96)dial(false)}
arc.onkeydown=ev=>{
  if(!['Home','End','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(ev.key))return
  ev.preventDefault();ev.stopPropagation()
  unfold(ev.key==='Home'?0:ev.key==='End'?1:clamp(target+(['ArrowUp','ArrowRight'].includes(ev.key)?.05:-.05),0,1))
}
on('expand',()=>{unfold(target>.5?0:1);if(smallScreen.matches)dial(false)})
on('flurry',()=>{stir();if(smallScreen.matches)dial(false)})
on('sendWish',()=>greet())
on('reset',()=>{reset();if(smallScreen.matches)dial(false)})
on('help',()=>$('info').showModal())
on('dismiss',()=>$('info').close())
const clean=()=>{
  $('info').close()
  document.body.classList.toggle('pure')
  if(document.body.classList.contains('pure'))say('点空白处或按 H 恢复控件')
}
on('clean',clean)
let still=matchMedia('(prefers-reduced-motion: reduce)').matches
function pause(){
  $('pause').textContent=still?'继续飘雪':'暂停飘雪'
  document.body.classList.toggle('still',still)
}
pause();on('pause',()=>{still=!still;pause()})
on('stop',()=>stopCamera())
document.addEventListener('fullscreenchange',()=>{$('fullLabel').textContent=document.fullscreenElement?'退出':'全屏'})


const full=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{say('可用浏览器的全屏模式查看')}
}
on('fullBtn',full)
const scaleBy=d=>zoom=clamp(zoom+d,.65,1.42)
on('plus',()=>scaleBy(.08));on('minus',()=>scaleBy(-.08))
const wishes=[
  ['Warm Wishes','暖冬祝愿','May your Christmas be<br>filled with joy, happiness,<br><i>and warm holiday cheer.</i>','愿这个圣诞，<br>有欢笑，有拥抱，<br>也有你盼了一年的相聚。','A season of peace, love, and beautiful memories.','平安喜乐，岁岁相见。'],
  ['Peace & Love','平安与爱','May the quiet of snow<br>bring peace to your heart<br><i>and love to your home.</i>','愿落雪的夜里，<br>有人为你留灯，<br>有人等你回家。','From my little corner of winter to yours.','从我的冬天，到你的冬天。'],
  ['Winter Glow','冬日灯火','A candle in the window,<br>a song in the kitchen,<br><i>a place just for you.</i>','窗边有烛光，<br>厨房有歌声，<br>餐桌边有你的位置。','Come in from the cold.','外面冷，快进来吧。'],
  ['Winter Stars','冬夜星光','For every star above us,<br>a wish for the year<br><i>that waits ahead.</i>','今晚的每一颗星，<br>都替你向新年<br>许了一个愿。','Let the brightest one be yours.','最亮的那一颗，送给你。'],
  ['Cozy Moments','围炉时光','Here’s to slow mornings,<br>two cups of cocoa,<br><i>and nowhere to be.</i>','愿我们有一个<br>不用赶时间的早晨，<br>和两杯热可可。','Stay a little longer.','让冬日长一点。'],
  ['Holiday Cheer','节日欢歌','May every little bell<br>ring out a reason<br><i>to smile tonight.</i>','愿今晚的铃铛<br>每响一次，<br>你就多一件开心事。','Merry Christmas!','圣诞快乐！'],
  ['Home for Christmas','回家过节','The sweetest gift<br>is everyone here<br><i>around the tree.</i>','最好的礼物，<br>是我们又一起<br>坐在圣诞树旁。','Welcome home.','欢迎回家。'],
  ['Season of Peace','静谧冬日','May the world slow down<br>for one starlit night<br><i>of perfect stillness.</i>','愿世界慢下来，<br>把这个星光满天的夜晚<br>留给你。','All is calm, all is bright.','此刻宁静，灯火通明。']
]
let focused=false,resumeDial=false
function greet(n=0){
  wish=wrap(n,wishes.length);focused=false;setMode('wish')
  target=0;zoom=1;spinSpeed=0
  const w=wishes[wish]
  $('message').innerHTML=w[lang+2]+'<small>'+w[lang+4]+'</small>'
  $('message').animate([{opacity:0,filter:'blur(12px)'},{opacity:1,filter:'blur(0)'}],{duration:700})
  $('cards').replaceChildren()
  wishes.forEach((a,i)=>{
    const b=document.createElement('button')
    b.textContent=a[lang];b.style.left=[12,10,13,26,87,91,87,74][i]+'%'
    b.style.top=[24,45,65,80,23,44,65,80][i]+'%';b.style.setProperty('--a',[7,5,2,9,-6,-9,-12,-4][i]+'deg')
    b.onclick=()=>greet(i);$('cards').append(b)
  })
  $('lang').textContent=lang?'EN':'中文'
}
on('lang',()=>{lang=1-lang;greet(wish)})
function closeView(){unfold(mode==='wish'?0:target)}
function move(d){
  if(mode==='wish')greet(wish+d)
  else view(mode==='view'?slide+d:slide,d)
}
for(const [attr,fn] of [['prev',()=>move(-1)],['next',()=>move(1)],['close',closeView]]){
  document.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=fn)
}
function view(index=slide,d=0){
  if(!album.length){say('在花环上点「挂照片」添加你的照片。');return}
  slide=wrap(index,album.length)
  const a=album[slide]
  setMode('view');$('photo').src=a.image.src;$('caption').textContent=a.name
  $('counter').textContent=(slide+1)+' / '+album.length
  $('memory').querySelector('figure').animate([{transform:'translateX('+d*65+'px) rotate('+d*6+'deg) scale(.53)',opacity:.15},{transform:'none',opacity:1}],{duration:490,easing:'cubic-bezier(.17,.72,.26,1)'})
}
on('inspect',()=>album.length?view():pick())
function pick(index=-1){replacing=index;$('file').multiple=index<0;$('file').click()}
on('load',()=>pick());on('replace',()=>pick(slide))
const storage=new Promise(resolve=>{
  let r
  try{r=indexedDB.open('magic-tree-'+location.pathname,1)}catch{resolve(null);return}
  r.onupgradeneeded=()=>r.result.createObjectStore('album')
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)
})
async function persist(){
  const db=await storage
  if(!db){say('浏览器无法保存相册，照片仅本次可见。');return}
  const tx=db.transaction('album','readwrite')
  tx.onabort=()=>say('本地存储空间不足，本次修改未保存。')
  tx.objectStore('album').put(album.map(({name,blob})=>({name,blob})),'photos')
}
async function fromBlob({name,blob}){
  const img=new Image()
  img.src=URL.createObjectURL(blob)
  try{await img.decode()}catch(e){URL.revokeObjectURL(img.src);throw e}
  return {image:img,name,blob}
}
function refresh(){
  world.setAlbum(album)
  $('amount').textContent=album.length?'相册 '+album.length:'相册'
}
const ready=storage.then(db=>{
  if(!db)return
  return new Promise(resolve=>{
    const r=db.transaction('album').objectStore('album').get('photos')
    r.onsuccess=async()=>{try{album=await Promise.all((r.result||[]).map(fromBlob));refresh()}catch{say('相册未能读取，请重新添加照片。')}resolve()}
    r.onerror=()=>resolve()
  })
})
async function addFiles(files,index){
  await ready
  let count=0
  for(const f of files){
    if(index===-1&&album.length>=24){say('树上最多可以挂 24 张照片。');break}
    try{
      const bitmap=await createImageBitmap(f)
      const c=document.createElement('canvas'),k=Math.min(1,1800/Math.max(bitmap.width,bitmap.height))
      c.width=Math.max(1,Math.round(bitmap.width*k));c.height=Math.max(1,Math.round(bitmap.height*k))
      const ctx=c.getContext('2d');ctx.fillStyle='#fff1d6';ctx.fillRect(0,0,c.width,c.height)
      ctx.drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
      const blob=await new Promise(done=>c.toBlob(done,'image/jpeg',.91))
      const item=await fromBlob({name:f.name.replace(/\.[^.]+$/,''),blob})
      if(index===-1)album.push(item)
      else {URL.revokeObjectURL(album[index].image.src);album[index]=item}
      count++
    }catch{say('有照片无法读取，请选 JPG、PNG 或 WebP 图片。')}
  }
  if(!count)return
  refresh();persist()
  if(index>=0)view(index)
  else {slide=album.length-count;unfold(1);if(smallScreen.matches)dial(false)}
}
$('file').onchange=ev=>{const files=Array.from(ev.target.files);ev.target.value='';addFiles(files,replacing)}
on('remove',()=>{
  if(!confirm('从这棵树上移除当前照片？原文件会保留。'))return
  URL.revokeObjectURL(album.splice(slide,1)[0].image.src)
  refresh();persist()
  if(album.length)view(slide);else{slide=0;closeView()}
})
function pinch(){
  if(mode==='wish'){
    focused=!focused;$('cards').children[wish].classList.toggle('focus',focused)
    $('pinchLabel').textContent=focused?'还原':'放大'
  }else if(mode==='view')move(1)
  else view()
}
const commands={palm:()=>unfold(1),fist:()=>unfold(0),back:stir,v:()=>greet(mode==='wish'?wish+1:0),pinch,swipe:()=>mode==='tree'?view(slide+1,1):move(1)}
const buttons=document.querySelectorAll('[data-do]')
buttons.forEach(b=>b.onclick=()=>{
  const action=b.dataset.do
  $('info').close()
  if(mode==='tree'&&!album.length&&(action==='pinch'||action==='swipe'))return pick()
  if(mode==='view'&&action==='pinch')closeView()
  else commands[action]()
  if(smallScreen.matches)dial(false)
})
let drag=null,pinchSpan=0
const fingers=new Map()
const span=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
document.addEventListener('pointerdown',ev=>{
  if(ev.target!==$('stage')&&ev.target.tagName!=='FIGURE')return
  ev.target.setPointerCapture(ev.pointerId)
  fingers.set(ev.pointerId,ev)
  if(fingers.size===2){pinchSpan=span();drag=null;return}
  drag={x:ev.clientX,y:ev.clientY,start:turn}
})
document.addEventListener('pointermove',ev=>{
  if(fingers.has(ev.pointerId))fingers.set(ev.pointerId,ev)
  if(fingers.size===2&&mode==='tree'){
    const d=span()
    if(pinchSpan>0)zoom=clamp(zoom*d/pinchSpan,.65,1.42)
    pinchSpan=d;return
  }
  if(!drag||mode!=='tree')return
  turn=drag.start+(ev.clientX-drag.x)*.009
})
document.addEventListener('pointerup',ev=>{
  fingers.delete(ev.pointerId)
  if(!drag)return
  const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y
  drag=null
  if(mode!=='tree'){
    if(Math.abs(dx)>42)move(dx<0?1:-1)
    else if(Math.abs(dx)+Math.abs(dy)<7&&ev.target===$('stage'))closeView()
  }else if(Math.abs(dx)+Math.abs(dy)<7){
    if(document.body.classList.contains('pure')){clean();return}
    if(smallScreen.matches&&isOpen()){dial(false);return}
    const i=world.hit(ev.clientX,ev.clientY)
    if(i!==undefined)view(i)
    else if(world.starHit(ev.clientX,ev.clientY))greet()
  }
})
document.addEventListener('pointercancel',ev=>{drag=null;fingers.delete(ev.pointerId)})
$('stage').onwheel=ev=>{if(mode==='tree')scaleBy(-Math.sign(ev.deltaY)*.055)}
document.addEventListener('keydown',ev=>{
  if($('info').open||ev.ctrlKey||ev.altKey||ev.metaKey||ev.target.tagName==='INPUT')return
  const key=ev.key.toLowerCase()
  if(key==='escape'){if(document.body.classList.contains('pure'))clean();else if(mode!=='tree')closeView();else dial(false)}
  if(key==='h')clean()
  if(key==='r')reset()
  if(key==='f')full()
  if(key==='v')commands.v()
  if(key==='arrowleft'||key==='arrowright'){
    const d=key==='arrowleft'?-1:1
    if(mode==='tree')turn+=d*.55;else move(d)
  }
  if(key===' '&&(ev.target.tagName!=='BUTTON'||!ev.target.matches(':focus-visible'))){ev.preventDefault();unfold(target>.5?0:1)}
})
let detector,stream,attempt=0,recent=[],candidate='',stable='',since=0,lastSwipe=0,lastTick=0,lastTime=-1
const labels={palm:'张开手掌',fist:'握拳',pinch:'捏合',back:'手背',v:'V 手势',none:'请将手放进画面',swipe:'挥手'}
function indicate(name){
  $('status').textContent=labels[name]
  buttons.forEach(b=>b.classList.toggle('active',b.dataset.do===name))
}
function track(hand,now){
  const name=hand.name
  if(name!==candidate){candidate=name;since=now}
  if(mode!=='tree'&&(name==='palm'||name==='back')){
    recent=recent.filter(p=>now-p.t<520)
    recent.push({x:hand.x,t:now})
    const dx=hand.x-recent[0].x
    if(Math.abs(dx)>.161&&now-lastSwipe>620){
      move(dx>0?1:-1);recent=[];since=lastSwipe=now;indicate('swipe');return
    }
  }else recent=[]
  const hold=now-since
  if(hold<(name==='pinch'?60:125))return
  if(name!==stable){
    stable=name;indicate(name)
    if((name==='palm'||name==='fist')&&mode!=='tree')return
    if(name==='pinch'&&lastSwipe&&now-lastSwipe<400)return
    commands[name]?.()
  }
  if(name==='back')spinSpeed=2.7
  if(mode!=='tree'&&((name==='palm'&&hold>1500)||(name==='fist'&&hold>870)))commands[name]()
}
function stopCamera(){
  attempt++;stream?.getTracks().forEach(track=>track.stop());stream=null
  $('video').srcObject=null;show('live',false)
  $('camButton').classList.remove('on');$('camLabel').textContent='摄像头'
  $('camButton').title='开启摄像头手势识别'
  stable=candidate='';recent=[];indicate('none')
}
function detect(now){
  if(!stream)return
  const video=$('video')
  if(now-lastTick>47&&video.readyState>=2&&lastTime!==video.currentTime&&!$('info').open){
    lastTick=now;lastTime=video.currentTime
    try{track(classify(detector.detect(video,now),video.videoWidth/video.videoHeight),now)}
    catch(err){stopCamera();say('手势识别中断，请重试或用花环按钮。');return}
  }
  requestAnimationFrame(detect)
}
on('camButton',async()=>{
  if(stream||$('camButton').classList.contains('on')){stopCamera();return}
  const ticket=++attempt
  $('camButton').classList.add('on');$('camLabel').textContent='取消'
  $('camButton').title='取消开启摄像头'
  try{
    const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:360}},audio:false})
    if(ticket!==attempt){media.getTracks().forEach(t=>t.stop());return}
    stream=media
    stream.getVideoTracks()[0].onended=stopCamera
    $('video').srcObject=stream;show('live');$('status').textContent='手势模型加载中'
    await $('video').play()
    detector??=await createHands()
    if(ticket!==attempt)return
    $('camLabel').textContent='关闭';$('camButton').title='关闭摄像头';if(smallScreen.matches)dial(false)
    requestAnimationFrame(detect)
  }catch(err){
    if(ticket!==attempt)return
    const msg=stream?'手势模型加载失败，可直接点下方的手势图标。':'摄像头未开启，可直接点下方的手势图标。'
    dial(false)
    stopCamera();say(msg)
  }
})
window.addEventListener('pagehide',()=>{stopCamera();detector?.close();detector=null})



