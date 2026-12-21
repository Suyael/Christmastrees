let importing=null,photoWorker
function warmPhotos(){
  if(!photoWorker&&window.Worker&&window.OffscreenCanvas){
    try{
      photoWorker=new Worker('/photo-worker.js')
      photoWorker.onerror=()=>{photoWorker?.terminate();photoWorker=null}
    }catch{}
  }
}
function freePhoto(item){
  URL.revokeObjectURL(item.url||item.image.src)
  item.image.close?.()
}
function workerPhoto(worker,file,limit,preview){
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('worker timeout')),6000)
    worker.onerror=worker.onmessageerror=()=>{clearTimeout(timer);reject(Error('worker error'))}
    worker.onmessage=({data})=>{
      if(!data.preview)clearTimeout(timer)
      if(data.preview)preview(data.preview)
      else if(data.failed)reject(Error('decode'))
      else resolve(data)
    }
    worker.postMessage({file,limit})
  })
}
function finishPhoto(item,result){
  const url=item.url
  item.url=URL.createObjectURL(result.blob)
  if($('photo').src===url)$('photo').src=item.url
  URL.revokeObjectURL(url)
  Object.assign(item,result)
}
async function addFiles(files,index){
  await ready
  let count=0,failed=0
  const total=Math.min(files.length,index<0?24-album.length:1)
  if(!total){say('树上最多可以挂 24 张照片。');return false}
  const limit=2800000/(album.length+(index<0?total:0))
  warmPhotos()
  const deferred=[]
  let worker=photoWorker
  photoWorker=null
  try{
    for(const file of files.slice(0,total)){
      let item
      const position=index<0?album.length:index
      const old=album[position]
      function attach(image){
        item={name:file.name.replace(/\.[^.]+$/,''),image,url:URL.createObjectURL(file)}
        album[position]=item
        refresh()
        if(index>=0)view(index)
        else if(!count){slide=position;unfold(0);if(smallScreen.matches)dial(false)}
        $('importStatus').textContent='已挂上 '+(count+1)+' / '+total
      }
      try{
        let result
        if(worker){
          try{result=await workerPhoto(worker,file,limit,attach)}
          catch{worker.terminate();worker=null}
        }
        if(result)finishPhoto(item,result)
        else{
          if(!item){
            const original=await fromBlob({name:file.name,blob:file})
            try{attach(photoCanvas(original.image,600))}
            finally{URL.revokeObjectURL(original.image.src)}
          }
          deferred.push({file,item})
          await new Promise(requestAnimationFrame)
        }
        if(old)freePhoto(old)
        count++
      }catch{
        failed++
        if(item){
          freePhoto(item)
          if(old)album[position]=old
          else album.pop()
          refresh()
          if(mode==='view'){if(album.length)view(Math.min(slide,album.length-1));else closeView()}
        }
      }
    }
  }finally{worker?.terminate()}
  for(const [i,{file,item}] of deferred.entries()){
    $('importStatus').textContent='本地保存中 '+(i+1)+' / '+deferred.length
    try{
      const original=await fromBlob({name:file.name,blob:file})
      try{
        const blob=await jpeg(photoCanvas(original.image,1800),.91)
        finishPhoto(item,{blob,share:blob.size<=limit?blob:await sharePhoto(original.image,limit)})
      }finally{URL.revokeObjectURL(original.image.src)}
    }catch{
      // Keep the visible preview if a browser cannot encode the full resolution.
      const blob=await jpeg(photoCanvas(item.image,600),.91)
      finishPhoto(item,{blob})
      say('有照片仅保存了预览清晰度。')
    }
  }
  if(count)persist()
  if(failed)say(failed+' 张照片没能读入，请检查后再送出。')
  else if(total<files.length)say('树上最多可以挂 24 张照片。')
  return !failed&&total===files.length
}
$('file').onchange=ev=>{
  const files=Array.from(ev.target.files)
  ev.target.value=''
  if(!files.length||importing||giftView)return
  $('importStatus').textContent='正在挂照片…'
  show('importStatus')
  importing=addFiles(files,replacing).catch(()=>{
    say('本地处理未完成，请重新选择照片。')
    return false
  }).finally(()=>{
    importing=null
    show('importStatus',false)
    if($('shareBox').open&&!$('generate').disabled)$('giftText').textContent=giftSummary()
  })
}
