"""Clarus V2 — the building blocks every inner page is made from. Content lives in pages.py; run `python3 src/v2/build.py`."""
import html, json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
SITE = 'https://clarus.nexlyr.solutions'

# ── the menus: five groups, one page for every item ──
NAV = [
  ('about', 'About', 'About Clarus', [
    ('about', 'About Clarus', 'Our story and how we grow'),
    ('vision-mission', 'Vision & mission', 'What we work towards'),
    ('core-values', 'Core values', 'Six values, one light'),
    ('leadership', 'Leadership', 'Who leads the school'),
    ('campuses', 'Campuses', 'EYES, Rise and Peak'),
    ('educational-system', 'Educational system', 'Curriculum and assessment'),
    ('our-identity', 'Our identity', 'The logo, name and firefly')]),
  ('academics', 'Academics', 'Academic programme', [
    ('academics', 'Academic programme', 'Montessori to O Levels'),
    ('eyes', 'Clarus EYES', 'Montessori to KG'),
    ('rise', 'Clarus Rise', 'Class I to V'),
    ('peak', 'Clarus Peak', 'Class VI to O Levels'),
    ('learning-modules', 'Learning modules', 'Robotics, music, art and more'),
    ('departments', 'Departments', 'The teams behind the school'),
    ('teacher-training', 'Teacher training', 'How our teachers grow')]),
  ('admissions', 'Admissions', 'Admissions', [
    ('admissions', 'Admission process', 'Five steps to joining'),
    ('admission-policy', 'Admission policy', 'How places are offered'),
    ('fees', 'Fee details', 'How to receive the schedule'),
    ('interviews', 'Interviews', 'Meeting your family'),
    ('class-placement', 'Class placement', 'Finding the right class'),
    ('admission-form', 'Admission form', 'Fill in and print'),
    ('virtual-tour', 'Virtual tour', 'Walk the school in 3D')]),
  ('life', 'Life', 'Life at Clarus', [
    ('life', 'Life at Clarus', 'A day at school'),
    ('student-activities', 'Student activities', 'Programmes every week'),
    ('annual-events', 'Annual events', 'The school year'),
    ('clubs', 'Clubs & societies', 'Stage, STEAM, books, care'),
    ('community-service', 'Community service', 'Clarus Cares'),
    ('houses', 'The four houses', 'Luma, Nova, Sophia, Solar'),
    ('uniform', 'The uniform', 'Four colours, one crest'),
    ('gallery', 'Gallery', 'Clarus in pictures')]),
  ('support', 'Support', 'Support', [
    ('contact', 'Contact us', 'Reach the school'),
    ('book-a-visit', 'Book a visit', 'See Clarus for yourself'),
    ('careers', 'Careers', 'Join the founding team'),
    ('downloads', 'Downloads', 'Forms and documents'),
    ('news', 'News', 'From the school'),
    ('faqs', 'FAQs', 'Answers for families'),
    ('portal', 'Parent portal', 'Opens with term one')]),
]
GROUP = {s: g[0] for g in NAV for s, *_ in g[3]}
TITLE = {s: t for g in NAV for s, t, _ in g[3]}
SECS = {'about': 'promise', 'academics': 'classes', 'admissions': 'admissions', 'life': 'life', 'support': 'end'}
NIC = {
 'about': '<path class="hd" pathLength="1" d="M10 3.5c.6 3.6 3 6 6.5 6.5-3.5.6-5.9 3-6.5 6.5-.6-3.5-3-5.9-6.5-6.5 3.5-.5 5.9-2.9 6.5-6.5Z"/><path d="M18 14.5c.3 1.6 1.3 2.6 2.9 2.9-1.6.3-2.6 1.3-2.9 2.9-.3-1.6-1.3-2.6-2.9-2.9 1.6-.3 2.6-1.3 2.9-2.9Z"/>',
 'academics': '<path class="hd" pathLength="1" d="M2.8 5.8c3.2-1.3 6.2-1 9.2 1.1 3-2.1 6-2.4 9.2-1.1v12.6c-3.2-1.3-6.2-1-9.2 1.1-3-2.1-6-2.4-9.2-1.1z"/><path d="M12 6.9v12.6"/>',
 'admissions': '<path class="hd" pathLength="1" d="M2.4 9.2 12 4.6l9.6 4.6-9.6 4.6z"/><path d="M6.4 11.2v4.3c0 1.6 2.5 3 5.6 3s5.6-1.4 5.6-3v-4.3"/><path d="M21.6 9.2v5.2"/>',
 'life': '<rect class="hd" pathLength="1" x="2.8" y="5.2" width="18.4" height="13.6" rx="2"/><path d="m3.3 16 4.9-4.3 3.4 3 3-2.4 6 4.3"/><circle cx="8" cy="9.3" r="1.4"/>',
 'support': '<path class="hd" pathLength="1" d="M3.5 5.5h17v11h-9l-4.5 3.6v-3.6H3.5z"/><path d="M8 9.6h8M8 12.6h5"/>'}

