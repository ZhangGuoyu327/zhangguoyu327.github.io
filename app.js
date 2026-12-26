const $=id=>document.getElementById(id)
const sets={
 bird:[['shore','岸边觅食 · 低头姿态'],['rock','岩石背景 · 侧身站立'],['water','浅水滩涂 · 水面倒影']],
 grade:[['sample14','中心采样 · 排气口下方的浓烟'],['sample15','中心采样 · 对照烟区边缘与中心']],
 device:[['control','裸土推理配置页 · 由项目模板离线渲染，未连接设备']],
 smoke:[[13,'在摄像头预览中设置检测范围'],[14,'现场抓拍 · 同时检查烟区与设备位置'],[49,'车头画面 · 关联车牌识别结果']],
 platform:[[27,'告警列表 · 同屏查看不同时间的抓拍记录'],[38,'平台详情 · 放大查看单次告警']],
 fire:[[58,'疑似烟柱 · 山坡远景'],[62,'疑似烟柱 · 屋顶后方'],[66,'疑似烟柱 · 居民区远景']],
 soil:[[91,'城市地块 · 大面积裸土'],[82,'田块边缘 · 植被与翻耕区'],[86,'绿地边缘 · 局部候选区']]
}
const path=id=>'media/'+id+([13,27,38,'control','review-records','review-event','review-evidence'].includes(id)?'.png':id===14||String(id).startsWith('sample')?'.jpeg':'.jpg')
let current,position
function show(list,n){
 setScale(false)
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

const samples=[[0, 1, 650, 256, 1278], [3, 1, 650, 257, 1278], [6, 17, 662, 263, 1278], [9, 17, 662, 263, 1278], [12, 33, 675, 274, 1278], [15, 43, 691, 266, 1278], [18, 43, 691, 266, 1278], [21, 55, 704, 262, 1276], [24, 55, 704, 262, 1276], [27, 73, 714, 276, 1276], [30, 97, 719, 286, 1278], [33, 97, 719, 286, 1278], [36, 125, 719, 284, 1277], [39, 125, 718, 284, 1277], [42, 160, 718, 286, 1277], [45, 200, 718, 288, 1277], [48, 201, 718, 289, 1277], [51, 248, 718, 292, 1278], [54, 248, 718, 292, 1278], [57, 356, 718, 504, 1278], [81, 30, 360, 370, 1272], [84, 30, 360, 370, 1272], [87, 58, 390, 368, 1268], [90, 91, 412, 360, 1214], [93, 91, 412, 360, 1214], [96, 112, 436, 348, 1186], [99, 112, 436, 348, 1186], [102, 109, 468, 332, 1242], [105, 112, 493, 324, 1256], [108, 112, 493, 324, 1256], [111, 115, 510, 312, 1242], [114, 115, 510, 312, 1242], [117, 117, 522, 302, 1220], [120, 108, 547, 294, 1256], [123, 108, 547, 294, 1256], [126, 127, 553, 290, 1176], [129, 127, 552, 290, 1176], [132, 152, 584, 290, 1150], [135, 163, 618, 292, 1166], [138, 163, 618, 292, 1166], [141, 211, 654, 292, 1122], [144, 211, 654, 292, 1122], [147, 286, 708, 296, 1088], [156, 392, 719, 294, 1012]]
const comparisons={
 fire:[
 ['village','村庄屋顶','沿屋顶往上看，浅色烟柱从建筑背后升起。对照原图，可以判断红框对应的是烟柱还是整栋房屋。'],
 ['valley','山谷远景','注意画面左侧边缘。山体背光，烟雾和远处薄雾颜色相近，复核时需要结合烟雾的起点。'],
 ['lake','水库岸边','沿水岸向山坡看。亮色岩壁、植被与雾气同时入镜，需要结合相邻帧确认烟雾来源。']
 ],
 soil:[
 ['bridge','桥边场地','沿桥面两侧查看。道路把地块分隔开，原图能帮助判断相邻框是否覆盖了不同区域。'],
 ['site','施工区域','沿施工带查看长条形区域。对照原图，可以检查框内是否把施工结构和裸露地面一起圈入。'],
 ['rail','道路沿线','道路和绿化带形成狭长边界。切换到原图一侧，检查框边缘与路面的距离。']
 ]
}
document.querySelectorAll('[data-pairs]').forEach(panel=>{
 const rows=comparisons[panel.dataset.pairs]
 panel.innerHTML='<div class="split"><img alt="原始画面"><img alt="模型检测结果"><span>原图</span><span>检测结果</span><b></b><input type="range" aria-label="拖动对比原图和检测结果" min="0" max="100" value="32"></div><div><small>BEFORE / AFTER</small><h3></h3><p></p><div class="options"></div><button class="expand">放大对照 ↗</button></div>'
 const [before,after]=panel.querySelectorAll('img')
 const slider=panel.querySelector('input')
 slider.oninput=()=>panel.style.setProperty('--cut',slider.value+'%')
 const buttons=rows.map(([id,title,body],index)=>{
  const button=document.createElement('button')
  button.textContent=title
  panel.querySelector('.options').append(button)
  button.onclick=()=>{
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
   panel.querySelector('h3').textContent=title
   panel.querySelector('p').textContent=body
   before.src=path(id+'-raw')
   after.src=path(id)
   slider.value=32
   slider.oninput()
   panel.querySelector('.expand').onclick=()=>show([[id,title+' · 检测结果'],[id+'-raw',title+' · 原图']],0)
  }
  return button
 })
 buttons[0].click()
})
const color=f=>f<60?'#ffad58':'#c2fa64'
const outline=([f,l,r,t,b],x,y,k,opacity=1)=>`<rect x="${x+l*k}" y="${y+t*k}" width="${(r-l)*k}" height="${(b-t)*k}" stroke="${color(f)}" fill="${color(f)}" fill-opacity=".05" stroke-width="2.5" opacity="${opacity}"/>`
$('mini').innerHTML=[0,24,48,81,99,117,141,156].map((f,i)=>outline(samples.find(a=>a[0]===f),12+i*23,0,.15,.35+(i%4)*.2)).join('')
function plot(){
 const frame=Number($('scrub').value)*3
 const hit=samples.find(v=>v[0]===frame)
 $('trace').innerHTML='<rect x="14" y="6" width="180" height="320" fill="#101412" stroke="#82918a"/>'+
 (hit?outline(hit,14,6,.25):'')+
 '<g fill="#c4cfc8" font-size="16"><text x="220" y="30">框中心的水平位置</text><text x="220" y="305">起始</text><text x="502" y="305">结束</text></g>'+
 [60,165,270].map(y=>`<path d="M220 ${y}h316" stroke="#47564e"/>`).join('')+
 samples.map(([f,l,r])=>`<circle cx="${220+f*2}" cy="${270-(l+r)*210/1440}" r="${frame===f?7:3}" fill="${color(f)}"/>`).join('')+
 `<path d="M${220+frame*2} 46v230" stroke="white" stroke-dasharray="4 4"/>`
 $('frameLabel').textContent='画面 '+String(frame+1).padStart(3,'0')+'　/　'+(hit?'已提取检测框':'未提取到完整框')
}
$('scrub').oninput=plot
plot()

// The report, individual events and frame-level observations have different scopes.
const reviewSteps=[
 ['review-records','先找到这次检测','按时间、检测线和复核状态缩小范围。第一条记录列出 10 个事件段。打开详情后，可以逐段查看烟色变化。','记录显示 3.8 级','当前状态为待复核','查看第 1 段 →'],
 ['review-event','把视频定位到烟色峰值','第 1 段从 43.7 秒持续到 51.7 秒。复核时可以从峰值附近开始回看，再往前后确认烟雾从哪里出现。','第 1 段为 2.6 级','46.3 秒处达到 2.7 级','切换到第 7 段 →'],
 ['review-evidence','用证据帧检查遮挡','第 7 段详情提示暂无证据视频。下方仍可查看整次检测的证据帧，逐张检查红框是否落在地面、设备或经过的人员身上。','第 7 段为 3.2 级','整次检测共 25 张证据帧','返回上报记录 ↺']
]
const reviewButtons=[...document.querySelectorAll('.steps button')]
const reviewImage=$('reviewOpen').querySelector('img')
function selectReview(i){
 const [id,title,body,value,note,action]=reviewSteps[i]
 reviewButtons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 reviewImage.src=path(id)
 reviewImage.alt=title
 $('reviewOpen').dataset.step=i
 document.querySelector('.notes h4').textContent=title
 document.querySelector('.notes p').textContent=body
 $('readout').textContent=value+'\n'+note
 $('advance').textContent=action
 $('advance').onclick=()=>selectReview((i+1)%3)
 $('reviewOpen').onclick=()=>show(reviewSteps,i)
}
reviewButtons.forEach((b,i)=>b.onclick=()=>selectReview(i))
selectReview(0)

function setScale(on){
 $('pan').classList.toggle('magnified',on)
 $('scale').textContent=on?'适应窗口':'放大细看'
 $('scale').setAttribute('aria-pressed',on)
 $('pan').scrollTo(0,0)
}
$('scale').onclick=() => setScale(!$('pan').classList.contains('magnified'))
$('zoom').onclick=()=>$('scale').click()
$('viewer').onclick=e=>{
 if(e.target===$('viewer'))$('viewer').close()
}
const links=[...document.querySelectorAll('#caseNav a[href]:not([href="#home"])')]
const chapters=links.map(a=>document.querySelector(a.hash))
function highlight(){
 const index=chapters.reduce((active,el,i)=>el.getBoundingClientRect().top<=150?i:active,0)
 links.forEach((link,i)=>{
  if(index===i)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
}
window.addEventListener('scroll',highlight,{passive:true})
highlight()
document.addEventListener('play',event=>{
 if(event.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==event.target)v.pause()})
},true)
