"""Rebuild src/data/districts.json from the geoBoundaries BGD ADM2 GeoJSON.

    pip install shapely
    python scripts/districts.py geoBoundaries-BGD-ADM2.geojson

Every island in the source is kept. Creeks too narrow to draw are filled in, so the
delta reads as land and not as crumbs. Names and colours come from the current file.
"""
import json, math, sys
from pathlib import Path
import shapely
from shapely.geometry import shape, Polygon
from shapely.ops import unary_union

OUT = Path(__file__).parent.parent / 'src/data/districts.json'
CREEK = 1.5   # map units (about 0.7 km each): water narrower than twice this is filled
DETAIL = 0.8  # how far a simplified outline may stray
ALIAS = {'Barisal': 'Barishal', 'Bogra': 'Bogura', 'Comilla': 'Cumilla', 'Chittagong': 'Chattogram', 'Jessore': 'Jashore', 'Nawabganj': 'Chapai Nawabganj',
         'Maulvibazar': 'Moulvibazar', 'Khagrachhari': 'Khagrachari', 'Netrakona': 'Netrokona', 'Jhalokathi': 'Jhalokati', 'Sirajgonj': 'Sirajganj',
         'Brahamanbaria': 'Brahmanbaria', "Cox'S Bazar": "Cox's Bazar"}

old = {d['name']: d for d in json.loads(OUT.read_text())}
src = {}
for f in json.load(open(sys.argv[1]))['features']:
    n = f['properties']['shapeName']
    src[ALIAS.get(n, n)] = shape(f['geometry'])
assert set(src) == set(old), set(src) ^ set(old)

merc = lambda xy: [(x, -math.degrees(math.log(math.tan(math.pi / 4 + math.radians(y) / 2)))) for x, y in xy]
x0, y0, x1, y1 = unary_union([shapely.transform(g, lambda a: merc(a)) for g in src.values()]).bounds
k = min(708 / (x1 - x0), 988 / (y1 - y0))
ox, oy = 360 - k * (x0 + x1) / 2, 500 - k * (y0 + y1) / 2
names = sorted(src)
geo = [shapely.make_valid(shapely.transform(src[n], lambda a: [(x * k + ox, y * k + oy) for x, y in merc(a)])) for n in names]
polys = lambda g: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon'] if g.geom_type != 'Polygon' else [g]
geo = [unary_union(polys(g)) for g in shapely.coverage_simplify(geo, 0.12)]  # 46 MB of coastline, thinned with shared borders kept shared
land = unary_union(geo)
tree = shapely.STRtree(geo)

done = []
for i, g in enumerate(geo):
    rest = unary_union([done[j] if j < i else geo[j] for j in tree.query(g.buffer(4)) if j != i])
    done.append(g.buffer(CREEK, quad_segs=3).buffer(-CREEK, quad_segs=3).union(g).difference(rest))
# simplify each shared border once, then rebuild the pieces from the borders
lines = shapely.line_merge(shapely.union_all([g.boundary for g in done], grid_size=0.05))
lines = unary_union([l.simplify(DETAIL) for l in shapely.get_parts(lines)])
cells = [[] for _ in done]
tree = shapely.STRtree(done)
for c in shapely.get_parts(shapely.polygonize([lines])):
    near = [(done[j].intersection(c).area, j) for j in tree.query(c)]
    area, j = max(near, default=(0, 0))
    if area > c.area * 0.3:
        cells[j].append(c)
done = [unary_union(c) for c in cells]

out, islands = [], 0
for n, g in zip(names, done):
    parts = sorted((Polygon(p.exterior) for p in polys(g) if p.area > 0.25), key=lambda p: -p.area)
    islands += len(parts)
    d = ''.join('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in p.exterior.coords[:-1]) + 'Z' for p in parts)
    b = shapely.union_all(parts).bounds
    out.append({'name': n, 'bn': old[n]['bn'], 'color': old[n]['color'], 'box': [round(v, 1) for v in b], 'd': d})
OUT.write_text('[\n' + ',\n'.join('  ' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) for o in out) + '\n]\n')
new = unary_union(done)
print(f'{len(out)} districts, {islands} pieces, {OUT.stat().st_size // 1024} KB; land missing {land.difference(new.buffer(DETAIL)).area / land.area:.3%}, creeks filled {new.area / land.area - 1:+.2%}')