E_ = lambda t: html.escape(t, quote=False) if '<' not in t else t
esc = lambda t: html.escape(t, quote=True)
AR = '<i class="b-ar"><svg><use href="#i-arrow"/></svg></i>'
CHEV = '<svg class="nv-ch" viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg>'

def btn(text, href, kind='key', icon='cal', extra=''):
    return f'<a class="btn btn-{kind} btn-lg" href="{href}"{extra}><i class="b-ic"><svg><use href="#i-{icon}"/></svg></i><span>{E_(text)}</span>{AR}</a>'

def src(n, small=False):
    base = {'gen': '/assets/v2/gen/', 'photo': '/assets/photos/', 'root': '/assets/', 'pg': '/assets/v2/pg/'}
    if ':' in n:
        k, f = n.split(':'); p = base[k]
        suf = {'gen': '-m', 'photo': '-s', 'root': '', 'pg': '-m'}[k]
    else: p, f, suf = '/assets/v2/ph/', n, '-m'
    if small and (ROOT / f'{p[1:]}{f}{suf}.webp').exists(): return f'{p}{f}{suf}.webp'
    assert (ROOT / f'{p[1:]}{f}.webp').exists(), n
    return f'{p}{f}.webp'

_dim = {}
def pic(n, alt='', cls='', eager=False, small=False, pos=''):
    from PIL import Image
    f = src(n); s = src(n, True)
    for q in (f, s):
        if q not in _dim: _dim[q] = Image.open(ROOT / q[1:]).size
    ss = '' if s == f else f' srcset="{s} {_dim[s][0]}w, {f} {_dim[f][0]}w" sizes="{"(max-width:760px) 92vw, 420px" if small else "(max-width:900px) 94vw, 50vw"}"'
    st = f' style="object-position:{pos}"' if pos else ''
    ld = ' fetchpriority="high"' if eager else ' loading="lazy"'
    w, h = _dim[s if small else f]
    return f'<img{" class=" + chr(34) + cls + chr(34) if cls else ""} src="{s if small else f}"{ss} width="{w}" height="{h}" alt="{esc(alt)}"{ld} decoding="async"{st}>'

def head(scr, a, b='', p='', center=False, row=False, id_=''):
    t = f'<h2 class="h2">{E_(a)}{f" <span class=hollow>{E_(b)}</span>" if b else ""}</h2>'
    sp = f'<p class="sec-p">{E_(p)}</p>' if p else ''
    c = 'sec-row' if row or p and not center else 'pg-head' + (' is-c' if center else '')
    return f'<div class="{c}"><div><p class="scr">{E_(scr)}</p>{t}</div>{sp}</div>'

def sec(inner, tone='', id_='', wrap=True):
    i = f' id="{id_}"' if id_ else ''
    return f'<section class="pg-s{" " + tone if tone else ""}"{i}>{"<div class=wrap>" + inner + "</div>" if wrap else inner}</section>'

