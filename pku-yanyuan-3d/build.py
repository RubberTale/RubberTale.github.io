#!/usr/bin/env python3
"""Zero-dependency single-file HTML packager for PKU Yanyuan 3D Campus."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
MODULES = [
    '00_util.js',
    '01_world.js',
    '01b_osm_data.js',
    '02_geo.js',
    '03_sky.js',
    '04_water.js',
    '05_terrain.js',
    '06_build_cn.js',
    '06b_landmarks.js',
    '06c_osm_buildings.js',
    '07_build_modern.js',
    '07b_campus_zones.js',
    '07c_era90s.js',
    '08_flora.js',
    '08b_interiors.js',
    '09c_tour_guide.js',
    '09_main.js',
    '10_map.js',
]

def build():
    tpl = (ROOT / 'src' / 'template.html').read_text(encoding='utf-8')
    three = (ROOT / 'vendor' / 'three.r160.min.js').read_text(encoding='utf-8')
    parts = []
    for name in MODULES:
        p = ROOT / 'src' / name
        parts.append(p.read_text(encoding='utf-8'))
    app_js = '\n\n'.join(parts)

    html = tpl.replace('/*__THREE_JS__*/', three, 1).replace('/*__APP_JS__*/', app_js, 1)
    out_cn = ROOT / '北京大学-燕园盛景.html'
    out_idx = ROOT / 'index.html'
    out_blog = ROOT.parent / 'source' / 'pku-yanyuan-3d' / 'index.html'
    out_blog.parent.mkdir(parents=True, exist_ok=True)
    out_cn.write_text(html, encoding='utf-8')
    out_idx.write_text(html, encoding='utf-8')
    out_blog.write_text(html, encoding='utf-8')
    print(f'Built {out_cn.name} ({out_cn.stat().st_size / 1024:.1f} KB), {out_idx.name}, and source/pku-yanyuan-3d/index.html')

if __name__ == '__main__':
    build()
