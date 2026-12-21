from pathlib import Path as P
import re,shutil
def read(f):return P('../'+f).read_text(encoding='utf8')
s=read('qq.html')
s=re.sub('<script async id="library"[^>]*>', '<script defer id="library" src="/three.min.js">',s)
shutil.copyfile('../package/build/three.min.js','public/three.min.js')
s=s.replace("const maker=''","const maker=location.origin+'/'").replace("const envelope=''","const envelope=new URLSearchParams(location.search).get('gift')")
s=s.replace('const data=raw64(envelope)',"""if(!/^[0-9a-f]{32}$/.test(envelope))throw Error()
    const response=await fetch('/api/gifts?id='+envelope)
    if(!response.ok)throw Error()
    const data=new Uint8Array(await response.arrayBuffer())""")
s=s[:s.index("    let payload=''")]+"""    b.textContent='正在保存并验证照片…'
    const res=await fetch('/api/gifts',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:bytes})
    if(!res.ok)throw Error()
    const id=await res.text()
    if(!/^[0-9a-f]{32}$/.test(id))throw Error()
    const check=await fetch('/api/gifts?id='+id)
    const stored=new Uint8Array(await check.arrayBuffer())
    if(!check.ok||stored.length!==bytes.length||!stored.every((v,i)=>v===bytes[i]))throw Error()
    $('giftUrl').value=maker+'?gift='+id+'#gift='+safe64(secret)
    """+s[s.index("$('giftText').textContent='礼物已封好"):]
s=s.replace('265000/album.length','2800000/album.length').replace('腾讯 EdgeOne','Netlify').replace('刷新会清除草稿。','草稿保存在当前浏览器。').replace('刷新会清除本页草稿','草稿保存在当前浏览器')
main=read('main.js')
s=s[:s.index('const storage=')]+main[main.index('const storage='):main.index('async function fromBlob')].replace('const storage=new Promise','const storage=giftView?Promise.resolve(null):new Promise')+s[s.index('async function fromBlob'):]
s=s.replace("if(giftView){location.href=maker;return}","if(giftView){location.href=maker;return}")
assert 'chatgpt.site' not in s and 'kv/set' not in s and 'cdn.jsdelivr' not in s
P('public/index.html').write_text(s,encoding='utf8')
s=s.replace('隐藏控件</button>', '隐藏控件</button><button id="rights">照片与分享</button>')
s=s.replace('</style>',P('privacy.css').read_text(encoding='utf8')+'</style>').replace('<dialog id="shareBox"',P('privacy.html').read_text(encoding='utf8')+'<dialog id="shareBox"')
s=s.replace("const giftView=!!envelope","const giftView=!!envelope\n"+P('privacy.js').read_text(encoding='utf8'))
s=s.replace("if($('shareBox').open||","if($('policy').open||$('shareBox').open||")
s=s.replace("    const check=await", """    const owner=res.headers.get('X-Gift-Owner')
    if(!owner)throw Error()
    localStorage.setItem(sentKey+id,JSON.stringify({owner,date:Date.now(),count:album.length}))
    const check=await""")
s=s.replace("    const parts=[]","    localStorage.setItem('tree-test','1');localStorage.removeItem('tree-test')\n    const parts=[]")
s=s.replace("草稿保存在当前浏览器。将压缩并加密上传到Netlify，共 '+album.length+' 张照片。拿到完整链接的人都能查看和转发。之后换图不会改变这份礼物，链接暂不支持撤回，建议另存原图。","树上挂好了 '+album.length+' 张照片。把这份圣诞回忆送给想念的人吧。")
s=s.replace('#giftTitle{','#giftNote{color:#dbd8bc;font-size:13px;margin:-6px 0 16px}#giftNote summary{cursor:pointer;padding:5px 0}#giftTitle{')
s=s.replace('<button id="generate">','<details id="giftNote"><summary>照片与分享说明</summary>请选用适合分享、已征得同意的照片。生成链接时，照片会加密保存到 Netlify 云端，可能在境外处理。收到完整链接的人可以查看和转发。你可以在这个浏览器的「照片与分享」里撤回礼物。</details><button id="generate">')
s=s.replace("$('shareBox').showModal()", "$('giftNote').open=false;$('shareBox').showModal()")