# ── hero ──
def hero(slug, scr, a, b, lead, img=None, pos='', btns='', model=None, facts=None):
    g = next(x for x in NAV if x[0] == GROUP.get(slug, 'support'))
    sub = ''.join(f'<li><a href="/v2/{s}"{" class=on aria-current=page" if s == slug else ""}>{E_(t)}</a></li>' for s, t, _ in g[3])
    crumbs = f'<nav class="ph-crumb" aria-label="Breadcrumb"><a href="/v2/">Home</a><i></i><a href="/v2/{g[3][0][0]}">{E_(g[2])}</a>' + (f'<i></i><span>{E_(TITLE.get(slug, a))}</span>' if slug != g[3][0][0] else '') + '</nav>'
    media = f'<div class="ph-bg" aria-hidden="true">{pic(img, "", eager=True, pos=pos)}</div>' if img else ''
    mod = f'<div class="ph-model"><i class="ph-floor" aria-hidden="true"></i><canvas class="ph-cv" data-kind="{model[0]}" role="img" aria-label="{esc(model[1])}"></canvas><span class="ph-drag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>Concept model · drag to turn</span></div>' if model else ''
    fc = '<dl class="ph-facts">' + ''.join(f'<div><dt>{E_(k)}</dt><dd>{E_(v)}</dd></div>' for k, v in facts) + '</dl>' if facts else ''
    return f'''<section class="phero{" is-model" if model else ""}" id="top">{media}
  <div class="wrap ph-in"><div class="ph-copy">{crumbs}<p class="scr ph-scr">{E_(scr)}</p>
    <h1 class="ph-h"><span>{E_(a)}</span>{f' <span class="hollow">{E_(b)}</span>' if b else ''}</h1>
    <p class="ph-p">{E_(lead)}</p>{fc}{f'<div class="ph-btns">{btns}</div>' if btns else ''}</div>{mod}</div>
  <nav class="ph-sub" aria-label="{esc(g[2])} pages"><ul class="wrap">{sub}</ul></nav></section>'''

# ── text beside a photograph ──
def split(scr, a, b, paras, img, alt, img2=None, alt2='', flip=False, points=None, cta='', cap=None, tone='', id_='', tall=False):
    pts = '<ul class="sp-pts">' + ''.join(f'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>{E_(p)}</span></li>' for p in points) + '</ul>' if points else ''
    in2 = f'<div class="sx-in">{pic(img2, alt2, small=True)}</div>' if img2 else ''
    cp = f'<figcaption><img src="/assets/v2/brand/mark.svg" alt="" width="26" height="26"><span><b>{E_(cap[0])}</b><small>{E_(cap[1])}</small></span></figcaption>' if cap else ''
    fig = f'<figure class="sx-fig rv{" has-in" if img2 else ""}{" is-tall" if tall else ""}"><div class="sx-main">{pic(img, alt)}</div>{in2}{cp}</figure>'
    return sec(f'<div class="sx{" is-flip" if flip else ""}">{fig}<div class="sx-txt"><p class="scr">{E_(scr)}</p><h2 class="h2">{E_(a)}{f" <span class=hollow>{E_(b)}</span>" if b else ""}</h2>{"".join(f"<p class=sx-p>{E_(p)}</p>" for p in paras)}{pts}{f"<div class=sx-cta>{cta}</div>" if cta else ""}</div></div>', tone, id_)

