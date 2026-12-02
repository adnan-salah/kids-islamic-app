"""Builds the two pictures wrapped around the Globe Explorer globe:
     img/globe/earth-real.jpg  NASA Blue Marble satellite picture with country borders
     img/globe/earth-map.jpg   a bright children's map: coloured countries with mountain shading

Run:  python3 tools/build-globe.py <npm-folder> data/world.js img/globe
where <npm-folder> has these unpacked npm packages:
     three-globe   (only for its copies of NASA's public-domain pictures: example/img/earth-blue-marble.jpg,
                    example/img/earth-topology.png)
     world-atlas@2 (Natural Earth 1:50m borders, public domain)
     i18n-iso-countries@7 (numeric to two-letter country codes, MIT)
Pictures: NASA Visible Earth "Blue Marble" (public domain). Needs Pillow and numpy.
"""
import json, re, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

npm, world_js, out = sys.argv[1:4]
W, H = 4096, 2048
S = 2  # draw lines at double size, then shrink, for smooth edges

topo = json.load(open(f'{npm}/wa/countries-50m.json'))
codes = {n: a2 for a2, a3, n, *_ in json.load(open(f'{npm}/iso/codes.json'))}
cont = dict(re.findall(r'"id":"(\w\w)","name":"[^"]*","cont":"(\w\w)"', open(world_js).read()))

sx, sy = topo['transform']['scale']
tx, ty = topo['transform']['translate']
arcs = []
for arc in topo['arcs']:
    x = y = 0
    pts = []
    for dx, dy in arc:
        x += dx; y += dy
        pts.append((x * sx + tx, y * sy + ty))
    arcs.append(pts)

def arc_pts(i):
    return arcs[i] if i >= 0 else arcs[~i][::-1]

def xy(lon, lat, k=1):
    return ((lon + 180) / 360 * W * k, (90 - lat) / 180 * H * k)

# How many countries use each arc: 2 = a border between countries, 1 = a coast.
uses = {}
countries = []
for g in topo['objects']['countries']['geometries']:
    polys = g.get('arcs', [])
    if g['type'] == 'Polygon':
        polys = [polys]
    rings = []
    for poly in polys:
        for ring in poly:
            pts = []
            for a in ring:
                uses[a if a >= 0 else ~a] = uses.get(a if a >= 0 else ~a, 0) + 1
                pts += arc_pts(a)
            rings.append(pts)
    a2 = codes.get(str(g.get('id', '')).zfill(3))
    countries.append((a2, rings))

def unwrap(ring):
    """Longitudes made continuous, so a shape across the date line is not drawn right round the world."""
    out, shift = [], 0
    for i, (lon, lat) in enumerate(ring):
        if i and abs(lon + shift - out[-1][0]) > 180:
            shift += 360 if out[-1][0] > lon + shift else -360
        out.append((lon + shift, lat))
    return out

def wrapped(ring):
    """The ring as picture points, copied left and right of the map so the date line cuts it cleanly."""
    u = unwrap(ring)
    if len(u) < 3:
        return []
    if abs(u[-1][0] - u[0][0]) > 300:  # goes right round a pole (Antarctica): close it along the bottom
        pole = -90 if min(p[1] for p in u) < 0 else 90
        u = u + [(u[-1][0], pole), (u[0][0], pole)]
    return [[xy(lon + k, lat, S) for lon, lat in u] for k in (-360, 0, 360)]

