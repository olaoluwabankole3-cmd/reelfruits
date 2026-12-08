"""Pack the transparent 3D fruit poses into scroll-ready WebP atlases."""
from pathlib import Path
import sys

from PIL import Image

frames, assets = map(Path, sys.argv[1:])
tile = 384
for column, fruit in enumerate(("mango", "pineapple", "coconut")):
    left = column * tile
    sheet = Image.new("RGBA", (tile * 6, tile * 4))
    for index in range(24):
        with Image.open(frames / f"{index:02d}.png") as frame:
            crop = frame.crop((left, 0, left + tile, tile))
            sheet.paste(crop, (index % 6 * tile, index // 6 * tile))
    sheet.save(assets / f"{fruit}-rotation.webp", quality=82, method=5)