# ── photo cards; each one opens the pop-up ──
class Page:
    def __init__(s): s.pops = {}
    def cards(s, key, items, cols=3, start=0):
        s.pops[key] = [dict(k=i['k'], t=i['t'], p=i.get('more', i['p']), img=src(i['img']), badge=i.get('tag', ''), list=i.get('list', []), href=i.get('href', ''), go=i.get('go', '')) for i in items]
        li = ''.join(f'''<li><button type="button" class="fc3 rv" data-pop="{key}" data-i="{n}" aria-label="{esc(i['t'])}: read more"><span class="fc3-img">{pic(i['img'], i.get('alt', ''), small=True, pos=i.get('pos', ''))}<span class="fc3-no">{n + 1:02d}</span>{f'<span class="fc3-tag">{E_(i["tag"])}</span>' if i.get('tag') else ''}</span><span class="fc3-b"><b>{E_(i['t'])}</b><span>{E_(i['p'])}</span>{AR}</span></button></li>''' for n, i in enumerate(items))
        return f'<ol class="fac pg-cards c{cols}">{li}</ol>'

ICON = {
 'blocks': '<rect class="hd" pathLength="1" x="6" y="24" width="15" height="15" rx="2"/><rect x="27" y="24" width="15" height="15" rx="2"/><path d="M17 7h14l-2 13H19z"/>',
 'sound': '<path class="hd" pathLength="1" d="M8 19v10h7l10 8V11l-10 8z"/><path d="M31 18c3 3 3 9 0 12M36 13c6 6 6 16 0 22"/>',
 'book': '<path class="hd" pathLength="1" d="M5 12c7-3 13-2 19 2 6-4 12-5 19-2v26c-7-3-13-2-19 2-6-4-12-5-19-2z"/><path d="M24 14v26"/>',
 'play': '<circle class="hd" pathLength="1" cx="24" cy="24" r="17"/><path d="M24 7c5 5 5 29 0 34M7 24h34"/>',
 'body': '<circle class="hd" pathLength="1" cx="27" cy="9" r="4"/><path d="m12 22 10-5 7 5 7-2M22 17l-2 12 8 5 1 9M20 29l-5 5-8-1"/>',
 'hand': '<path class="hd" pathLength="1" d="M16 24V10a3 3 0 0 1 6 0v10M22 19V8a3 3 0 0 1 6 0v12M28 20v-8a3 3 0 0 1 6 0v18c0 7-5 12-11 12-7 0-9-4-14-13 2-3 5-2 7 1"/>',
 'pen': '<path class="hd" pathLength="1" d="m8 40 3-11L32 8l8 8-21 21z"/><path d="m28 12 8 8M8 40l11-3"/>',
 'atom': '<circle cx="24" cy="24" r="3"/><ellipse class="hd" pathLength="1" cx="24" cy="24" rx="19" ry="8"/><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(120 24 24)"/>',
 'robot': '<rect class="hd" pathLength="1" x="9" y="17" width="30" height="22" rx="4"/><path d="M24 17V9M18 27v3M30 27v3M5 25v7M43 25v7M19 35h10"/><circle cx="24" cy="7" r="2"/>',
 'heart': '<path class="hd" pathLength="1" d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z"/>',
 'path': '<path class="hd" pathLength="1" d="M24 42V24M24 24 11 11M24 24l13-13"/><path d="M11 19v-8h8M29 11h8v8"/>',
 'people': '<circle class="hd" pathLength="1" cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M5 39c0-8 5-13 12-13s12 5 12 13M32 27c6 0 11 4 11 12"/>',
 'chat': '<path class="hd" pathLength="1" d="M6 9h36v23H23l-9 8v-8H6z"/><path d="M14 18h20M14 25h12"/>',
 'compass': '<circle class="hd" pathLength="1" cx="24" cy="24" r="18"/><path d="m31 17-4 10-10 4 4-10z"/>',
 'shield': '<path class="hd" pathLength="1" d="m24 5 16 6v12c0 11-7 17-16 20C15 40 8 34 8 23V11z"/><path d="m17 24 5 5 10-10"/>',
 'chart': '<path class="hd" pathLength="1" d="M7 7v34h34"/><path d="M15 33v-9M23 33V16M31 33V21M39 33V11"/>',
 'coin': '<circle class="hd" pathLength="1" cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="11"/><path d="M24 18v12"/>',
 'screen': '<rect class="hd" pathLength="1" x="5" y="9" width="38" height="25" rx="3"/><path d="M17 42h14M24 34v8"/>',
 'mega': '<path class="hd" pathLength="1" d="M8 20v9h7l19 9V11l-19 9z"/><path d="M15 29l3 12h5l-2-9M39 20c3 2 3 7 0 9"/>',
 'star': '<path class="hd" pathLength="1" d="M24 5c1.900 11 8 17 19 19-11 2-17 8-19 19-2-11-8-17-19-19 11-2 17-8 19-19z"/>',
 'bell': '<path class="hd" pathLength="1" d="M11 34V21a13 13 0 0 1 26 0v13l4 4H7z"/><path d="M20 42h8"/>',
 'check': '<rect class="hd" pathLength="1" x="8" y="8" width="32" height="32" rx="5"/><path d="m16 24 6 6 11-12"/>',
 'music': '<circle class="hd" pathLength="1" cx="14" cy="36" r="6"/><circle cx="35" cy="32" r="6"/><path d="M20 36V12l21-5v25"/>',
 'leaf': '<path class="hd" pathLength="1" d="M9 39C6 20 18 8 41 8c0 23-12 35-31 32z"/><path d="M8 42 28 20"/>',
}
def ic(n): return f'<span class="ti-ic"><svg viewBox="0 0 48 48" aria-hidden="true">{ICON[n]}</svg></span>'

