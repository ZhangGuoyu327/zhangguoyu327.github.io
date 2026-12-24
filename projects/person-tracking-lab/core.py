import cv2
import numpy as np


class SimpleKalmanFilter:
    """简易卡尔曼滤波器（模拟ByteTrack的卡尔曼预测逻辑，兼容所有版本）"""

    def __init__(self):
        self.kf = cv2.KalmanFilter(4, 2)
        self.kf.transitionMatrix = np.array(
            [[1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1]], np.float32
        )
        self.kf.measurementMatrix = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], np.float32)
        self.kf.processNoiseCov = (
            np.array(
                [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], np.float32
            )
            * 0.03
        )
        self.kf.measurementNoiseCov = np.array([[1, 0], [0, 1]], np.float32) * 0.01
        self.initialized = False

    def update(self, box):
        """更新观测值（检测框），返回预测框"""
        x1, y1, x2, y2 = box
        cx = (x1 + x2) / 2
        cy = (y1 + y2) / 2
        w = x2 - x1
        h = y2 - y1
        self.last_size = w, h
        measurement = np.array([[cx], [cy]], np.float32)
        if not self.initialized:
            self.kf.statePre = np.array([[cx], [cy], [0], [0]], np.float32)
            self.kf.statePost = np.array([[cx], [cy], [0], [0]], np.float32)
            self.initialized = True
        self.kf.correct(measurement)
        prediction = self.kf.predict()
        pred_cx, pred_cy = (prediction[0][0], prediction[1][0])
        pred_box = [
            int(pred_cx - w / 2),
            int(pred_cy - h / 2),
            int(pred_cx + w / 2),
            int(pred_cy + h / 2),
        ]
        return pred_box

    def predict_only(self):
        if not self.initialized:
            return None
        cx, cy = self.kf.predict()[:2, 0]
        w, h = self.last_size
        x, y = round(float(cx) - w / 2), round(float(cy) - h / 2)
        return [x, y, x + w, y + h]


class TrackLabels:
    def __init__(self, timeout=30):
        self._track_timeout_frames = timeout
        self._source_track_state = {}
        self._source_track_to_display_id = {}
        self._next_display_track_id = 1
        self.track_id_to_color = {}
        self.track_history = {}
        self.history_track_pool = {}

    def assign(self, source, box, frame, shape):
        return self._resolve_boundary_display_track_id(source, box, frame, shape)

    def _allocate_display_track_id(self, preferred_id: int = None) -> int:
        used_ids = set(self.track_id_to_color.keys())
        used_ids.update(self.track_history.keys())
        used_ids.update(self.history_track_pool.keys())
        used_ids.update(self._source_track_to_display_id.values())
        if (
            preferred_id is not None
            and preferred_id > 0
            and (preferred_id not in used_ids)
        ):
            self._next_display_track_id = max(
                self._next_display_track_id, preferred_id + 1
            )
            return int(preferred_id)
        candidate = max(1, int(self._next_display_track_id))
        while candidate in used_ids:
            candidate += 1
        self._next_display_track_id = candidate + 1
        return candidate

    @staticmethod
    def _edge_sides(box, frame_shape):
        h, w = frame_shape[:2]
        x1, _, x2, _ = [float(v) for v in box]
        margin = max(18.0, float(w) * 0.025)
        sides = set()
        if x1 <= margin:
            sides.add("left")
        if x2 >= float(w) - margin:
            sides.add("right")
        return sides

    @staticmethod
    def _box_stats(box):
        x1, y1, x2, y2 = [float(v) for v in box]
        width = max(1.0, x2 - x1)
        height = max(1.0, y2 - y1)
        area = width * height
        center_x = (x1 + x2) / 2.0
        bottom_y = y2
        return (width, height, area, center_x, bottom_y)

    def _is_boundary_handoff(
        self, last_box, current_box, frame_count, last_frame, first_frame, frame_shape
    ) -> bool:
        age = frame_count - int(first_frame)
        gap = frame_count - int(last_frame)
        if age < 3 or gap < 0 or gap > max(12, self._track_timeout_frames):
            return False
        last_sides = self._edge_sides(last_box, frame_shape)
        current_sides = self._edge_sides(current_box, frame_shape)
        if not last_sides and (not current_sides):
            return False
        last_w, last_h, last_area, last_cx, _ = self._box_stats(last_box)
        cur_w, cur_h, cur_area, cur_cx, _ = self._box_stats(current_box)
        area_ratio = max(last_area, cur_area) / max(1.0, min(last_area, cur_area))
        height_ratio = max(last_h, cur_h) / max(1.0, min(last_h, cur_h))
        width_ratio = max(last_w, cur_w) / max(1.0, min(last_w, cur_w))
        frame_w = max(1.0, float(frame_shape[1]))
        center_shift = abs(cur_cx - last_cx) / frame_w
        same_edge = bool(last_sides & current_sides)
        strong_size_change = area_ratio >= 1.85 and (
            height_ratio >= 1.22 or width_ratio >= 1.35
        )
        shifted_size_change = area_ratio >= 1.45 and center_shift >= 0.08
        return same_edge and (strong_size_change or shifted_size_change)

    def _resolve_boundary_display_track_id(
        self, source_track_id: int, box, frame_count: int, frame_shape
    ) -> int:
        display_id = self._source_track_to_display_id.get(source_track_id)
        if display_id is None:
            display_id = self._allocate_display_track_id(preferred_id=source_track_id)
            self._source_track_to_display_id[source_track_id] = display_id
        state = self._source_track_state.get(source_track_id)
        if state and self._is_boundary_handoff(
            last_box=state["last_box"],
            current_box=box,
            frame_count=frame_count,
            last_frame=state["last_frame"],
            first_frame=state["first_frame"],
            frame_shape=frame_shape,
        ):
            display_id = self._allocate_display_track_id()
            self._source_track_to_display_id[source_track_id] = display_id
            self.history_track_pool.pop(state.get("display_id"), None)
        self._source_track_state[source_track_id] = {
            "last_box": box,
            "last_frame": frame_count,
            "first_frame": state["first_frame"] if state else frame_count,
            "display_id": display_id,
        }
        return int(display_id)

    def _deduplicate_by_track_id(self, detections):
        """Remove duplicate detections for the same track_id, keep the one with largest area."""
        if len(detections) == 0:
            return detections
        track_groups = {}
        for det in detections:
            tid = det["track_id"]
            if tid not in track_groups:
                track_groups[tid] = []
            track_groups[tid].append(det)
        result = []
        for tid, dets in track_groups.items():
            if len(dets) == 1:
                result.append(dets[0])
            else:
                largest = max(dets, key=lambda d: d["area"])
                result.append(largest)
        return result