s=s.replace("    if(!response.ok)throw Error()", "    if(response.status===404){say('礼物已撤回或链接无效。');return}\n    if(!response.ok)throw Error()")
def change(old,new):
    global s
    assert s.count(old)==1,old
    s=s.replace(old,new)
change('</style>',P('wish.css').read_text(encoding='utf8')+'</style>')
change('<dialog id="shareBox"',P('wish.html').read_text(encoding='utf8')+'<dialog id="shareBox"')
change('<button data-close>退出祝福','<button id="writeWish">写祝福</button><button id="sendLetter" hidden>送出</button><button data-close>退出祝福')
change('<details id="giftNote">','<button id="editGift">写祝福</button><details id="giftNote">')
change("const giftView=!!envelope","const giftView=!!envelope\n"+P('wish.js').read_text(encoding='utf8'))
change("if($('policy').open||","if($('letter').open||$('policy').open||")
change("  $('message').innerHTML=w[lang+2]+'<small>'+w[lang+4]+'</small>'","  drawLetter(w)")
change('function greet(n=0)','function greet(n=firstCard())')
change("mode==='wish'?wish+1:0","mode==='wish'?wish+1:firstCard()")
change('b.textContent=a[lang];','cardLabel(b,i);')
change('@media(max-width:640px){#message','@media(max-width:640px) and (min-height:541px){#message')
change('b.onclick=()=>greet(i);','')
change("    let offset=0\n    const items=[]","    let offset=readLetter(sizes)\n    const items=[]")
change("album=items;refresh();dial(false);show('toast',false)","album=items;refresh();dial(false);show('toast',false);if(letters.some(written)||!items.length)greet()")
change("if(giftView&&!album.length)return;","")
change("  if(!album.length){say('先挑选想送出的照片，再点「送出这棵树」。');pick();return}","")
change("  $('giftText').textContent='树上挂好了 '+album.length+' 张照片。把这份圣诞回忆送给想念的人吧。'", """  $('giftText').textContent=giftSummary()
  $('editGift').textContent=letters.some(written)?'修改贺卡':'写祝福'
  $('giftUrl').value=''
  show('editGift')""")
change("  b.disabled=true;b.textContent='正在封装礼物…'","  show('editGift',false);b.disabled=true;b.textContent='正在封装礼物…'")
change("    const parts=[]","    const parts=packLetter()")
change("正在保存并验证照片…","正在封好礼物…")
change("生成链接时，照片会加密保存","生成链接时，照片和祝福会加密保存")
change('浏览器会压缩并加密照片','浏览器会压缩照片，并将照片和祝福一起加密')
change("if(mode==='tree'&&!album.length&&(action==='pinch'||action==='swipe'))return pick()", "if(mode==='tree'&&!album.length&&(action==='pinch'||action==='swipe'))return giftView?greet():pick()")

change('</style>',P('music.css').read_text(encoding='utf8')+'</style>')
change('<button id="give">',P('music.html').read_text(encoding='utf8')+'<button id="give">')
change('const preview=document.createElement',P('music.js').read_text(encoding='utf8')+'const preview=document.createElement')
s=s[:s.index('function gift(p,m,strap)')]+P('boxes.js').read_text(encoding='utf8')+s[s.index('const stripe=paint'):]
change('  renderer.render(scene,camera)','  animateBoxes()\n  renderer.render(scene,camera)')
change('return {draw,hit,setAlbum,starHit}', 'return {draw,hit,setAlbum,starHit,openBox}')
change('    else if(world.starHit(ev.clientX,ev.clientY))greet()', '''    else if(world.openBox?.(ev.clientX,ev.clientY))return
    else if(world.starHit(ev.clientX,ev.clientY))greet()''')
# Draw only new photo frames, keeping the same textures when the album changes.
change("""  for(const p of photos){trimmings.remove(p);p.material.map.dispose();p.material.dispose()}
  photos.length=0
  for(let i=0;i<Math.min(24,album.length);i++){""","""  for(let i=photos.length-1;i>=0;i--){
    const p=photos[i]
    if(album[i]===p.userData.item)continue
    trimmings.remove(p);p.material.map.dispose();p.material.dispose()
    photos[i]=null
  }
  photos.length=album.length
  for(let i=0;i<album.length;i++){
    if(photos[i])continue""")
