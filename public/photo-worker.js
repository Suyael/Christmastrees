function photoCanvas(image,edge){
  const k=Math.min(1,edge/Math.max(image.width,image.height))
  const w=Math.max(1,Math.round(image.width*k)),h=Math.max(1,Math.round(image.height*k))
  const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
  c.width=w;c.height=h
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fff1d6';ctx.fillRect(0,0,w,h)
  ctx.drawImage(image,0,0,w,h)
  return c
}
async function jpeg(c,quality){
  try{
    const result=await (c.convertToBlob?c.convertToBlob({type:'image/jpeg',quality}):new Promise(done=>c.toBlob(done,'image/jpeg',quality)))
    if(!result)throw Error('JPEG')
    return result
  }finally{c.width=c.height=1}
}
async function sharePhoto(image,limit){
  let edge=Math.min(1280,Math.sqrt(limit*16))
  for(;;){
    const photo=await jpeg(photoCanvas(image,edge),.81)
    if(photo.size<=limit||edge<=130)return photo
    edge=Math.max(130,edge*Math.min(.82,Math.sqrt(limit/photo.size)*.91))
  }
}
if(typeof document==='undefined')self.onmessage=async({data:{file,limit}})=>{
  let image
  try{
    image=await createImageBitmap(file)
    const preview=photoCanvas(image,600).transferToImageBitmap()
    self.postMessage({preview},[preview])
    const blob=await jpeg(photoCanvas(image,1800),.91)
    const share=blob.size<=limit?blob:await sharePhoto(image,limit)
    self.postMessage({blob,share})
  }catch{self.postMessage({failed:true})}
  finally{image?.close()}
}
