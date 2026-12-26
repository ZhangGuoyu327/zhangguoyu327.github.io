# ZhangGuoyu327 · 计算机视觉与边缘 AI

我在实习期间参与了环境监测系统的开发，从训练样本整理、视频推理到 RK3588 现场部署。这份作品集用实际抓拍、系统界面和视频展示项目功能。素材来自阶段测试，最终版本可能有所不同。

[打开在线作品集](https://zhangguoyu327.github.io/) · [视频回看](https://zhangguoyu327.github.io/#smoke) · [同帧对照](https://zhangguoyu327.github.io/#soil) · [跟踪实验](https://zhangguoyu327.github.io/#track)

[![作品集首页](preview.png)](https://zhangguoyu327.github.io/)

## 可运行的项目模块

- [车辆黑烟检测 · 烟区五点采样](https://github.com/ZhangGuoyu327/vehicle-smoke-detection)
- [秸秆焚烧监测 · 视频质量与告警去重](https://github.com/ZhangGuoyu327/straw-burning-detection)
- [无人机裸土识别 · 航拍框后处理](https://github.com/ZhangGuoyu327/uav-bare-soil-detection)
- [RK3588 部署 · ONNX 转换与图像预处理](https://github.com/ZhangGuoyu327/rknn-model-deployment)

- [轨迹编号与卡尔曼预测](projects/person-tracking-lab/)

- [鸟类识别与标注转换](projects/wetland-bird-identification/)

## 车辆黑烟检测

在检测站按机位设置排烟监测范围，结合烟区检测、林格曼分级和车牌识别，保留可供回看的证据帧和视频。点击下方画面查看对应的检测视频。

[![车底视角](media/0.jpg)](media/clip0.mp4)

[侧向机位视频](media/clip1.mp4) · [摄像头选区界面](media/13.png) · [现场检测抓拍](media/14.jpeg)

### 从上报到复核

[切换查看三张系统截图](https://zhangguoyu327.github.io/#review)。在 GPU 版平台上，先按检测线、时间和复核状态筛选记录，再进入事件详情，对照段内峰值、视频和证据帧。

[![黑烟检测上报详情与分段证据](media/review-event.png)](https://zhangguoyu327.github.io/#review)

### 排烟与烟色采样

[播放后置机位的排烟视频](media/grading.mp4)。模型用红框标记烟团，早期分级方案在中心绿色区域采样，后续版本增加了四角采样。

![林格曼烟色采样](media/sample14.jpeg)

## 秸秆焚烧监测

从硬盘录像机接入多路视频，检查画面质量、判断火点是否重复，并将疑似烟雾告警上传到平台。值班人员可从列表进入单条告警，结合周围地形复核烟雾来源。

| 山坡远景 | 屋顶后方 | 村庄远景 |
| --- | --- | --- |
| ![山坡](media/58.jpg) | ![屋顶](media/62.jpg) | ![村庄](media/66.jpg) |

[告警列表](media/27.png) · [单条告警](media/38.png)

[拖动查看村庄、山谷和水库的同帧对照](https://zhangguoyu327.github.io/#fire)

## 无人机裸土识别

定时获取航拍视频，分段完成推理，将检测框映射到原图并处理重叠区域。每次抓拍同时保存原始画面和带框结果，方便逐帧核对。

| 同帧原图 | 模型输出 |
| --- | --- |
| ![原图](media/91-raw.jpg) | ![检测结果](media/91.jpg) |
| ![田块](media/82-raw.jpg) | ![田块检测](media/82.jpg) |

## RK3588 边缘部署

模型经 PyTorch、ONNX 转换到 RKNN。部署时核对输入格式、缩放补边和坐标还原，并结合设备上的推理耗时与后处理开销选择模型。

[查看模型配置界面与检测范围交互](https://zhangguoyu327.github.io/#edge)。页面中的配置截图来自离线渲染的项目模板。

## 实验室人员跟踪原型

YOLO 检测人体，ByteTrack 关联相邻帧，DeepFace 将识别结果与轨迹关联。[逐帧查看检测框](https://zhangguoyu327.github.io/#track) 展示从原始演示视频提取的位置变化，不包含人员原始影像。

## 湿地鸟类识别原型

[查看不同背景下的预测样例](https://zhangguoyu327.github.io/#bird)。模型输出与物种表关联，支持图片、视频和摄像头输入。样例为模型预测，未经专家鉴定。

## 本地体验

下载仓库并解压，打开 [index.html](index.html) 即可。页面支持原图切换、图片放大、检测视频回放、拖动选区和重叠框实验。选区和重叠框实验在浏览器内演示，不连接生产设备。

[GitHub 个人主页](https://github.com/ZhangGuoyu327)
