"""Cuts the 4 x 4 sheet of 3D icons into transparent images. Usage: cut-icons.py sheet.webp"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

NAMES = ["rocket", "coin", "wallet", "bell", "verified", "plane", "shield", "trophy",
         "megaphone", "link", "coins", "gift", "phone", "growth", "star", "piggy"]
OUT = Path(__file__).resolve().parent.parent / "assets/icons"
OUT.mkdir(exist_ok=True)

sheet = Image.open(sys.argv[1]).convert("RGB")
a = np.asarray(sheet).astype(float)
paper = a.min(axis=2) >= 247
labels, _ = ndimage.label(paper)
background = labels == labels[0, 0]
# Holes in the chain links and trophy handles are paper too; the heart and megaphone lamp are not.
for i, n in enumerate(ndimage.sum(paper, labels, range(labels.max() + 1))):
    if n > 150 and a[labels == i].mean() > 252.5:
        background |= labels == i
alpha = Image.fromarray((~background * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))
alpha = np.clip((np.asarray(alpha).astype(float) - 165) * 255 / 90, 0, 255)
o = np.maximum(alpha / 255, 0.02)[..., None]
rgb = np.clip((a - 254 * (1 - o)) / o, 0, 255)
cut = Image.fromarray(np.dstack([rgb, alpha]).astype("uint8"))

step = sheet.width / 4
for i, name in enumerate(NAMES):
    x, y = i % 4 * step, i // 4 * step
    cell = cut.crop((round(x), round(y), round(x + step), round(y + step)))
    cell = cell.crop(cell.getbbox())
    side = max(cell.size) + 4
    out = Image.new("RGBA", (side, side))
    out.paste(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
    out.save(OUT / f"{name}.webp", quality=92, method=6)
