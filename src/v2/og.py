"""Share images (1200 × 630) for every inner page. Needs a local server on :8123 and Playwright.  python3 src/v2/og.py"""
import asyncio, re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from parts import *; from pages import P
from playwright.async_api import async_playwright
OUT = ROOT / 'assets/v2/og'; OUT.mkdir(exist_ok=True)
def page(title, img, tag, big=False):
    return f'''<style>@font-face{{font-family:F;src:url(/fonts/v2/source-sans-3-700.woff2);font-weight:700}}@font-face{{font-family:F;src:url(/fonts/v2/source-sans-3-400.woff2);font-weight:400}}
    body{{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#192559;font-family:F;color:#fff}}.b{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
    .s{{position:absolute;inset:0;background:radial-gradient(60% 90% at 50% 50%,rgb(17 26 64/.86),rgb(17 26 64/.62))}}.c{{position:absolute;inset:0 300px;display:grid;place-content:center;justify-items:center;text-align:center;gap:20px}}
    .m{{width:300px}}h1{{margin:6px 0 0;font:700 {66 if len(title) < 16 else 54}px/1 F;text-transform:uppercase;letter-spacing:-.01em;text-wrap:balance}}p{{margin:0;font:400 27px/1.25 F;color:#F0B360}}</style>
    <img class="b" src="{img}"><div class="s"></div><div class="c"><img class="m" src="/assets/v2/brand/logo-dark.svg"><h1>{E_(title)}</h1><p>{tag}</p></div>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 1200, 'height': 630})
        jobs = []
        for s, (t, *_r) in P.items():
            h = (ROOT / f'v2/{s}.html').read_text(); m = re.search(r'class="ph-bg".*?src="([^"]+)"', h, re.S)
            jobs.append((OUT / f'{s}.jpg', TITLE.get(s, t).split(' · ')[0], m[1] if m else src('pg:campus-' + {'campuses': 'rise'}.get(s, s))))
        jobs.append((ROOT / 'assets/v2/og-v2.jpg', 'Admissions 2026', '/assets/v2/ph/campus-white.webp'))
        for out, t, i in jobs:
            await g.goto('http://localhost:8123/404'); await g.set_content('<base href="http://localhost:8123/">' + page(t, i, 'Montessori to O Levels')); await g.wait_for_load_state('networkidle'); await g.evaluate('document.fonts.ready')
            await g.screenshot(path=str(out), type='jpeg', quality=80)
        await b.close(); print(len(jobs), 'share images')
asyncio.run(main())