def tiles(items, cols=3):
    li = ''
    for n, i in enumerate(items):
        icon, t, p, *r = i; href = r[0] if r else ''
        body = f'{ic(icon)}<b>{E_(t)}</b><p>{E_(p)}</p>'
        li += f'<li class="ti rv">' + (f'<a href="{href}">{body}{AR}</a>' if href else f'<div>{body}</div>') + '</li>'
    return f'<ul class="tis c{cols}">{li}</ul>'

def steps(scr, a, b, p, items, img, alt, tone='', id_='', flip=False):
    li = ''.join(f'<li><span class="ws-n">{n + 1:02d}</span><div><b>{E_(t)}</b><small>{E_(k)}</small><p>{E_(x)}</p></div></li>' for n, (t, k, x) in enumerate(items))
    return sec(f'<div class="st2{" is-flip" if flip else ""}"><div class="st2-txt"><p class="scr">{E_(scr)}</p><h2 class="h2">{E_(a)} <span class="hollow">{E_(b)}</span></h2><p class="sx-p">{E_(p)}</p><ol class="way-steps pg-steps"><i class="ws-line" aria-hidden="true"><i></i></i>{li}</ol></div><figure class="st2-fig"><div class="sx-main">{pic(img, alt)}</div></figure></div>', tone, id_)

def rows(items):
    return '<dl class="rws">' + ''.join(f'<div class="rv"><dt><span>{n + 1:02d}</span>{E_(k)}</dt><dd>{E_(v)}</dd></div>' for n, (k, v) in enumerate(items)) + '</dl>'

def band(q, who, small, img):
    return f'<section class="bd"><div class="bd-bg" aria-hidden="true">{pic(img, "")}</div><div class="wrap bd-in"><svg class="bd-st" aria-hidden="true"><use href="#i-spark"/></svg><blockquote><p class="fillwords">{E_(q)}</p></blockquote><p class="bd-who"><b>{E_(who)}</b><small>{E_(small)}</small></p></div></section>'

def stats(items):
    return '<dl class="sts">' + ''.join(f'<div class="rv"><dt>{E_(k)}</dt><dd>{E_(v)}</dd></div>' for k, v in items) + '</dl>'

def faq(items):
    return '<div class="fqs">' + ''.join(f'<details class="fq rv"><summary><span>{n + 1:02d}</span><b>{E_(q)}</b><i aria-hidden="true"></i></summary><div><p>{a if "<" in a else E_(a)}</p></div></details>' for n, (q, a) in enumerate(items)) + '</div>'

