#!/usr/bin/env python3
"""Zero-dependency single-file HTML packager for PKU Changping 200 Campus 3D."""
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
    '06c_osm_buildings.js',
    '07_landmarks_200.js',
    '08_flora.js',
    '09_main.js',
    '10_map.js',
]

def build():
    tpl = (ROOT / 'src' / 'template.html').read_text(encoding='utf-8')
    three = (ROOT / 'vendor' / 'three.r160.min.js').read_text(encoding='utf-8')
    app_js = '\n\n'.join((ROOT / 'src' / name).read_text(encoding='utf-8') for name in MODULES)
    html = tpl.replace('/*__THREE_JS__*/', three, 1).replace('/*__APP_JS__*/', app_js, 1)

    out_cn = ROOT / '北京大学-昌平200号.html'
    out_idx = ROOT / 'index.html'
    out_blog = ROOT.parent / 'source' / 'pku-changping-200-3d' / 'index.html'
    out_blog.parent.mkdir(parents=True, exist_ok=True)
    out_cn.write_text(html, encoding='utf-8')
    out_idx.write_text(html, encoding='utf-8')
    out_blog.write_text(html, encoding='utf-8')
    print(f'Built {out_cn.name} ({out_cn.stat().st_size / 1024:.1f} KB), {out_idx.name}, and source/pku-changping-200-3d/index.html')

if __name__ == '__main__':
    build()
