const tracksByBox=[
  ['bells','铃儿响叮当'],['wishes','祝你圣诞快乐'],
  ['silent','平安夜'],['halls','装饰大厅'],
  ['snow','窗前初雪'],['joy','普世欢腾'],
  ['rest','祝愿世人皆欢畅'],['fir','圣诞树']
]
const carol=$('carol'),record=$('music'),songName=$('songName')
let trackIndex=0,hideSong
carol.volume=.58
carol.defaultPlaybackRate=1.25
carol.preservesPitch=true
function musicState(){
  const name=tracksByBox[trackIndex][1]
  record.setAttribute('aria-pressed',String(!carol.paused))
  record.title=(carol.paused?'播放':'暂停')+' · '+name+'（点其他礼盒切歌）'
  record.setAttribute('aria-label',record.title)
  if(carol.paused)songName.hidden=true
}
function playMusic(index=trackIndex){
  if(index!==trackIndex||carol.error){
    trackIndex=index
    carol.src='/'+tracksByBox[index][0]+'.mp3'
  }
  songName.textContent=tracksByBox[index][1]
  songName.hidden=false
  clearTimeout(hideSong)
  hideSong=setTimeout(()=>songName.hidden=true,3200)
  if(!carol.paused)return
  carol.playbackRate=carol.defaultPlaybackRate
  carol.play().catch(err=>{if(err.name!=='AbortError')say('音乐暂时没响起来，点左上角唱片再试一次。')})
}
carol.onplaying=carol.onpause=carol.onerror=musicState
record.onclick=()=>carol.paused?playMusic():carol.pause()
