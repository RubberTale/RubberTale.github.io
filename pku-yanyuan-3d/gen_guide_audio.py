#!/usr/bin/env python3
"""Batch-generate MP3 voiceovers for PKU Yanyuan 3D Tour Guide from src/09c_tour_guide.js."""
import asyncio
import pathlib
import re
import shutil
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent
GUIDE_JS = ROOT / 'src' / '09c_tour_guide.js'
OUT_DIR = ROOT / 'audio'
BLOG_OUT_DIR = ROOT.parent / 'source' / 'pku-yanyuan-3d' / 'audio'
VOICE = 'zh-CN-YunxiNeural'
RATE = '+4%'


def parse_stops():
    src = GUIDE_JS.read_text(encoding='utf-8')
    # Extract each { id: '...', ... text: '...', } entry in GUIDE_STOPS
    pattern = re.compile(r"id:\s*'([^']+)'[\s\S]*?text:\s*'([^']+)'")
    stops = pattern.findall(src)
    if not stops:
        raise RuntimeError('No GUIDE_STOPS entries parsed from src/09c_tour_guide.js')
    return stops


async def synth_one(stop_id: str, text: str):
    out_path = OUT_DIR / f'{stop_id}.mp3'
    comm = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE)
    await comm.save(str(out_path))
    if not out_path.exists() or out_path.stat().st_size < 10_000:
        raise RuntimeError(f'Generated MP3 too small or missing: {out_path}')
    blog_path = BLOG_OUT_DIR / f'{stop_id}.mp3'
    shutil.copy2(out_path, blog_path)
    print(f'OK {stop_id}.mp3 ({out_path.stat().st_size / 1024:.1f} KB)')


async def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    BLOG_OUT_DIR.mkdir(parents=True, exist_ok=True)
    stops = parse_stops()
    valid_names = {f'{sid}.mp3' for sid, _ in stops}
    for d in (OUT_DIR, BLOG_OUT_DIR):
        for old in d.glob('*.mp3'):
            if old.name not in valid_names:
                old.unlink()
                print(f'Removed stale {old}')
    print(f'Generating {len(stops)} tour guide MP3s with {VOICE} (rate={RATE}, concurrency=4)...')
    sem = asyncio.Semaphore(4)
    async def run_one(stop_id, text):
        async with sem:
            await synth_one(stop_id, text)
    await asyncio.gather(*(run_one(sid, txt) for sid, txt in stops))
    print(f'Done! Saved to {OUT_DIR} and {BLOG_OUT_DIR}')


if __name__ == '__main__':
    asyncio.run(main())
