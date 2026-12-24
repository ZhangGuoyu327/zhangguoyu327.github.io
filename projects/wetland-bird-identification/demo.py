from argparse import ArgumentParser
from pathlib import Path
from core import YoloDetector, convert_box_to_yolo

parser = ArgumentParser()
parser.add_argument("--weights", type=Path)
parser.add_argument("--image", type=Path)
args = parser.parse_args()
if args.weights or args.image:
    if not all(x and x.is_file() for x in [args.weights, args.image]):
        parser.error("pass both local files")
    import cv2

    frame = cv2.imread(str(args.image))
    if frame is None:
        parser.error("image unreadable")
    result = YoloDetector().detect_frame(frame, {"model_path": str(args.weights)})
    print(result["detections"])
    if not cv2.imwrite("prediction.jpg", result["frame"]):
        raise IOError("write failed")
else:
    print("YOLO xywh:", convert_box_to_yolo(20, 30, 60, 40, 100, 100))
    print("label:", YoloDetector()._species_for_box(-1, "Dunlin")["zh_name"])
