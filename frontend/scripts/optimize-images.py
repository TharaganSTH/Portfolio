"""Regenerate web-sized assets after replacing a portrait or logo.

Run from any directory with Python 3 and Pillow (pip install Pillow).
Original files are never changed. WebP output is committed so npm builds
do not depend on Python or additional image-processing packages.
"""
from pathlib import Path

from PIL import Image, ImageOps

ASSETS = Path(__file__).resolve().parents[1] / "src" / "assets"
OUTPUT = ASSETS / "optimized"

SOURCES = (
    ("My pic.jpg", "portrait-professional", (480, 960), 88),
    ("My pic.png", "portrait-developer", (480, 960), 88),
    ("STH_SE_turbo_final_light.png", "logo-professional", (256,), None),
    ("STH_rally_turbo_final.png", "logo-developer", (256,), None),
)


def main():
    OUTPUT.mkdir(exist_ok=True)
    for source, name, widths, quality in SOURCES:
        with Image.open(ASSETS / source) as original:
            image = ImageOps.exif_transpose(original)
            for width in widths:
                height = round(image.height * width / image.width)
                resized = image.resize((width, height), Image.Resampling.LANCZOS)
                suffix = f"-{width}" if len(widths) > 1 else ""
                target = OUTPUT / f"{name}{suffix}.webp"
                options = {"method": 6, "exact": True}
                if quality is None:
                    options["lossless"] = True
                else:
                    options.update(quality=quality, alpha_quality=100)
                if image.info.get("icc_profile"):
                    options["icc_profile"] = image.info["icc_profile"]
                # Preserve aspect ratio and alpha; omit source EXIF metadata.
                resized.save(target, "WEBP", **options)
                print(f"{target.name}: {width}x{height}, {target.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
