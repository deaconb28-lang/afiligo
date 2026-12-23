"""Derive native-ready assets from the shared design sources in ../assets and ../brand.

Needs: fonttools, brotli, Pillow, ffmpeg. Run from client/: python3 scripts/make-assets.py
"""
from pathlib import Path
import json, math, struct, subprocess, tempfile, wave
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

CLIENT = Path(__file__).resolve().parents[1]
ROOT = CLIENT.parent
OUT = CLIENT / "assets"

# React Native cannot select variable-font weights reliably, so cut each weight the design uses.
WEIGHTS = {"tight": [400, 480, 500, 550, 570, 600, 650, 670, 700, 730, 760, 780, 800, 850], "inter": [400, 480, 600, 700, 760, 850]}
for family, weights in WEIGHTS.items():
    for w in weights:
        font = instantiateVariableFont(TTFont(ROOT / f"assets/fonts/{family}.woff2"), {"wght": w})
        name = f"{family.title()}{w}"
        for rec in font["name"].names:
            if rec.nameID in (1, 4, 6, 16):
                rec.string = name
        font.flavor = None
        font.save(OUT / "fonts" / f"{name}.ttf")

(CLIENT / "src/ui/icons.json").write_text((ROOT / "assets/icons.json").read_text(encoding="utf8"), encoding="utf8")

# Ch-ching chime: same three partials and envelopes as the prototype's Web Audio version.
RATE = 44100
samples = [0.0] * int(RATE * .7)
for hz, at, peak in [(1175, 0, .08), (1760, .105, .08), (2349, .115, .022)]:
    for i in range(int(RATE * .5)):
        t = i / RATE
        if t < .01: gain = .0001 * (peak / .0001) ** (t / .01)
        elif t < .45: gain = peak * (.0001 / peak) ** ((t - .01) / .44)
        else: gain = .0001
        samples[int(at * RATE) + i] += gain * math.sin(2 * math.pi * hz * t)
with wave.open(str(OUT / "sounds/chime.wav"), "wb") as w:
    w.setparams((1, 2, RATE, 0, "NONE", ""))
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v * 4)) * 32767)) for v in samples))

# Downloadable campaign samples: the 12 second storyboard the prototype records from a canvas.
LINES = ['Learn together', 'Try a lesson', 'Meet Rocco', 'Save for a goal', 'Play together', 'Lesson complete']
face = ImageFont.truetype(str(OUT / "fonts/Tight850.ttf"), 34)
for n in range(5):
    photo = Image.open(ROOT / f"assets/images/photo{n}.webp").convert("RGB").resize((432, 345), Image.LANCZOS)
    with tempfile.TemporaryDirectory() as tmp:
        for i, line in enumerate(LINES):
            im = Image.new("RGB", (432, 480), "#111")
            im.paste(photo, (0, 0))
            ImageDraw.Draw(im).text((24, 413), line, font=face, fill="#c1fa45", anchor="ls")
            im.save(f"{tmp}/{i}.png")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "1/2", "-i", f"{tmp}/%d.png",
            "-f", "lavfi", "-i", "color=0xc1fa45:s=432x10:r=18:d=12", "-filter_complex",
            "[0:v]fps=18[v];[v][1:v]overlay=x='-432+t*36':y=470,format=yuv420p", "-t", "12", "-c:v", "libx264",
            "-crf", "26", "-movflags", "+faststart", str(OUT / f"video/sample{n}.mp4")], check=True)

# Android adaptive icon + splash + favicon from the brand masters.
icon = Image.open(ROOT / "brand/app-icon.png").convert("RGB")
icon.resize((48, 48), Image.LANCZOS).save(OUT / "brand/favicon.png")
fg = Image.new("RGB", (1024, 1024), "#C1FB47")
fg.paste(icon.resize((740, 740), Image.LANCZOS), (142, 142))
fg.save(OUT / "brand/adaptive.png")

# mix-blend-mode is not portable across React Native targets: bake the multiply onto each tile colour.
from PIL import ImageChops
for i, colour in enumerate(['#d9faee', '#ffead5', '#e7f8d9', '#ede6ff', '#fbecfa', '#daf1ff']):
    src = Image.open(ROOT / f"assets/images/interest{i}.webp").convert("RGB")
    ImageChops.multiply(src, Image.new("RGB", src.size, colour)).save(OUT / f"images/interest{i}.webp", quality=92)

# Native splash mark. Needs Playwright's Chromium (set CHROMIUM to use another build).
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    page = browser.new_page(viewport={"width": 640, "height": 658})
    svg = (ROOT / "brand/mark.svg").read_text().replace('width="860" height="884"', 'width="640" height="658"')
    page.set_content('<body style="margin:0">' + svg)
    page.screenshot(path=OUT / "brand/splash-mark.png", omit_background=True)
    browser.close()
