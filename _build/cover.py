#!/usr/bin/env python3
"""Render a blog cover from _build/covers/<name>.html to img/blog/<name>.webp + .jpg (1200x675).

Usage: python3 _build/cover.py <name> [--preview out.png]
The cover HTML links base.css (same folder). Tool logos: <img src="../../img/tools/clay.png">.
Saved files carry no metadata (no EXIF/XMP/C2PA): Pillow writes only pixels.
"""
import sys, os, asyncio, io
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


async def shot(src):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await p.chromium.launch(executable_path=exe) if exe else await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1200, 'height': 675}, device_scale_factor=1)
        await pg.goto('file://' + src)
        await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(400)
        png = await pg.screenshot(type='png')
        await b.close()
        return png


def main():
    name = sys.argv[1]
    src = os.path.join(HERE, 'covers', name + '.html')
    png = asyncio.run(shot(src))
    im = Image.open(io.BytesIO(png)).convert('RGB')
    assert im.size == (1200, 675), im.size
    clean = Image.new('RGB', im.size)
    clean.frombytes(im.tobytes())  # pixels only, nothing else carried over
    out = os.path.join(ROOT, 'img', 'blog', name)
    clean.save(out + '.webp', 'WEBP', quality=86, method=6)
    clean.save(out + '.jpg', 'JPEG', quality=86, optimize=True, progressive=True)
    if '--preview' in sys.argv:
        clean.save(sys.argv[sys.argv.index('--preview') + 1])
    for ext in ('.webp', '.jpg'):
        with open(out + ext, 'rb') as f:
            data = f.read()
        for bad in (b'c2pa', b'jumb', b'Exif', b'<x:xmpmeta', b'XMP '):
            assert bad not in data, f'{out}{ext} has metadata {bad}'
        print(out + ext, len(data) // 1024, 'KB, no metadata')


if __name__ == '__main__':
    main()