# ---------- Land mask and colours for the map look ----------
PAL = {  # soft continent colours, three shades each so neighbours differ
    'AF': ['#f7c948', '#f2b134', '#f9d775'], 'AS': ['#f59e7b', '#f28a63', '#f8b79b'],
    'EU': ['#8fd16e', '#a6dc8a', '#7cc45a'], 'NA': ['#f49ac1', '#f7b3d1', '#ef85b2'],
    'OC': ['#c3a3f2', '#b28cec', '#d3bbf6'], 'SA': ['#6fd0c0', '#8adacd', '#56c2b0'],
}
fill = Image.new('RGB', (W * S, H * S), '#000000')
mask = Image.new('L', (W * S, H * S), 0)
df, dm = ImageDraw.Draw(fill), ImageDraw.Draw(mask)
for a2, rings in countries:
    shades = PAL.get(cont.get(a2), ['#e8e1d3'] * 3)
    colour = shades[sum(map(ord, a2 or 'XX')) % 3]
    if a2 == 'AQ' or a2 is None and rings and min(p[1] for r in rings for p in r) < -60:
        colour = '#f4f7fb'  # Antarctica: snow
    for ring in rings:
        for pts in wrapped(ring):
            df.polygon(pts, fill=colour)
            dm.polygon(pts, fill=255)
fill = fill.resize((W, H), Image.LANCZOS)
mask = mask.resize((W, H), Image.LANCZOS)

# ---------- Borders and coasts, drawn once each ----------
def lines(img, border, coast, bw, cw):
    d = ImageDraw.Draw(img)
    for i, pts in enumerate(arcs):
        colour, width = (border, bw) if uses.get(i, 0) >= 2 else (coast, cw)
        if not colour:
            continue
        # Break the line where it jumps across the date line, and skip the map's edge itself.
        seg = []
        for j, (lon, lat) in enumerate(pts):
            if j and (abs(lon - pts[j - 1][0]) > 180 or (abs(lon) > 179.9 and abs(pts[j - 1][0]) > 179.9) or lat < -89.9 and pts[j - 1][1] < -89.9):
                if len(seg) > 1: d.line(seg, fill=colour, width=width, joint='curve')
                seg = []
            seg.append(xy(lon, lat, S))
        if len(seg) > 1:
            d.line(seg, fill=colour, width=width, joint='curve')
    return img.resize((W, H), Image.LANCZOS)

# ---------- Satellite look ----------
sat = Image.open(f'{npm}/package/example/img/earth-blue-marble.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
a = np.asarray(sat).astype(np.float32) / 255
a = np.clip((a ** 0.85) * 1.12, 0, 1)  # a little brighter and livelier for children
lum = a.mean(axis=2, keepdims=True)
a = np.clip(lum + (a - lum) * 1.25, 0, 1)
real = Image.fromarray((a * 255).astype(np.uint8))
ov = lines(Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)), (255, 244, 214, 200), None, 3, 0)
real = Image.alpha_composite(real.convert('RGBA'), ov).convert('RGB')
os.makedirs(out, exist_ok=True)
real.save(f'{out}/earth-real.jpg', quality=84, optimize=True, progressive=True)

# ---------- Map look ----------
height = Image.open(f'{npm}/package/example/img/earth-topology.png').convert('L').resize((W, H), Image.BICUBIC)
h = np.asarray(height.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
gy, gx = np.gradient(h)
shade = np.clip(1 + (-gx * 0.9 + -gy * 0.9) * 9, 0.72, 1.22)[..., None]  # light from the top left
land = np.asarray(fill).astype(np.float32) / 255 * shade
sea_sat = a  # the satellite sea, brightened towards a friendly blue
sea = np.clip(sea_sat * 0.32 + np.array([0.27, 0.62, 0.93]) * 0.74, 0, 1)
m = (np.asarray(mask).astype(np.float32) / 255)[..., None]
mp = Image.fromarray((np.clip(land * m + sea * (1 - m), 0, 1) * 255).astype(np.uint8))
ov = lines(Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)), (90, 62, 40, 150), (40, 70, 110, 120), 3, 3)
mp = Image.alpha_composite(mp.convert('RGBA'), ov).convert('RGB')
mp.save(f'{out}/earth-map.jpg', quality=86, optimize=True, progressive=True)
print('made', f'{out}/earth-real.jpg', f'{out}/earth-map.jpg')
