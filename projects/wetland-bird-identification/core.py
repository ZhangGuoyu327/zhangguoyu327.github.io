import time
from typing import Any
from pathlib import Path
from species import SPECIES_BY_KEY, SPECIES_BY_INDEX, normalize_species_key


class DetectorUnavailable(RuntimeError):
    pass


class YoloDetector:
    def __init__(self) -> None:
        self._model = None
        self._model_path = ""

    def _load_model(self, model_path: str):
        if self._model is not None and self._model_path == model_path:
            return self._model
        try:
            from ultralytics import YOLO
        except Exception as exc:
            raise DetectorUnavailable(
                "缺少 ultralytics 依赖，请先执行 pip install -r requirements.txt"
            ) from exc
        path = Path(model_path)
        if not path.exists():
            raise DetectorUnavailable(f"模型文件不存在: {path}")
        self._model = YOLO(str(path))
        self._model_path = str(path)
        return self._model

    def _species_for_box(self, class_id: int, raw_name: str) -> dict[str, Any]:
        key = normalize_species_key(raw_name)
        return (
            SPECIES_BY_KEY.get(key)
            or SPECIES_BY_INDEX.get(class_id)
            or {
                "key": key or str(class_id),
                "zh_name": key or str(class_id),
                "scientific_name": key or str(class_id),
                "family": "未知",
                "protection_level": "未知",
                "description": "",
            }
        )

    def detect_frame(self, frame, settings: dict[str, str]) -> dict[str, Any]:
        model = self._load_model(settings["model_path"])
        conf = float(settings.get("confidence_threshold", 0.5))
        iou = float(settings.get("nms_threshold", 0.45))
        started = time.perf_counter()
        results = model.predict(frame, conf=conf, iou=iou, verbose=False)
        elapsed_ms = (time.perf_counter() - started) * 1000
        result = results[0]
        detections = self._extract_detections(result)
        annotated = self._draw_detections(frame, detections)
        return {
            "frame": annotated,
            "detections": detections,
            "inference_time_ms": round(elapsed_ms, 2),
            "model_name": Path(settings.get("model_path", "")).name,
        }

    def _extract_detections(self, result) -> list[dict[str, Any]]:
        names = getattr(result, "names", {}) or {}
        detections = []
        boxes = getattr(result, "boxes", None)
        if boxes is None:
            return detections
        for box in boxes:
            class_id = int(box.cls[0].item())
            raw_name = str(names.get(class_id, class_id))
            species = self._species_for_box(class_id, raw_name)
            english_name = species["key"]
            coords = box.xyxy[0].tolist()
            detections.append(
                {
                    "class_id": class_id,
                    "species_key": species["key"],
                    "english_name": english_name,
                    "species_name": species["zh_name"],
                    "scientific_name": species["scientific_name"],
                    "family": species["family"],
                    "protection_level": species["protection_level"],
                    "confidence": round(float(box.conf[0].item()), 4),
                    "bbox": {
                        "x1": round(float(coords[0]), 2),
                        "y1": round(float(coords[1]), 2),
                        "x2": round(float(coords[2]), 2),
                        "y2": round(float(coords[3]), 2),
                    },
                }
            )
        return detections

    def _draw_detections(self, frame, detections: list[dict[str, Any]]):
        try:
            import cv2
            from PIL import Image, ImageDraw, ImageFont
            import numpy as np
        except Exception as exc:
            raise DetectorUnavailable(
                "缺少绘图依赖，请确认 opencv-python、Pillow、numpy 已安装"
            ) from exc
        annotated = frame.copy()
        for item in detections:
            bbox = item["bbox"]
            x1, y1, x2, y2 = [int(round(bbox[key])) for key in ("x1", "y1", "x2", "y2")]
            cv2.rectangle(annotated, (x1, y1), (x2, y2), (30, 90, 255), 3)
        image = Image.fromarray(cv2.cvtColor(annotated, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(image)
        font = self._load_label_font()
        for item in detections:
            bbox = item["bbox"]
            x1, y1 = (int(round(bbox["x1"])), int(round(bbox["y1"])))
            english_name = item.get("english_name") or item.get("species_key", "")
            zh_name = item.get("species_name", "")
            label = f"{english_name}/{zh_name} {item['confidence']:.2f}"
            text_box = draw.textbbox((0, 0), label, font=font)
            text_w = text_box[2] - text_box[0]
            text_h = text_box[3] - text_box[1]
            label_x = max(x1, 0)
            label_y = max(y1 - text_h - 8, 0)
            draw.rectangle(
                [label_x, label_y, label_x + text_w + 10, label_y + text_h + 8],
                fill=(30, 90, 255),
            )
            draw.text(
                (label_x + 5, label_y + 3), label, font=font, fill=(255, 255, 255)
            )
        return cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)

    def _load_label_font(self):
        from PIL import ImageFont

        candidates = [
            "C:/Windows/Fonts/msyh.ttc",
            "C:/Windows/Fonts/simhei.ttf",
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc",
        ]
        for path in candidates:
            if Path(path).exists():
                return ImageFont.truetype(path, 24)
        return ImageFont.load_default()


def convert_box_to_yolo(x1, y1, box_w, box_h, img_w, img_h):
    """
    原始左上角x1,y1 + 宽高像素 → YOLO归一化 cx cy bw bh
    """
    cx = (x1 + box_w / 2.0) / img_w
    cy = (y1 + box_h / 2.0) / img_h
    bw = box_w / img_w
    bh = box_h / img_h
    return (round(cx, 6), round(cy, 6), round(bw, 6), round(bh, 6))
