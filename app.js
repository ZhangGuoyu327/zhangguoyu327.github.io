const $=id=>document.getElementById(id)
const sets={
 smoke:[[13,'在摄像头预览中设置检测范围'],[14,'现场抓拍 · 同时检查烟区与设备位置'],[49,'车头画面 · 关联车牌识别结果']],
 platform:[[27,'告警列表 · 同屏查看不同时间的抓拍记录'],[38,'平台详情 · 放大查看单次告警']],
 fire:[[58,'疑似烟柱 · 山坡远景'],[62,'疑似烟柱 · 屋顶后方'],[66,'疑似烟柱 · 居民区远景']],
 soil:[[91,'城市地块 · 大面积裸土'],[82,'田块边缘 · 植被与翻耕区'],[86,'绿地边缘 · 局部候选区']]
}
const path=id=>'media/'+id+([13,27,38].includes(id)?'.png':id===14?'.jpeg':'.jpg')
let current,position
function show(list,n){
 current=list
 position=(n+list.length)%list.length
 const [id,title]=list[position]
 $('zoom').src=$('original').href=path(id)
 $('zoom').alt=title
 $('label').textContent=(position+1)+' / '+list.length+'　'+title
 if(!$('viewer').open)$('viewer').showModal()
}
$('close').onclick=()=>$('viewer').close()
$('prev').onclick=()=>show(current,position-1)
$('next').onclick=()=>show(current,position+1)
$('viewer').onkeydown=e=>{
 if(e.key==='ArrowLeft')$('prev').click()
 if(e.key==='ArrowRight')$('next').click()
}
document.querySelectorAll('.gallery').forEach(g=>{
 const list=sets[g.dataset.set]
 list.forEach(([id,title],n)=>{
  const btn=document.createElement('button')
  btn.innerHTML='<img loading="lazy" src="'+path(id)+'" alt=""><span>'+title+' ↗</span>'
  btn.onclick=()=>g.dataset.set==='soil'
    ?show([[id,title+' · 检测结果'],[id+'-raw',title+' · 原图']],0)
    :show(list,n)
  g.append(btn)
 })
})
let frame=91, raw=false
function render(){
 const name=sets.soil.find(([id])=>id===frame)[1].split(' · ')[0]
 $('scene').src=path(frame+(raw?'-raw':''))
 $('scene').alt=$('caption').textContent=name+(raw?' · 原始画面':' · 检测结果')
 $('toggle').textContent=raw?'查看检测结果':'查看原图'
 document.querySelectorAll('[data-frame]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.frame)===frame))
 $('full').onclick=e=>{e.preventDefault();show([[frame,name+' · 检测结果'],[frame+'-raw',name+' · 原始画面']],Number(raw))}
}
document.querySelectorAll('[data-frame]').forEach(b=>b.onclick=()=>{frame=Number(b.dataset.frame);render()})
$('toggle').onclick=()=>{raw=!raw;render()}
render()
for(const [name,ms] of [['YOLOv8n',77.1],['YOLO26n',84],['YOLO26s',141.4]]){
 $('bars').innerHTML+='<div>'+name+'<span>'+ms.toFixed(1)+' ms</span><div style="width:'+ms/1.5+'%"></div></div>'
}
function updateBoxes(){
  const shift=Number($('distance').value)
  const intersection=Math.max(0,160-shift)*100
  const iou=intersection/(32000-intersection)
  const merge=iou>=0.5
  $('boxes').innerHTML=`<rect x="30" y="28" width="160" height="100" fill="#83cdff22" stroke="#83cdff"/>
    <rect x="${30+shift}" y="28" width="160" height="100" fill="#ffb45c22" stroke="#ffb45c"/>
    ${merge?'<rect x="26" y="24" width="'+(168+shift)+'" height="108" fill="none" stroke="#c2fa64" stroke-dasharray="6 4"/>':''}`
  $('score').textContent='IoU '+iou.toFixed(3)+(merge?'　合并为 1 个框':'　保留 2 个框')
}
$('distance').oninput=updateBoxes
updateBoxes()
const zone=$('zone')
let start
function drawRegion(x,y,w,h){
 Object.assign($('region').style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
}
$('reset').onclick=()=>drawRegion(49,18,45,62)
$('reset').click()
function point(e){
 const b=zone.getBoundingClientRect()
 const limit=v=>Math.max(0,Math.min(v*100,100))
 return [limit((e.clientX-b.left)/b.width),limit((e.clientY-b.top)/b.height)]
}
zone.onpointerdown=e=>{
 if(!e.isPrimary)return
 zone.setPointerCapture(e.pointerId)
 start=point(e)
}
zone.onpointermove=e=>{
 if(!start||!e.isPrimary)return
 const [a,b]=start,[x,y]=point(e)
 if(Math.abs(x-a)>2&&Math.abs(y-b)>2)drawRegion(Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b))
}
zone.onlostpointercapture=()=>{start=null}
