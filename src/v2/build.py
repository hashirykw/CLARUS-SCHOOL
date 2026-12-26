"""Builds the inner pages of Clarus V2 (v2/*.html) and refreshes the shared nav and footer in v2/index.html.
Run from anywhere:  python3 src/v2/build.py"""
import json, re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from parts import *; from pages import P
home = (ROOT / 'v2/index.html').read_text()
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', home, re.S)[0]
V = '6'
ENDS = {'academics': 'reading-hall', 'admissions': 'modern-dusk', 'life': 'tower-night'}
def doc(slug, title, desc, body, pops, og):
    url = f'{SITE}/v2/{slug}'; ttl = f'{title} · The Clarus School'
    g = GROUP.get(slug); gr = next((x for x in NAV if x[0] == g), None)
    crumbs = [('Home', f'{SITE}/v2/')] + ([(gr[2], f'{SITE}/v2/{gr[3][0][0]}')] if gr and slug != gr[3][0][0] else []) + [(title, url)]
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': n + 1, 'name': a, 'item': b} for n, (a, b) in enumerate(crumbs)]}]
    img = f'{SITE}/assets/v2/og/{slug}.jpg?v={V}' if (ROOT / f'assets/v2/og/{slug}.jpg').exists() else f'{SITE}/assets/v2/og-v2.jpg?v={V}'
    pj = f'<script type="application/json" id="pops">{json.dumps(pops, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>' if pops else ''
    three = '<script type="module" src="/js/v2-model.js"></script>' if 'ph-cv' in body else ''
    im = '<script type="importmap">{ "imports": { "three": "/vendor/three/three.min.js", "three/addons/": "/vendor/three/addons/" } }</script>' if three else ''
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>{E_(ttl)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#192559">
<script>(function(){{var t;try{{t=localStorage.getItem('clarus-theme')}}catch(e){{}}if(t!=='dark')t='light';var d=document.documentElement;d.dataset.theme=t;d.classList.add('js')}})()</script>
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Clarus School">
<meta property="og:title" content="{esc(ttl)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{img}"><meta property="og:image:secure_url" content="{img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{esc(title)} at The Clarus School">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(ttl)}"><meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{img}">
<link rel="icon" href="/assets/v2/brand/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/v2/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="preload" href="/fonts/v2/source-sans-3-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/jud5xim.css" media="print" onload="this.media='all'">
{"".join(f'<link rel="stylesheet" href="/css/{c}.css?v={V}">' for c in ["v2", "v2b", "v2c", "v2d", "v2e", "v2f", "v2-pages"])}
{im}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body class="v2 v2p{" is-light-hero" if "is-model" in body else ""}" data-page="{slug}">
<a class="skip" href="#main">Skip to content</a>
<div class="sbar" aria-hidden="true"><i class="sbar-t"><b></b></i></div>
{defs}
{nav(slug)}
<main id="main">
{body}
{"" if slug in ("privacy",) else end(ENDS.get(g, "campus-dusk"))}
</main>
{foot()}
{MODAL if pops else ""}{pj}
<script src="/vendor/gsap/gsap.min.js"></script><script src="/vendor/gsap/ScrollTrigger.min.js"></script><script src="/vendor/lenis/lenis.min.js"></script>
<script src="/js/school.js"></script><script src="/js/sfx3.js"></script><script src="/js/prefs.js"></script><script src="/js/v2-nav.js?v={V}"></script><script src="/js/v2-pages.js?v={V}"></script>
{three}
</body>
</html>
'''
for slug, (t, d, fn, og) in P.items():
    g = Page(); body = fn(g)
    out = doc(slug, t, d, body, g.pops, og); (ROOT / f'v2/{slug}.html').write_text(out)
want = {s for g in NAV for s, *_ in g[3]}
assert want <= set(P), want - set(P)
# the home page shares the nav and footer
home = re.sub(r'<header class="nav">.*?</header>', lambda m: nav('', True), home, count=1, flags=re.S)
home = re.sub(r'<footer class="foot.*?</footer>', lambda m: foot(), home, count=1, flags=re.S)
home = re.sub(r'(?<=\.css)(\?v=\d+)?(?=">)', '', home)
home = re.sub(r'href="/css/(v2\w?)\.css"', rf'href="/css/\1.css?v={V}"', home)
if 'v2-pages.css' not in home: home = home.replace(f'<link rel="stylesheet" href="/css/v2f.css?v={V}">', f'<link rel="stylesheet" href="/css/v2f.css?v={V}">\n<link rel="stylesheet" href="/css/v2-pages.css?v={V}">')
if 'v2-nav.js' not in home: home = home.replace('<script src="/js/v2.js"></script>', f'<script src="/js/v2-nav.js?v={V}"></script>\n<script src="/js/v2.js?v={V}"></script>')
(ROOT / 'v2/index.html').write_text(home)
urls = ''.join(f'<url><loc>{SITE}/v2/{"" if s == "index" else s}</loc></url>' for s in ['index', *P])
(ROOT / 'v2/sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
print(len(P), 'pages built')
