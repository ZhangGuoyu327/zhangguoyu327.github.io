const projects = [
  ['车辆黑烟检测','RKNN · OpenCV · FFmpeg',
    '路侧视频里，单张截图很难解释一次排烟过程。系统检测疑似黑烟，按林格曼等级评估烟色深浅，生成带标注的证据帧和视频片段。',
    '在烟区内选取五个位置做灰度采样，逐帧计算等级并汇总。路侧版本还接入了车牌识别和平台上报。',
    '分级流程已做视频测试。现场仍有误报，需回看连续帧，核对烟区和车辆的关联。'],
  ['秸秆焚烧监测','FastAPI · MySQL · RKNN',
    '同一处烟雾可能持续数分钟。多路摄像头接入后，值班人员需要看到独立火点，减少同一事件的重复提醒。',
    '按通道维护检测状态，过滤灰帧和损坏帧。根据火点位置和上报时间判断是否重复，保存告警并跟踪上传状态。',
    '已在边缘设备上完成多路联测。现场复核时将疑似焚烧和其他烟雾分开记录，保留人工判断环节。'],
  ['无人机裸土识别','Python · YOLO · RK3588',
    '巡查人员需要从长航拍视频中找到裸露地块。系统定时获取视频，筛选候选帧，成对保存原图和标注图。',
    '按视频片段分配推理任务，剔除嵌套框并合并重叠框。记录已保存的帧，便于任务恢复和结果上报。',
    '已用长视频对比模型输出。相邻帧会多次拍到同一地块，评估时分别统计抓拍帧数和独立场景数。'],
  ['边缘模型部署','PyTorch · ONNX · RKNN',
    '把训练模型移到 RK3588 后，需要确认输入格式、输出解析和原图坐标都能对应。',
    '经 ONNX 转换模型，按比例缩放并补边。推理后去除补边偏移，再按缩放比例将检测框映射回原图。',
    '转换流程已用于多个检测项目。用同一张图核对各阶段输出，可以把框偏移问题定位到预处理或坐标还原环节。']
]
const $=id=>document.getElementById(id)
const tabs=projects.map(([title],i)=>{
  const button=document.createElement('button')
  button.innerHTML='<small>0'+(i+1)+' / PROJECT</small>'+title
  button.onclick=()=>selectProject(i)
  $('tabs').append(button)
  return button
})
function selectProject(i){
  const [title,tools,goal,method,result]=projects[i]
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
  $('scene').innerHTML=illustration(i,'hero')
  $('caption').textContent=title+' · 功能示意'
  $('detail').innerHTML=`<div><div class="preview">${illustration(i,'detail')}</div><p>${tools}</p></div>
  <div><h3>${title}</h3><p>${goal}</p><strong>我参与的实现</strong><p>${method}</p><strong>测试与复核</strong><p>${result}</p></div>`
}
$('toggle').onclick=()=>{
  const hidden=$('scene').classList.toggle('clean')
  $('toggle').setAttribute('aria-pressed',!hidden)
  $('toggle').textContent=hidden?'显示标注':'隐藏标注'
}
selectProject(0)

// Standalone illustration of intersection over union, using synthetic boxes.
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