def nxt(items):
    """three doors to related pages"""
    li = ''.join(f'<li class="rv"><a class="nx3" href="/v2/{s}"><span class="nx3-img">{pic(im, "", small=True)}</span><span class="nx3-b"><small>{E_(dict((x, y) for g in NAV for x, _, y in g[3]).get(s, k))}</small><b>{E_(TITLE.get(s, k))}</b>{AR}</span></a></li>' for s, im, k in items)
    return sec(f'{head("keep exploring", "Where to", "next.")}<ul class="nx3s">{li}</ul>', 'is-next')

def field(label, name, typ='text', req=True, ph='', auto='', wide=False):
    r = ' required' if req else ''; a = f' autocomplete="{auto}"' if auto else ''
    l = f'<span>{E_(label)}{"" if req else " (optional)"}</span>'
    if typ == 'area': return f'<label class="field{" w2" if wide else ""}">{l}<textarea name="{name}" rows="4"{r} placeholder="{esc(ph)}"></textarea></label>'
    return f'<label class="field{" w2" if wide else ""}">{l}<input name="{name}" type="{typ}"{r}{a} placeholder="{esc(ph)}"></label>'
def select(label, name, opts, ph='', req=True):
    o = (f'<option value="">{E_(ph)}</option>' if ph else '') + ''.join(f'<option>{E_(x)}</option>' for x in opts)
    return f'<div class="field"><span id="{name}-l">{E_(label)}</span><select name="{name}"{" required" if req else ""} aria-labelledby="{name}-l">{o}</select></div>'

# ── nav, footer ──
def nav(active='', home=False):
    def item(g):
        k, short, long, subs = g
        ds = f' data-sec="{SECS[k]}"' if home else ' data-sec=""'
        li = ''.join(f'<li><a href="/v2/{s}"{" aria-current=page" if s == active else ""}><b>{E_(t)}</b><small>{E_(d)}</small></a></li>' for s, t, d in subs)
        on = ' class="on"' if active and GROUP.get(active) == k else ''
        return f'<div class="nv-i"><a href="/v2/{subs[0][0]}"{ds}{on} aria-haspopup="true" aria-expanded="false"><svg class="nic" viewBox="0 0 24 24" aria-hidden="true">{NIC[k]}</svg>{short}{CHEV}</a><div class="nv-dd"><ul>{li}</ul></div></div>'
    L = ''.join(item(g) for g in NAV[:3]); R = ''.join(item(g) for g in NAV[3:])
    pop = ''.join(f'<details class="np-g"{" open" if active and GROUP.get(active) == g[0] else ""}><summary><small>{n + 1:02d}</small>{E_(g[2])}<i aria-hidden="true"></i></summary><div>' + ''.join(f'<a href="/v2/{s}"{" aria-current=page" if s == active else ""}>{E_(t)}</a>' for s, t, _ in g[3]) + '</div></details>' for n, g in enumerate(NAV))
    return f'''<header class="nav">
  <div class="nav-in">
    <nav class="nv-links nv-l" aria-label="Main">{L}<i class="nv-ind" aria-hidden="true"></i></nav>
    <a class="nv-badge" href="/v2/" aria-label="The Clarus School, home"><img src="/assets/v2/brand/mark.svg" alt="" width="64" height="64"></a>
    <div class="nv-end">
      <nav class="nv-links nv-r" aria-label="More">{R}<i class="nv-ind" aria-hidden="true"></i></nav>
      <a class="b3d" href="/v2/virtual-tour" aria-label="Virtual tour in 3D" data-tip="Tour in 3D"><svg viewBox="0 0 32 32" aria-hidden="true"><path class="hd" pathLength="1" d="M16 4.200 25.800 9.600v11L16 26 6.200 20.600v-11z"/><path d="M6.200 9.600 16 15l9.800-5.400M16 15v11"/></svg></a>
      <a class="b3d" href="/v2/portal" aria-label="Parent portal" data-tip="Parent portal"><svg viewBox="0 0 32 32" aria-hidden="true"><path class="hd" pathLength="1" d="M13.500 5h10.300a2.200 2.200 0 0 1 2.200 2.200v17.600a2.200 2.200 0 0 1-2.200 2.200H13.500"/><path d="M13.500 5 19 7.400v19.200L13.500 29"/><path d="M3.500 16.500h10.500M10.500 13l3.500 3.500-3.500 3.500"/></svg></a>
      <a class="btn btn-key nv-cta" href="/v2/book-a-visit"><i class="b-ic"><svg><use href="#i-cal"/></svg></i><span>Book a visit</span>{AR}</a>
      <button class="nv-menu" type="button" aria-expanded="false" aria-controls="nv-pop" aria-label="Open menu"><span></span><span></span></button>
    </div>
    <i class="nv-prog" aria-hidden="true"></i>
  </div>
  <div class="nv-pop" id="nv-pop" hidden data-lenis-prevent>{pop}
    <a class="btn btn-key btn-wide" href="/v2/book-a-visit"><i class="b-ic"><svg><use href="#i-cal"/></svg></i><span>Book a visit</span>{AR}</a>
  </div>
</header>'''

