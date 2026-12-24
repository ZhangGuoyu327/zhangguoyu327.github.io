import unittest
from core import SimpleKalmanFilter, TrackLabels


class TestTracking(unittest.TestCase):
    def test_motion(self):
        k = SimpleKalmanFilter()
        self.assertIsNone(k.predict_only())
        k.update([1, 2, 11, 22])
        k.update([2, 3, 12, 23])
        a, b, c, d = k.predict_only()
        self.assertEqual((c - a, d - b), (10, 20))

    def test_boundary(self):
        t = TrackLabels()
        self.assertEqual(t.assign(4, [0, 0, 20, 60], 0, (480, 640)), 4)
        self.assertNotEqual(t.assign(4, [0, 0, 60, 160], 4, (480, 640)), 4)

    def test_center(self):
        t = TrackLabels()
        t.assign(1, [120, 0, 150, 50], 0, (480, 640))
        self.assertEqual(t.assign(1, [110, 0, 230, 240], 4, (480, 640)), 1)

    def test_duplicates(self):
        self.assertEqual(
            8,
            TrackLabels()._deduplicate_by_track_id(
                [dict(track_id=1, area=4), dict(track_id=1, area=8)]
            )[0]["area"],
        )
