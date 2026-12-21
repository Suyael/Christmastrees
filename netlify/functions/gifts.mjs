import {getStore} from '@netlify/blobs'
const headers={'Cache-Control':'no-store','Content-Type':'application/octet-stream','X-Content-Type-Options':'nosniff'}
const strong={consistency:'strong'}
const digest=async token=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex')
export async function handle(req,store){
  const fail=status=>new Response(null,{status,headers})
  const url=new URL(req.url),id=url.searchParams.get('id')
  if(req.method!=='GET'&&req.headers.get('origin')!==url.origin)return fail(403)
  if(req.method==='POST'&&!url.search){
    if(req.headers.get('content-type')!=='application/octet-stream')return fail(415)
    if(Number(req.headers.get('content-length'))>3200000)return fail(413)
    const bytes=await req.arrayBuffer()
    if(bytes.byteLength<48||bytes.byteLength>3200000)return fail(413)
    const key=crypto.randomUUID().replaceAll('-',''),owner=crypto.randomUUID()
    const result=await store.set(key,bytes,{onlyIfNew:true,metadata:{owner:await digest(owner)}})
    if(!result.modified)return fail(409)
    return new Response(key,{status:201,headers:{...headers,'X-Gift-Owner':owner}})
  }
  if(!/^[0-9a-f]{32}$/.test(id))return fail(404)
  if(req.method==='DELETE'){
    const token=req.headers.get('X-Gift-Owner')
    if(!token||token.length!==36)return fail(403)
    const info=await store.getMetadata(id,strong)
    if(!info)return fail(404)
    if(info.metadata?.owner!==await digest(token))return fail(403)
    await store.delete(id)
    return fail(204)
  }
  if(req.method!=='GET'&&req.headers.get('origin')!==url.origin)return fail(403)
  if(req.method==='POST'&&!url.search){
    if(req.headers.get('content-type')!=='application/octet-stream')return fail(415)
    if(Number(req.headers.get('content-length'))>3200000)return fail(413)
    const bytes=await req.arrayBuffer()
    if(bytes.byteLength<48||bytes.byteLength>3200000)return fail(413)
    const key=crypto.randomUUID().replaceAll('-',''),owner=crypto.randomUUID()
    const result=await store.set(key,bytes,{onlyIfNew:true,metadata:{owner:await digest(owner)}})
    if(!result.modified)return fail(409)
    return new Response(key,{status:201,headers:{...headers,'X-Gift-Owner':owner}})
  }
  if(!/^[0-9a-f]{32}$/.test(id))return fail(404)
  if(req.method==='DELETE'){
    const token=req.headers.get('X-Gift-Owner')
    if(!token||token.length!==36)return fail(403)
    const info=await store.getMetadata(id,strong)
    if(!info)return fail(404)
    if(info.metadata?.owner!==await digest(token))return fail(403)
    await store.delete(id)
    return fail(204)
  }
  if(req.method==='POST'){
    const reason=url.searchParams.get('report')
    if(!['privacy','illegal','scam','other'].includes(reason))return fail(400)
    if(!await store.getMetadata(id,strong))return fail(404)
    await store.setJSON('reports/'+id+'/'+reason,{id,reason,at:new Date().toISOString()},{onlyIfNew:true})
    return fail(204)
  }
  if(req.method!=='GET')return fail(405)
  const data=await store.get(id,{type:'arrayBuffer',...strong})
  return data?new Response(data,{headers}):fail(404)
}
export default req=>handle(req,getStore('christmas'))
export const config={path:'/api/gifts',rateLimit:{windowSize:60,windowLimit:36,aggregateBy:['ip']}}
