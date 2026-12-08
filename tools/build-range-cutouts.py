"""Crop the official packshots to transparent pouches for the fruit journey."""
from pathlib import Path

from PIL import Image, ImageDraw

assets = Path(__file__).resolve().parents[1] / "dist" / "assets"
destination = assets / "range"
destination.mkdir(exist_ok=True)

# Hand-traced outlines in the 240px catalog-photo coordinate space.
outlines = {
    "fruit-and-nut-mix": [(66,27),(182,27),(181,76),(178,114),(175,153),(174,189),(174,215),(148,216),(70,215),(69,189),(66,152),(65,120),(66,77)],
    "sweetened-coconut-flakes": [(62,27),(180,27),(179,77),(176,119),(174,160),(173,191),(173,216),(150,216),(68,215),(67,193),(64,159),(63,119),(62,77)],
    "honey-sesame-coconut-chips": [(61,25),(179,25),(179,72),(176,115),(173,156),(172,192),(173,214),(150,215),(66,213),(65,188),(64,148),(62,111),(61,69)],
    "chocolate-coconut-chips": [(62,26),(177,26),(177,73),(174,114),(171,151),(170,182),(170,213),(148,213),(68,211),(67,190),(65,148),(63,109),(62,68)],
    "caramel-coconut-chips": [(58,24),(177,24),(175,73),(172,113),(169,153),(166,194),(167,215),(140,217),(68,216),(67,193),(64,154),(61,115),(59,74)],
}
for slug, points in outlines.items():
    photo = Image.open(assets / "shop" / f"{slug}-large.webp").convert("RGBA")
    ratio = photo.width / 240
    outline = [(round(x * ratio), round(y * ratio)) for x, y in points]
    alpha = Image.new("L", photo.size)
    ImageDraw.Draw(alpha).polygon(outline, fill=255)
    photo.putalpha(alpha)
    photo = photo.crop(alpha.getbbox())
    photo.thumbnail((550, 835), Image.Resampling.LANCZOS)
    photo.save(destination / f"{slug}.webp", quality=92, method=5)
