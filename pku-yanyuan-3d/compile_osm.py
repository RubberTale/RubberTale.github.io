#!/usr/bin/env python3
"""Compile real OpenStreetMap vector data (pku.osm) into compact JS geometry data (src/01b_osm_data.js)."""
import json, math, pathlib, sys, xml.etree.ElementTree as ET

OSM_PATH = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (pathlib.Path(__file__).resolve().parent / 'pku.osm')
OUT_PATH = pathlib.Path(__file__).resolve().parent / 'src' / '01b_osm_data.js'

LAT0, LON0 = 39.99335, 116.30360
def xy(lat, lon):
    return (round((lon - LON0) * 85390.0, 1), round(-(lat - LAT0) * 111320.0, 1))

def pt_in_poly(px, pz, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, zi = poly[i]
        xj, zj = poly[j]
        if ((zi > pz) != (zj > pz)) and (px < (xj - xi) * (pz - zi) / ((zj - zi) or 1e-9) + xi):
            inside = not inside
        j = i
    return inside

def rdp(pts, eps):
    if len(pts) <= 3:
        return pts
    ax, az = pts[0]
    bx, bz = pts[-1]
    dx, dz = bx - ax, bz - az
    l2 = dx * dx + dz * dz
    max_d = -1.0
    idx = 0
    for i in range(1, len(pts) - 1):
        px, pz = pts[i]
        if l2 < 1e-9:
            d = math.hypot(px - ax, pz - az)
        else:
            t = max(0.0, min(1.0, ((px - ax) * dx + (pz - az) * dz) / l2))
            d = math.hypot(px - (ax + t * dx), pz - (az + t * dz))
        if d > max_d:
            max_d = d
            idx = i
    if max_d > eps:
        left = rdp(pts[:idx + 1], eps)
        right = rdp(pts[idx:], eps)
        return left[:-1] + right
    return [pts[0], pts[-1]]

def simplify_ring(pts, eps=0.8):
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]
    if len(pts) <= 4:
        return pts
    # Closed-ring RDP: split at farthest point from pts[0]
    p0 = pts[0]
    far = max(range(1, len(pts)), key=lambda i: (pts[i][0] - p0[0]) ** 2 + (pts[i][1] - p0[1]) ** 2)
    a = rdp(pts[:far + 1], eps)
    b = rdp(pts[far:] + [pts[0]], eps)
    res = a[:-1] + b[:-1]
    return res if len(res) >= 3 else pts

def poly_area(pts):
    s = 0.0
    n = len(pts)
    for i in range(n):
        x0, z0 = pts[i]
        x1, z1 = pts[(i + 1) % n]
        s += x0 * z1 - x1 * z0
    return 0.5 * s

def ensure_ccw(pts):
    # In (x east, z south), positive signed area is clockwise in screen coords, CCW in math; standardize positive
    return list(reversed(pts)) if poly_area(pts) < 0 else pts

def stitch_ways(way_list):
    """Stitch multiple open OSM way node-id lists into closed coordinate rings."""
    segs = [list(w) for w in way_list if len(w) >= 2]
    rings = []
    while segs:
        cur = segs.pop(0)
        changed = True
        while changed and cur[0] != cur[-1]:
            changed = False
            for i, s in enumerate(segs):
                if s[0] == cur[-1]:
                    cur.extend(s[1:]); segs.pop(i); changed = True; break
                elif s[-1] == cur[-1]:
                    cur.extend(list(reversed(s[:-1]))); segs.pop(i); changed = True; break
                elif s[-1] == cur[0]:
                    cur = s[:-1] + cur; segs.pop(i); changed = True; break
                elif s[0] == cur[0]:
                    cur = list(reversed(s[1:])) + cur; segs.pop(i); changed = True; break
        if len(cur) >= 3:
            rings.append(cur)
    return rings

