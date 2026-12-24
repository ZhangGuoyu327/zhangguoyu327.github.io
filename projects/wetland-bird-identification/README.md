# 湿地鸟类识别 · 图像推理与标注转换

[作品集演示](https://zhangguoyu327.github.io/#bird) · [核心代码](core.py) · [单元测试](test_core.py)

使用 Python 3.10+，在项目根目录运行。

```bash
python -m pip install -r requirements.txt
python demo.py
python -m unittest -v
```

![项目预测样例](example.jpg)

## 输入与输出

默认示例演示 CUB 格式像素坐标到 YOLO 归一化中心点与宽高的转换，并查找类别名称。项目包含从 FastAPI 服务提取的单帧推理、模型缓存、标签映射和绘制模块。测试用模拟模型输出检查坐标和置信度。

有匹配类别表的可信本地权重时，可选安装 ultralytics，再运行以下命令。结果写入当前目录 prediction.jpg，运行前请确认没有需要保留的同名文件。

```bash
python -m pip install ultralytics
python demo.py --weights model.pt --image input.jpg
```

原型的类别表依赖训练标签顺序，其他模型需核对 species.py 的映射。界面中的物种名称是模型预测，仅供演示。中文绘制需要系统中文字体。未上传权重、数据库、摄像头配置或完整平台服务。
