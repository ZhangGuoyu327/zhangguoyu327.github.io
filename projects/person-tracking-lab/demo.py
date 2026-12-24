from core import SimpleKalmanFilter, TrackLabels

tracker = TrackLabels()
motion = SimpleKalmanFilter()
last = None
for frame, box in enumerate(
    [[0, 10, 60, 120], [0, 12, 61, 120], [1, 10, 62, 120], [0, 5, 175, 250], None]
):
    if box is None:
        print(frame, "missing, next prediction:", motion.predict_only())
        continue
    label = tracker.assign(1, box, frame, (480, 640))
    if label != last:
        motion = SimpleKalmanFilter()
    last = label
    print(frame, "display id:", label, "next prediction:", motion.update(box))