change('    photos.push(o)','    o.userData.item=album[i];photos[i]=o')
change("$('photo').src=a.image.src","$('photo').src=a.url||a.image.src")
change("function pick(index=-1){","function pick(index=-1){if(importing){say('正在挂照片，稍后可以继续添加。');return}warmPhotos();")
change("on('remove',()=>{","on('remove',()=>{\n  if(importing){say('等照片挂好后再移除。');return}")
change("URL.revokeObjectURL(album.splice(slide,1)[0].image.src)","freePhoto(album.splice(slide,1)[0])")
change('</style>','#importStatus{position:fixed;top:calc(max(var(--gap),env(safe-area-inset-top)) + 49px);right:var(--gap);font-size:13px;color:#ffe4ab;pointer-events:none;text-shadow:0 1px 4px #001713}.pure #importStatus,.wish #importStatus,.view #importStatus{display:none}</style>')
change('<button id="give">','<span id="importStatus" role="status" hidden></span><button id="give">')
s=s[:s.index('async function addFiles(')]+P('public/photo-worker.js').read_text(encoding='utf8').split("if(typeof document==='undefined')self.onmessage")[0]+P('import.js').read_text(encoding='utf8')+s[s.index("on('remove',()=>{"):]
change("  $('giftText').textContent=giftSummary()", "    $('giftText').textContent=giftSummary()")
change('<div id="linkBox"', '<button id="backToTree" hidden style="margin:12px auto 0;min-height:34px;color:#ffe0a5">回到树上，后台继续生成</button><div id="linkBox"')
change("  show('editGift',false);b.disabled=true;", "  show('backToTree');show('editGift',false);b.disabled=true;")
change("finally{b.disabled=false;", "finally{show('backToTree',false);b.disabled=false;")
change("on('give',()=>{","""let pendingLink=false
const giveLabel=$('give').innerHTML
on('give',()=>{""")
change("if(giftView){location.href=maker;return}", """if(giftView){location.href=maker;return}
  if($('generate').disabled||pendingLink){
    pendingLink=false
    $('give').innerHTML=giveLabel
    $('shareBox').showModal()
    return
  }
  if(importing)$('giftText').textContent='正在挂照片。点生成后，等全部挂好再一起送出。'
  else""")
change("    const parts=packLetter()", """    const parts=packLetter()
    if(importing){
      b.textContent='等照片挂好…'
      if(!await importing)throw Error('incomplete')
    }
    const batch=album.slice()
    const limit=2800000/batch.length""")
a=s.index('    for(const [i,{image}] of album.entries()){')
b=s.index('      const n=new DataView(new ArrayBuffer(4))',a)
s=s[:a]+"""    for(const [i,item] of batch.entries()){
      b.textContent='正在处理 '+(i+1)+' / '+batch.length
      let photo=item.share||item.blob
      if(photo.size>limit){
        const source=await fromBlob(item)
        try{photo=item.share=await sharePhoto(source.image,limit)}
        finally{URL.revokeObjectURL(source.image.src)}
      }
"""+s[b:]
change('count:album.length','count:batch.length')
change("on('cancelGift',()=>$('shareBox').close())","""on('cancelGift',()=>$('shareBox').close())
on('backToTree',()=>{$('shareBox').close();if(mode!=='tree')closeView()})
$('shareBox').onclose=()=>{
  if($('generate').disabled)$('give').textContent='生成中…'
}""")
change("    show('generate',false);show('linkBox')","""    show('generate',false);show('linkBox')
    if(!$('shareBox').open){
      pendingLink=true
      $('give').textContent='查看专属链接'
      say('礼物已封好，点右上角查看链接。')
    }""")
change("  }catch(err){console.warn(err.message);$('giftText').textContent='生成失败，请检查网络后重试。'}","""  }catch(err){
    const msg=err.message==='incomplete'?'有照片没有挂上，请核对相册后再送出。':'生成失败，请检查网络后重试。'
    $('giftText').textContent=msg
    if(!$('shareBox').open){$('give').innerHTML=giveLabel;say(msg)}
  }""")
P('public/index.html').write_text(s,encoding='utf8')