def foot():
    cols = ''.join(f'<nav aria-label="{esc(g[2])}"><b>{E_(g[2])}</b>' + ''.join(f'<a href="/v2/{s}">{E_(t)}</a>' for s, t, _ in g[3]) + '</nav>' for g in NAV)
    return f'''<footer class="foot ft2">
  <div class="wrap">
    <div class="ft2-top"><a class="ft2-logo" href="/v2/" aria-label="The Clarus School, home"><img class="on-l" src="/assets/v2/brand/logo.svg" alt="The Clarus School. Ignite. Illuminate. Inspire." width="344" height="184" loading="lazy"><img class="on-d" src="/assets/v2/brand/logo-dark.svg" alt="" width="344" height="184" loading="lazy"></a><div class="ft2-cols">{cols}</div></div>
    <p class="ft-base"><span>© 2026 The Clarus School</span><a href="/v2/privacy">Privacy</a><button type="button" class="foot-cookie" data-cookie-open>Cookies</button><a class="nx" href="https://nexlyr.solutions" target="_blank" rel="noopener">Built by <b>NEXLYR</b></a></p>
  </div>
</footer>'''

def end(img='campus-dusk', line='We would love to show you around.', two='Come and see Clarus.'):
    return f'''<section class="end" aria-labelledby="end-h"><div class="end-card"><div class="end-bg" aria-hidden="true">{pic(img, "")}</div><div class="end-beams" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="end-in"><p class="scr end-scr">admissions 2026</p><h2 id="end-h"><span class="e1">{E_(line)}</span><span class="e2">{E_(two)}</span></h2>
  <div class="btns">{btn("Book a visit", "/v2/book-a-visit", "key btn-key-light")}{btn("Admission process", "/v2/admissions", "glass", "book")}</div></div></div></section>'''

MODAL = '''<div class="mdl" hidden role="dialog" aria-modal="true" aria-labelledby="mdl-t"><div class="mdl-card" tabindex="-1">
  <figure class="mdl-fig"><img class="mdl-img" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""><span class="mdl-badge"></span></figure>
  <div class="mdl-body"><p class="mdl-k"><i></i><span></span></p><h3 id="mdl-t"></h3><p class="mdl-p"></p><ul class="mdl-list"></ul>
    <div class="mdl-foot"><div class="mdl-nav"><button type="button" class="mdl-prev" aria-label="Previous"><svg><use href="#i-left"/></svg></button><span class="mdl-n">01 / 04</span><button type="button" class="mdl-next" aria-label="Next"><svg><use href="#i-right"/></svg></button></div>
    <a class="btn btn-key mdl-go" href="/v2/book-a-visit"><i class="b-ic"><svg><use href="#i-cal"/></svg></i><span>Book a visit</span>''' + AR + '''</a></div></div>
  <button type="button" class="mdl-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>'''
