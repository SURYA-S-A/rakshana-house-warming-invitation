# Housewarming e-Invitation — 14 Dec 2026

Static, bilingual (தமிழ் / English) invitation page. No build step.

```
index.html          page (all text, both languages)
css/style.css       styling
js/main.js          language toggle, countdown, add-to-calendar, share, petals
assets/images/      decorations cut from the original cards + location QR + social preview
assets/originals/   the two original invitation images
```

Preview locally: `python3 -m http.server 8000` then open http://localhost:8000

Deploy: GitHub Pages (personal account) — repo Settings → Pages → Deploy from branch `main` / root.
If the final URL differs from `https://surya-s-a.github.io/rakshana-house-warming-invitation/`,
update the `og:url` / `og:image` tags in `index.html` so WhatsApp previews work.

## Posters (image versions)

`posters/poster.html` is a 1080×1920 poster template (emerald & gold design). Run
`python3 posters/render.py` to export `posters/output/housewarming-poster-{ta,en}.{png,jpg}`
(needs `pip install playwright pillow` and `playwright install chromium`).

## After editing CSS/JS

GitHub Pages lets browsers cache files for ~10 minutes. When you change `css/style.css` or `js/main.js`,
bump the `?v=...` tag on their links in `index.html` so visitors always get the new files.
