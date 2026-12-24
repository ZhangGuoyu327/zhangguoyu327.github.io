import unittest
from types import SimpleNamespace
from core import YoloDetector, convert_box_to_yolo
import numpy as np


class TestBirds(unittest.TestCase):
    def test_xywh(self):
        self.assertEqual(
            convert_box_to_yolo(25, 10, 50, 20, 100, 40), (0.5, 0.5, 0.5, 0.5)
        )

    def test_empty(self):
        self.assertEqual(
            YoloDetector()._extract_detections(SimpleNamespace(boxes=None)), []
        )

    def test_output(self):
        box = SimpleNamespace(
            cls=np.array([9999]),
            conf=np.array([0.87654]),
            xyxy=np.array([[10, 20, 30, 40]]),
        )
        det = YoloDetector()._extract_detections(
            SimpleNamespace(boxes=[box], names={9999: "Dunlin"})
        )[0]
        self.assertEqual(det["confidence"], 0.8765)
        self.assertEqual(det["bbox"]["x2"], 30)
        self.assertEqual(det["species_key"], "Dunlin")
