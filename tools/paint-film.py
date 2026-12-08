"""Build a repeating strip of three fruit frames with transparent sprocket holes."""
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageOps

root = Path(__file__).resolve().parent.parent
tile = 420
width = 520
film = Image.new("RGBA", (width, tile * 3), "#211b13")

for index, (fruit, colors) in enumerate((
    ("mango", ("#fbb83e", "#bd401b")),
    ("pineapple", ("#f9df7c", "#b47922")),
    ("coconut", ("#c8d3a4", "#5b886d")),
)):
    top = index * tile
    frame = Image.new("RGBA", (402, 394))
    glow = Image.radial_gradient("L").resize(frame.size)
    frame.paste(ImageOps.colorize(glow, *colors).convert("RGBA"))
    photo = Image.open(root / "tools" / "fruit-photos" / f"{fruit}.png").convert("RGBA")
    photo = photo.crop(photo.getbbox())
    photo.thumbnail((352, 333), Image.Resampling.LANCZOS)
    x = (frame.width - photo.width) // 2
    y = (frame.height - photo.height) // 2 + 4
    shadow = Image.new("RGBA", frame.size)
    shadow_shape = Image.new("L", frame.size)
    shadow_shape.paste(photo.getchannel("A"), (x + 7, y + 11))
    shadow.putalpha(shadow_shape.filter(ImageFilter.GaussianBlur(12)).point(lambda alpha: alpha // 3))
    frame.alpha_composite(shadow)
    frame.alpha_composite(photo, (x, y))
    film.alpha_composite(frame, (59, top + 13))

draw = ImageDraw.Draw(film)
for x in (7, width - 50):
    draw.rectangle((x, 0, x + 42, film.height), fill="#9a733c")
    draw.line((x, 0, x, film.height), fill="#e2b979", width=3)
for y in range(0, film.height, tile):
    draw.line((50, y + 5, width - 51, y + 5), fill="#97734e", width=5)

for y in range(18, film.height, 70):
    for x in (12, width - 43):
        draw.rounded_rectangle((x, y, x + 30, y + 38), radius=6, fill=(0, 0, 0, 0))
film.save(sys.argv[1], quality=86)
