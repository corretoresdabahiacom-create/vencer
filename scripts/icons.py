"""Gera todos os ícones (web, Android, splash) a partir de um único desenho. Uso: python3 scripts/icons.py"""
import glob
from PIL import Image
from playwright.sync_api import sync_playwright

MARK = ('<circle cx="256" cy="256" r="150" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="40"/>'
        '<path d="M256 106A150 150 0 1 1 126.1 181" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round"/>'
        '<circle cx="126.1" cy="181" r="34" fill="#FBBF24"/>'
        '<path d="M188 260l48 48 92-100" fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>')
BG = '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7C86FF"/><stop offset="1" stop-color="#4338CA"/></linearGradient></defs>'

def svg(shape, scale=1):
    back = {"round": '<rect width="512" height="512" rx="116" fill="url(#g)"/>', "square": '<rect width="512" height="512" fill="url(#g)"/>',
            "circle": '<circle cx="256" cy="256" r="256" fill="url(#g)"/>', "none": ""}[shape]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{BG}{back}'
            f'<g transform="translate(256 256) scale({scale}) translate(-256 -256)">{MARK}</g></svg>')

open("public/icons/icon.svg", "w").write(svg("round"))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = b.new_page()
    def png(path, shape, size, scale=1):
        pg.set_viewport_size({"width": size, "height": size})
        pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{size}px;height:{size}px}}</style>{svg(shape, scale)}')
        pg.screenshot(path=path, omit_background=True)
    for s in (192, 512): png(f"public/icons/icon-{s}.png", "round", s)
    png("public/icons/icon-maskable-512.png", "square", 512)
    png("public/icons/apple-touch-icon.png", "square", 180)
    res = "android/app/src/main/res"
    for d, k in {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}.items():
        png(f"{res}/mipmap-{d}/ic_launcher.png", "round", int(48 * k))
        png(f"{res}/mipmap-{d}/ic_launcher_round.png", "circle", int(48 * k))
        png(f"{res}/mipmap-{d}/ic_launcher_foreground.png", "none", int(108 * k), .8)
    png("/tmp/splash-icon.png", "round", 512)
    b.close()
icon = Image.open("/tmp/splash-icon.png").convert("RGBA")
for f in glob.glob(f"{res}/drawable*/splash.png"):
    w, h = Image.open(f).size
    s = int(min(w, h) * .3)
    c = Image.new("RGBA", (w, h), "#EEF0FF"); i = icon.resize((s, s), Image.LANCZOS)
    c.alpha_composite(i, ((w - s) // 2, (h - s) // 2)); c.convert("RGB").save(f)
