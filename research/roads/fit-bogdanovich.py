# Fits Bogdanovich's plan (1876) to the ground: an affine map from its pixels
# to metres east and north of [33.625, 44.528], by least squares on six places
# found on both, and writes bog_affine.json. The places' pixels are on
# ../downloads/bogdanovich-1876.jpg (3140 × 2718); the harbour is the head of
# Balaclava harbour today.
#   python3 -I fit-bogdanovich.py
import json, os, numpy as np
here = os.path.dirname(os.path.abspath(__file__))
lon0, lat0, kx, ky = 33.625, 44.528, 79300, 111000
M = lambda lon, lat: ((lon - lon0) * kx, (lat - lat0) * ky)
places = {  # name: (px, py, lon, lat)
    'Chorgun': (2760, 1500, 33.6791, 44.5458), 'Kamara': (2370, 1990, 33.6533, 44.5174),
    'Kadikoi': (1385, 1865, 33.5947, 44.5169), 'Harbour head': (1410, 2070, 33.59736, 44.50236),
    'Redoubt No. 1': (1925, 1791, 33.6347, 44.5222), 'Traktir bridge': (1941, 1249, 33.6475, 44.5585)}
A = np.array([[px, py, 1] for px, py, _, _ in places.values()], float)
B = np.array([M(lo, la) for _, _, lo, la in places.values()], float)
X = np.linalg.lstsq(A, B, rcond=None)[0]
for name, p, b in zip(places, A @ X, B): print(f'{name:15s} off by {np.hypot(*(p - b)):4.0f} m')
json.dump(X.tolist(), open(os.path.join(here, 'bog_affine.json'), 'w'))
