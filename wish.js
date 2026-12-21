const noteKey='winter-cards-v2'
const emptyCards=()=>wishes.map(()=>({title:'',body:''}))
let letters=emptyCards()
const written=c=>!!(c.title||c.body)
function validCards(list){
  return Array.isArray(list)&&list.length===wishes.length&&list.every(c=>c&&typeof c.title==='string'&&c.title.length<=16&&typeof c.body==='string'&&c.body.length<=120)
}
if(!giftView){
  try{
    const saved=JSON.parse(localStorage.getItem(noteKey))
    if(validCards(saved))letters=saved
    else letters[0].body=localStorage.getItem('winter-wish-v1')||''
  }catch{}
}else $('writeWish').hidden=true
function colorCards(cards){
  if(cards.every(c=>Number.isInteger(c.tone)&&c.tone>=0&&c.tone<4))return
  const tones=[0,1,2,3]
  for(let i=3;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[tones[i],tones[j]]=[tones[j],tones[i]]
  }
  const shift=1+Math.floor(Math.random()*2)
  cards.forEach((c,i)=>{c.tone=tones[(i+(i<4?0:shift))%4]})
}
colorCards(letters)
function firstCard(){return Math.max(0,letters.findIndex(written))}
function cardLabel(b,i){
  b.dataset.tone=letters[i].tone
  b.textContent=letters[i].title||wishes[i][lang]
  b.classList.toggle('written',written(letters[i]))
  b.classList.toggle('longTitle',b.textContent.length>12&&!!letters[i].title)
  b.setAttribute('aria-current',String(i===wish))
  b.title=(giftView?'查看':'填写')+'第 '+(i+1)+' 张 · '+b.textContent
  b.setAttribute('aria-label',b.title)
  b.onclick=()=>{greet(i);if(!giftView)editLetter()}
}
function giftSummary(){
  const count=letters.filter(written).length
  if(!count&&!album.length)return '把这棵圣诞树和八张经典贺卡一起送给想念的人吧。'
  if(!count)return '树上挂好了 '+album.length+' 张照片。把这份圣诞回忆送给想念的人吧。'
  return '送出 '+count+' 张定制贺卡'+(album.length?'和 '+album.length+' 张照片':'')+'。\n'+letters.map((v,i)=>written(v)?'第 '+(i+1)+' 张 · '+(v.title||wishes[i][lang]):'').filter(Boolean).join('\n')
}
function countWords(){
  $('wordCount').textContent=$('words').value.length+' / 120'
  $('useTitle').disabled=!$('cardTitle').value.trim()||!!$('words').value.trim()
}
function editLetter(){
  if(giftView)return
  $('letterTitle').textContent='第 '+(wish+1)+' 张贺卡'
  $('cardTitle').placeholder=wishes[wish][lang]
  $('cardTitle').value=letters[wish].title
  $('words').placeholder=wishes[wish][lang+2].replaceAll('<br>','\n').replace(/<[^>]+>/g,'')
  $('words').value=letters[wish].body
  countWords()
  $('letter').showModal()
  $('cardTitle').focus()
}
on('writeWish',editLetter)
on('sendLetter',()=>$('give').click())
on('editGift',()=>{$('shareBox').close();greet(written(letters[wish])?wish:firstCard());editLetter()})
$('words').oninput=$('cardTitle').oninput=countWords
on('useTitle',()=>{$('words').value=$('cardTitle').value.trim();countWords()})
function saveLetter(value){
  Object.assign(letters[wish],value)
  try{localStorage.setItem(noteKey,JSON.stringify(letters))}catch{say('祝福仅保存在本页，请在关闭前送出。')}
  $('letter').close()
  if($('shareBox').open)$('shareBox').close()
  greet(wish)
}
on('saveWish',()=>saveLetter({title:$('cardTitle').value.trim(),body:$('words').value.trim()}))
on('defaultWish',()=>{$('cardTitle').value=$('words').value='';countWords()})
function fitLetter(){
  const el=$('message')
  if(mode!=='wish'||!el.classList.contains('personal'))return
  const maxHeight=Math.min(innerHeight<=540?innerHeight*.49:innerHeight*(innerWidth<=640 ? .31 : .53),($('wishBar').getBoundingClientRect().top-el.offsetTop-12)*2)
  let size=Math.min(78,innerWidth*(innerWidth<=640 ? .078 : .048),innerHeight*.08)
  const rows=el.textContent.split('\n').length
  const initial=size
  while(size>14){
    el.style.fontSize=size+'px'
    if(el.scrollHeight<=maxHeight && (el.scrollHeight<=rows*size*1.45+1 || size<=initial*.75))break
    size-=1
  }
  el.style.fontSize=Math.max(14,size)+'px'
  el.style.maxHeight=Math.max(56,maxHeight)+'px'
}
addEventListener('resize',()=>requestAnimationFrame(fitLetter))
function drawLetter(w){
  const el=$('message'),custom=!!letters[wish].body
  $('writeWish').textContent=custom?'改这张':'写这张'
  el.classList.toggle('personal',custom)
  show('lang',!custom)
  show('sendLetter',!giftView)
  if(custom){
    el.textContent=letters[wish].body
    el.scrollTop=0
    fitLetter()
  }else{
    el.style.fontSize=el.style.maxHeight=''
    el.innerHTML=w[lang+2]+'<small>'+w[lang+4]+'</small>'
  }
}
// The old single-note header was zero. JPEG records start with a positive byte count.
const cardsHeader=0xffffffff
function readLetter(sizes){
  const marker=sizes.getUint32(0)
  if(marker!==0&&marker!==cardsHeader)return 0
  const length=sizes.getUint32(4)
  if(length>8192||length+8>sizes.byteLength)throw Error()
  const value=new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(sizes.buffer,8,length)).trim()
  const list=marker===0?emptyCards():JSON.parse(value)
  if(marker===0)list[0].body=value
  if(!validCards(list))throw Error()
  colorCards(list)
  letters=list
  return 8+length
}
function packLetter(){
  const text=new TextEncoder().encode(JSON.stringify(letters))
  const header=new DataView(new ArrayBuffer(8))
  header.setUint32(0,cardsHeader)
  header.setUint32(4,text.length)
  return [header,text]
}
