"""Kraadid riigi koordinaatideks (kaugpildid.py, joelooked.py)."""
import math
import numpy as np


def lest(lon, lat):      # kraadid → EPSG:3301, ka massiividega
    a, e = 6378137.0, math.sqrt(2 / 298.257222101 - 1 / 298.257222101 ** 2); r = np.radians
    m = lambda t: np.cos(t) / np.sqrt(1 - (e * np.sin(t)) ** 2); T = lambda t: np.tan(np.pi / 4 - t / 2) / ((1 - e * np.sin(t)) / (1 + e * np.sin(t))) ** (e / 2)
    f1, f2, f0 = r(59 + 1 / 3), r(58), r(57.51755393055556); n = np.log(m(f1) / m(f2)) / np.log(T(f1) / T(f2)); F = m(f1) / (n * T(f1) ** n); p, p0 = a * F * T(r(lat)) ** n, a * F * T(f0) ** n; th = n * r(np.asarray(lon) - 24)
    return 500000 + p * np.sin(th), 6375000 + p0 - p * np.cos(th)