def classify_building(name, tags, cx, cz, area):
    # S-class bespoke hero landmarks handled manually in 06b_landmarks / 07_build_modern
    hero_skip = [
        '北大西门', '北京大学西门', '博雅塔', '办公楼（贝公楼）', '办公楼',
        '北京大学图书馆', '百周年纪念讲堂', '邱德拔体育馆', '慈济寺山门', '石舫',
    ]
    if any(name == h for h in hero_skip):
        return None
    # 按空间距离精准剔除与 S 级手工精雕地标重叠的无名/子部件建筑（如办公楼礼堂、西门门房等）
    hero_zones = [
        (-428, 6, 18),    # 西校门
        (-273, 1, 30),    # 办公楼（贝公楼）及其礼堂本体
        (186, 79, 14),    # 博雅塔
        (82, 526, 38),    # 百周年纪念讲堂
        (457, 669, 54),   # 邱德拔体育馆及其西南侧游泳馆下沉入口辅楼
        (59, 65, 10),     # 慈济寺山门（花神庙）
    ]
    for hx, hz, hr in hero_zones:
        if math.hypot(cx - hx, cz - hz) < hr:
            return None
    # 清空花神庙与斯诺墓后方南岸松林坡地内的零碎小辅楼（伟利/章桂/亨利及无名重叠块），还原真实“仅存一处小门脸、后方唯余松柏林与斯诺墓”的清幽原貌
    if 42 <= cx <= 145 and 95 <= cz <= 140:
        return None

    # Parse real OSM levels if available
    lv_raw = tags.get('building:levels') or tags.get('levels')
    floors = 0
    if lv_raw:
        try:
            floors = max(1, min(12, int(round(float(lv_raw.split(';')[0])))))
        except Exception:
            floors = 0

    btype = tags.get('building', '')

    # Determine style: 'cn' (古典飞檐灰/绿瓦), 'yn' (燕南园青砖洋楼), 'red' (红砖坡顶), 'lib' (图书馆大屋顶+玻璃), 'mod' (现代石材玻璃)
    style = 'mod'
    roof = 'greyRoof'
    wall = 'cream'

    # 燕南园片区 (50~66号楼及园内历史名人故居：民国青灰砖墙体，中式院落一层、西式洋楼二层)
    if (-165 <= cx <= 25 and 465 <= cz <= 628 and area < 950 and '科研' not in name and '核磁' not in name):
        style = 'yn'
        wall = '#757978'
        if any(k in name for k in ['55', '56', '57', '58', '63']):
            floors = 1
        else:
            floors = 2
    # 北京大学图书馆
    elif '图书馆' in name and '古籍' not in name:
        style = 'lib'
        floors = floors or 5
        wall = 'cream'
    # 古典燕京风格建筑（环未名湖、静园六院、德才均备斋、临湖轩、南北阁、民主/外文/俄文/一教/古籍馆/人文学苑/一体/北区三园）
    elif (
        any(k in name for k in [
            '静园', '临湖轩', '德斋', '才斋', '均斋', '备斋', '全斋', '健斋', '体斋',
            '北阁', '南阁', '民主楼', '外文楼', '俄文楼', '第一体育馆', '第二体育馆', '第一教学楼',
            '古籍图书馆', '人文学苑', '赛克勒', '朗润', '镜春', '鸣鹤', '亭', '轩', '故居', '致福', '哲学楼', '亨利', '伟利', '方楼', '红楼',
        ])
        or (-260 <= cx <= 185 and -380 <= cz <= 220 and area < 1600 and not any(m in name for m in ['光华', '法学', '政府', '经济', '理科', '物理', '化学', '生命', '遥感', '生物']))
        or (-220 <= cx <= -50 and 215 <= cz <= 395 and area < 1200)  # 静园六院及周边院落
    ):
        style = 'cn'
        if '第一教学楼' in name or '哲学楼' in name:
            wall = 'redBrick'
        else:
            wall = '#98978e'
        # 未名湖南岸松林掩映区的低矮平房院落（临湖轩及花神庙南坡下的伟利楼/章桂堂/亨利楼）保持真实低矮一层平房尺度，绝不喧宾夺主
        if any(k in name for k in ['临湖轩', '伟利', '章桂', '亨利']):
            floors = 1
        elif not floors:
            if '第一体育馆' in name or '第二体育馆' in name or '第一教学楼' in name or '古籍' in name or '北阁' in name or '南阁' in name or '民主' in name or '外文' in name or '俄文' in name:
                floors = 2
            elif area > 500:
                floors = 2
            else:
                floors = 1
    # 经典红砖教学楼 / 老宿舍 / 老食堂
    elif any(k in name for k in ['文史楼', '学一', '学五', '松林', '艺园', '老化学', '老生物', '地学楼', '28楼', '30楼', '34', '35楼', '38', '43楼', '46楼']):
        style = 'red'
        wall = 'redBrick'
        if not floors:
            floors = 2 if ('食堂' in name or '餐厅' in name or '包子' in name) else (4 if '楼' in name and cz < 450 else 5)
    # 宿舍公寓楼群
    elif btype in ('apartments', 'dormitory', 'residential') or any(k in name for k in ['勺园', '29楼', '31楼', '32楼', '36', '40', '44楼', '45', '47', '48', '19楼', '20楼', '21楼', '22楼', '23楼', '24楼']):
        style = 'mod'
        wall = '#d4cab6'
        floors = floors or 5
    else:
        style = 'mod'
        wall = '#dad4c6'
        if not floors:
            if any(k in name for k in ['理科一号', '理科二号', '理科三号', '微纳']):
                floors = 7
            elif any(k in name for k in ['光华', '理科五号', '法学院', '政府管理', '经济学院', '第二教学楼', '理科教学楼']):
                floors = 5
            elif any(k in name for k in ['第三教学楼', '第四教学楼', '英杰', '新太阳', '电化', '教育学院', '蒙民伟', '方李邦琴']):
                floors = 4
            elif any(k in name for k in ['食堂', '餐厅', '体育中心']):
                floors = 3
            else:
                floors = 4 if area > 900 else (3 if area > 350 else 2)

    return {'style': style, 'floors': floors, 'wall': wall, 'roof': roof}

