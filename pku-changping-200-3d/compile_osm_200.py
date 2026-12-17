#!/usr/bin/env python3
"""Compile real OpenStreetMap vector data (pku200.osm) into compact JS geometry data (src/01b_osm_data.js)."""
import json, math, pathlib, xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent
OSM_PATH = ROOT / 'pku200.osm'
OUT_PATH = ROOT / 'src' / '01b_osm_data.js'

# Origin = center of Peking University Changping Campus (200号, 西山口)
LAT0, LON0 = 40.24626, 116.18414
def xy(lat, lon):
    return (round((lon - LON0) * 85050.0, 1), round(-(lat - LAT0) * 111320.0, 1))

def pt_in_poly(px, pz, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, zi = poly[i]; xj, zj = poly[j]
        if ((zi > pz) != (zj > pz)) and (px < (xj - xi) * (pz - zi) / ((zj - zi) or 1e-9) + xi):
            inside = not inside
        j = i
    return inside

def poly_area(pts):
    return 0.5 * sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))

def ensure_pos(pts):
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]
    return list(reversed(pts)) if poly_area(pts) < 0 else pts

def rdp(pts, eps):
    if len(pts) <= 3:
        return pts
    ax, az = pts[0]; bx, bz = pts[-1]
    dx, dz = bx - ax, bz - az
    l2 = dx * dx + dz * dz
    max_d, idx = -1.0, 0
    for i in range(1, len(pts) - 1):
        px, pz = pts[i]
        if l2 < 1e-9:
            d = math.hypot(px - ax, pz - az)
        else:
            t = max(0.0, min(1.0, ((px - ax) * dx + (pz - az) * dz) / l2))
            d = math.hypot(px - (ax + t * dx), pz - (az + t * dz))
        if d > max_d:
            max_d, idx = d, i
    if max_d > eps:
        return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]

def polyline_to_ribbon(pts, half_w):
    """Turn a river centerline into a closed ribbon polygon."""
    left, right = [], []
    n = len(pts)
    for i in range(n):
        p = pts[i]
        p0 = pts[max(0, i - 1)]
        p1 = pts[min(n - 1, i + 1)]
        dx, dz = p1[0] - p0[0], p1[1] - p0[1]
        l = math.hypot(dx, dz) or 1.0
        nx, nz = -dz / l, dx / l
        left.append([round(p[0] + nx * half_w, 1), round(p[1] + nz * half_w, 1)])
        right.append([round(p[0] - nx * half_w, 1), round(p[1] - nz * half_w, 1)])
    return ensure_pos(left + list(reversed(right)))

def classify_200(name, cx, cz, area):
    # Style: 'red' (红砖坡顶: 老宿舍1-4号楼/食堂/公共浴室/热力/电站), 'lib' (图书馆), 'mod' (主楼/教学楼/科研/办公)
    if '学生宿舍' in name:
        return {'s': 'red', 'f': 4, 'w': '#9b5242'}
    if '食堂' in name:
        return {'s': 'red', 'f': 2, 'w': '#9b5242'}
    if any(k in name for k in ('公共浴室', '热力中心', '电站', '实验气体站')):
        return {'s': 'red', 'f': 1 if area < 700 else 2, 'w': '#8e4d3f'}
    if '图书馆' in name:
        return {'s': 'lib', 'f': 4, 'w': '#ddd5c5'}
    if '主楼A' in name or '主楼B' in name:
        return {'s': 'mod', 'f': 5, 'w': '#d8d2c6'}
    if '主楼C' in name:
        return {'s': 'mod', 'f': 4, 'w': '#d5cfc3'}
    if '公共教学区' in name:
        return {'s': 'mod', 'f': 4, 'w': '#dad3c4'}
    if any(k in name for k in ('多功能厅', '健身房')):
        return {'s': 'mod', 'f': 2, 'w': '#cfc9bc'}
    if '公寓' in name:
        return {'s': 'mod', 'f': 5, 'w': '#d4cab6'}
    if any(k in name for k in ('办公区', '科研用房')):
        return {'s': 'mod', 'f': 3 if area > 900 else 2, 'w': '#d2ccc0'}
    return {'s': 'mod', 'f': 2, 'w': '#d0cac0'}

