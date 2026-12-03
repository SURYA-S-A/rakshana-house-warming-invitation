"""Render the poster template to PNG + JPG for Tamil and English.

Usage:  python3 posters/render.py        (needs: pip install playwright pillow && playwright install chromium)
Output: posters/output/housewarming-poster-{ta,en}.{png,jpg}
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

here = Path(__file__).resolve().parent
out = here / "output"
out.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    for lang in ("ta", "en"):
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto(f"file://{here / 'poster.html'}?lang={lang}")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1200)
        png = out / f"housewarming-poster-{lang}.png"
        page.screenshot(path=str(png))
        Image.open(png).convert("RGB").save(out / f"housewarming-poster-{lang}.jpg", quality=92, optimize=True)
        print("saved", png.name)
    browser.close()