def main():
    root = ET.parse(OSM_PATH).getroot()
    nodes = {n.attrib['id']: (float(n.attrib['lat']), float(n.attrib['lon'])) for n in root.findall('node')}
    way_nids = {}
    way_tags = {}
    for w in root.findall('way'):
        nids = [nd.attrib['ref'] for nd in w.findall('nd') if nd.attrib['ref'] in nodes]
        way_nids[w.attrib['id']] = nids
        way_tags[w.attrib['id']] = {t.attrib['k']: t.attrib['v'] for t in w.findall('tag')}

    # 1. Campus boundary (way 1330709889 = 北京大学 main campus)
    campus_raw = [xy(*nodes[nid]) for nid in way_nids['1330709889']]
    campus_poly = simplify_ring(campus_raw, 1.5)
    # Slightly expanded boundary test (20m buffer via center check or nearby check)
    def in_campus(x, z):
        if pt_in_poly(x, z, campus_poly):
            return True
        for dx, dz in [(16,0),(-16,0),(0,16),(0,-16)]:
            if pt_in_poly(x + dx, z + dz, campus_poly):
                return True
        return False

    # 2. Waters (relations + ways)
    waters = []
    water_way_used = set()
    for r in root.findall('relation'):
        tags = {t.attrib['k']: t.attrib['v'] for t in r.findall('tag')}
        if tags.get('natural') != 'water' and tags.get('name') != '未名湖':
            continue
        outers, inners = [], []
        for m in r.findall('member'):
            if m.attrib['type'] == 'way' and m.attrib['ref'] in way_nids:
                water_way_used.add(m.attrib['ref'])
                if m.attrib['role'] == 'inner':
                    inners.append(way_nids[m.attrib['ref']])
                else:
                    outers.append(way_nids[m.attrib['ref']])
        for ring in stitch_ways(outers):
            pts = simplify_ring([xy(*nodes[nid]) for nid in ring], 1.2)
            cx = sum(p[0] for p in pts)/len(pts); cz = sum(p[1] for p in pts)/len(pts)
            if in_campus(cx, cz) and abs(poly_area(pts)) > 40:
                holes = []
                for ir in stitch_ways(inners):
                    hpts = simplify_ring([xy(*nodes[nid]) for nid in ir], 1.0)
                    if abs(poly_area(hpts)) > 15:
                        holes.append(ensure_ccw(hpts))
                waters.append({'name': tags.get('name', ''), 'o': ensure_ccw(pts), 'h': holes})

    for wid, tags in way_tags.items():
        if wid in water_way_used:
            continue
        if tags.get('natural') == 'water' and len(way_nids[wid]) >= 4:
            pts = simplify_ring([xy(*nodes[nid]) for nid in way_nids[wid]], 1.2)
            if len(pts) < 3: continue
            cx = sum(p[0] for p in pts)/len(pts); cz = sum(p[1] for p in pts)/len(pts)
            if in_campus(cx, cz) and abs(poly_area(pts)) > 60:
                waters.append({'name': tags.get('name', ''), 'o': ensure_ccw(pts), 'h': []})

    # 3. Roads & campus walkways
    roads = []
    for wid, tags in way_tags.items():
        hw = tags.get('highway')
        if not hw or hw in ('steps', 'crossing', 'elevator', 'corridor', 'bus_stop'):
            continue
        pts = [xy(*nodes[nid]) for nid in way_nids[wid]]
        if len(pts) < 2: continue
        # Keep segments that have at least half points inside campus
        inside_cnt = sum(1 for p in pts if pt_in_poly(p[0], p[1], campus_poly))
        if inside_cnt < max(1, len(pts) * 0.5):
            continue
        spts = rdp(pts, 1.4)
        if len(spts) < 2: continue
        if hw in ('tertiary', 'unclassified', 'residential'):
            w = 7.2
        elif hw in ('service', 'living_street'):
            w = 5.6
        else:
            w = 3.4
        roads.append({'w': w, 'p': spts})

    # 4. Sports pitches, tracks & Jingyuan lawn
    pitches = []
    for wid, tags in way_tags.items():
        leis = tags.get('leisure', '')
        name = tags.get('name', '')
        sport = tags.get('sport', '')
        if leis not in ('pitch', 'track') and name != '静园':
            continue
        pts = simplify_ring([xy(*nodes[nid]) for nid in way_nids[wid]], 1.0)
        if len(pts) < 3: continue
        cx = sum(p[0] for p in pts)/len(pts); cz = sum(p[1] for p in pts)/len(pts)
        if not pt_in_poly(cx, cz, campus_poly):
            continue
        area = abs(poly_area(pts))
        if area < 120:
            continue
        kind = 'lawn' if name == '静园' else ('track' if (leis == 'track' or '操场' in name or '体育场' in name) else (sport or 'pitch'))
        pitches.append({'name': name, 'k': kind, 'p': ensure_ccw(pts)})

    # 5. Buildings (ways + multipolygon relations)
    buildings = []
    rel_member_ways = set()
    for r in root.findall('relation'):
        tags = {t.attrib['k']: t.attrib['v'] for t in r.findall('tag')}
        if 'building' not in tags:
            continue
        outers, inners = [], []
        for m in r.findall('member'):
            if m.attrib['type'] == 'way' and m.attrib['ref'] in way_nids:
                rel_member_ways.add(m.attrib['ref'])
                if m.attrib['role'] == 'inner':
                    inners.append(way_nids[m.attrib['ref']])
                else:
                    outers.append(way_nids[m.attrib['ref']])
        name = tags.get('name', '')
        for ring in stitch_ways(outers):
            pts = simplify_ring([xy(*nodes[nid]) for nid in ring], 0.6)
            if len(pts) < 3: continue
            cx = sum(p[0] for p in pts)/len(pts); cz = sum(p[1] for p in pts)/len(pts)
            area = abs(poly_area(pts))
            if not pt_in_poly(cx, cz, campus_poly) or area < 28:
                continue
            cls = classify_building(name, tags, cx, cz, area)
            if not cls:
                continue
            holes = []
            for ir in stitch_ways(inners):
                hpts = simplify_ring([xy(*nodes[nid]) for nid in ir], 0.6)
                if len(hpts) >= 3 and abs(poly_area(hpts)) > 16:
                    holes.append(ensure_ccw(hpts))
            buildings.append({
                'n': name, 's': cls['style'], 'f': cls['floors'], 'w': cls['wall'],
                'o': ensure_ccw(pts), 'h': holes,
            })

    for wid, tags in way_tags.items():
        if wid in rel_member_ways or 'building' not in tags:
            continue
        if len(way_nids[wid]) < 4:
            continue
        pts = simplify_ring([xy(*nodes[nid]) for nid in way_nids[wid]], 0.6)
        if len(pts) < 3: continue
        cx = sum(p[0] for p in pts)/len(pts); cz = sum(p[1] for p in pts)/len(pts)
        area = abs(poly_area(pts))
        if not pt_in_poly(cx, cz, campus_poly) or area < 28:
            continue
        name = tags.get('name', '')
        cls = classify_building(name, tags, cx, cz, area)
        if not cls:
            continue
        buildings.append({
            'n': name, 's': cls['style'], 'f': cls['floors'], 'w': cls['wall'],
            'o': ensure_ccw(pts), 'h': [],
        })

    # Write compact JS file
    js = (
        '// ===== 01b_osm_data.js =====\n'
        '// Auto-compiled from real OpenStreetMap survey data (北京大学燕园主校区)\n'
        f'const OSM_CAMPUS = {json.dumps(campus_poly, separators=(",", ":"))};\n'
        f'const OSM_WATERS = {json.dumps(waters, ensure_ascii=False, separators=(",", ":"))};\n'
        f'const OSM_ROADS = {json.dumps(roads, separators=(",", ":"))};\n'
        f'const OSM_PITCHES = {json.dumps(pitches, ensure_ascii=False, separators=(",", ":"))};\n'
        f'const OSM_BUILDINGS = {json.dumps(buildings, ensure_ascii=False, separators=(",", ":"))};\n'
    )
    OUT_PATH.write_text(js, encoding='utf-8')
    print(f'Compiled {OUT_PATH.name}: {OUT_PATH.stat().st_size/1024:.1f} KB')
    print(f'  campus pts: {len(campus_poly)}')
    print(f'  waters:     {len(waters)} ({[w["name"] for w in waters if w["name"]]})')
    print(f'  roads:      {len(roads)}')
    print(f'  pitches:    {len(pitches)} ({[p["name"] or p["k"] for p in pitches[:12]]})')
    print(f'  buildings:  {len(buildings)}')

if __name__ == '__main__':
    main()