def main():
    root = ET.parse(OSM_PATH).getroot()
    nodes = {n.attrib['id']: (float(n.attrib['lat']), float(n.attrib['lon'])) for n in root.findall('node')}
    ways = {}
    way_tags = {}
    for w in root.findall('way'):
        ways[w.attrib['id']] = [nd.attrib['ref'] for nd in w.findall('nd') if nd.attrib['ref'] in nodes]
        way_tags[w.attrib['id']] = {t.attrib['k']: t.attrib['v'] for t in w.findall('tag')}

    # 1. Campus boundary (way 629215820 = 北京大学昌平校区 / 200号)
    campus_poly = ensure_pos([xy(*nodes[nid]) for nid in ways['629215820']])

    def in_campus(x, z):
        if pt_in_poly(x, z, campus_poly):
            return True
        for dx, dz in [(14, 0), (-14, 0), (0, 14), (0, -14)]:
            if pt_in_poly(x + dx, z + dz, campus_poly):
                return True
        return False

    # 2. Waters: 幸福河 river segment near west border + 室外游泳池 (way 1120918861)
    waters = []
    if '838111499' in ways:
        rpts = [xy(*nodes[nid]) for nid in ways['838111499']]
        clip_r = [p for p in rpts if -620 <= p[0] <= 100 and -450 <= p[1] <= 450]
        if len(clip_r) >= 2:
            waters.append({'name': '幸福河', 'o': polyline_to_ribbon(clip_r, 8.5), 'h': []})
    if '1120918861' in ways:
        ppts = ensure_pos([xy(*nodes[nid]) for nid in ways['1120918861']])
        waters.append({'name': '游泳池', 'o': ppts, 'h': []})

    # 3. Roads (inside campus + surrounding 南涧路 / 万西路支线)
    roads = []
    for wid, tags in way_tags.items():
        hw = tags.get('highway')
        if not hw or hw in ('steps', 'crossing', 'bus_stop', 'motorway', 'motorway_link'):
            continue
        pts = [xy(*nodes[nid]) for nid in ways[wid]]
        pts = [p for p in pts if -560 <= p[0] <= 520 and -380 <= p[1] <= 400]
        if len(pts) < 2:
            continue
        spts = rdp(pts, 1.2)
        if len(spts) < 2:
            continue
        w = 8.5 if hw in ('secondary', 'tertiary') else (6.0 if hw in ('unclassified', 'residential', 'service') else 3.4)
        roads.append({'w': w, 'p': spts})

    # 4. Sports pitches, track, lawns, forests
    pitches = []
    for wid, tags in way_tags.items():
        leis = tags.get('leisure', '')
        sport = tags.get('sport', '')
        name = tags.get('name', '')
        if leis not in ('pitch', 'track', 'garden'):
            continue
        pts = ensure_pos([xy(*nodes[nid]) for nid in ways[wid]])
        if len(pts) < 3:
            continue
        cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
        if not in_campus(cx, cz):
            continue
        kind = 'track' if leis == 'track' else ('lawn' if leis == 'garden' else (sport or 'tennis'))
        pitches.append({'name': name, 'k': kind, 'p': pts})

    # 5. Buildings inside 200号 campus (skip South Gate guard shed 984904462 since bespoke South Gate builds it)
    buildings = []
    for wid, tags in way_tags.items():
        if 'building' not in tags:
            continue
        if wid == '984904462':
            continue
        pts = ensure_pos([xy(*nodes[nid]) for nid in ways[wid]])
        if len(pts) < 3:
            continue
        cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
        if not in_campus(cx, cz):
            continue
        area = abs(poly_area(pts))
        if area < 24:
            continue
        name = tags.get('name', '')
        cls = classify_200(name, cx, cz, area)
        buildings.append({
            'n': name, 's': cls['s'], 'f': cls['f'], 'w': cls['w'],
            'o': pts, 'h': [],
        })

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    js = (
        '// ===== 01b_osm_data.js =====\n'
        '// Auto-compiled from real OpenStreetMap survey data (北京大学昌平校区 · 200号)\n'
        f'const OSM_CAMPUS = {json.dumps(campus_poly, separators=(",", ":"))};\n'
        f'const OSM_WATERS = {json.dumps(waters, ensure_ascii=False, separators=(",", ":"))};\n'
        f'const OSM_ROADS = {json.dumps(roads, separators=(",", ":"))};\n'
        f'const OSM_PITCHES = {json.dumps(pitches, ensure_ascii=False, separators=(",", ":"))};\n'
        f'const OSM_BUILDINGS = {json.dumps(buildings, ensure_ascii=False, separators=(",", ":"))};\n'
    )
    OUT_PATH.write_text(js, encoding='utf-8')
    print(f'Compiled {OUT_PATH.name}: {OUT_PATH.stat().st_size/1024:.1f} KB')
    print(f'  campus pts: {len(campus_poly)}')
    print(f'  waters:     {len(waters)} ({[w["name"] for w in waters]})')
    print(f'  roads:      {len(roads)}')
    print(f'  pitches:    {len(pitches)}')
    print(f'  buildings:  {len(buildings)} ({[b["n"] for b in buildings if b["n"]]})')

if __name__ == '__main__':
    main()
