const sentKey='sent-tree:'
function listSent(){
  const box=$('sentList')
  box.replaceChildren()
  const keys=Object.keys(localStorage).filter(k=>k.startsWith(sentKey)).reverse()
  if(!keys.length)box.textContent='暂无可管理的链接'
  for(const key of keys){
    const id=key.slice(sentKey.length)
    const {owner,date,count}=JSON.parse(localStorage.getItem(key))
    const row=document.createElement('div'),btn=document.createElement('button')
    row.append(new Date(date).toLocaleString()+' · '+count+' 张',btn)
    btn.textContent='撤回'
    btn.onclick=async()=>{
      if(!confirm('确认撤回这份礼物并删除云端照片？链接将失效，不能恢复。'))return
      btn.disabled=true
      try{
        const r=await fetch('/api/gifts?id='+id,{method:'DELETE',headers:{'X-Gift-Owner':owner}})
        if(r.status!==204&&r.status!==404)throw Error()
        localStorage.removeItem(key);listSent();$('noticeText').textContent='这份礼物已撤回。'
      }catch{$('noticeText').textContent='撤回未确认，请稍后重试。';btn.disabled=false}
    }
    box.append(row)
  }
}
on('rights',()=>{
  show('sentArea',!giftView)
  $('noticeText').textContent=''
  if(!giftView)try{listSent()}catch{$('sentList').textContent='无法读取本机记录。'}
  $('policy').showModal()
})
