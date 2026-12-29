"""Builds /admission-form (admission-form.html at the root) in the Clarus V2 design. Run: python3 src/v2/admissions_2027.py"""
import json, re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from parts import *
V = '15'; U = 'https://www.theclarusschool.org.pk'; PG = U + '/admission-form'
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', (ROOT / 'v2/index.html').read_text(), re.S)[0]
T = 'Admissions Open 2027–28 | The Clarus School, North Karachi'
D = 'Register at The Clarus School, North Karachi. Admissions open 1 January 2027 for Pre-Nursery, Nursery, Kindergarten, Grade 1 and Grade 2, session 2027–28.'
# What WhatsApp, Facebook, iMessage and the rest show when the link is shared
OT = 'Admissions Open 2027–28 | The Clarus School'; OD = 'Register your child online. Pre-Nursery to Grade 2, North Karachi.'
OI = U + '/assets/v2/og/admissions-2027-share.jpg'; OA = 'Admissions open 2027–28 at The Clarus School, with two pupils in uniform'
LD = {'@context': 'https://schema.org', '@graph': [
 {'@type': ['School', 'Preschool'], '@id': U + '/#school', 'name': 'The Clarus School', 'slogan': 'Ignite. Illuminate. Inspire.', 'url': U + '/', 'logo': U + '/assets/v2/brand/icon-512.png', 'image': [U + '/assets/v2/og/admissions-2027-share.jpg', U + '/assets/v2/og/admissions-2027-square.jpg'], 'address': {'@type': 'PostalAddress', 'streetAddress': 'Sector 11-B, North Karachi', 'addressLocality': 'Karachi', 'addressRegion': 'Sindh', 'addressCountry': 'PK'}, 'areaServed': ['North Karachi', 'Karachi']},
 {'@type': 'WebPage', '@id': PG, 'url': PG, 'name': T, 'description': D, 'inLanguage': 'en', 'about': {'@id': U + '/#school'}, 'primaryImageOfPage': {'@type': 'ImageObject', 'url': U + '/assets/v2/og/admissions-2027-share.jpg', 'width': 1200, 'height': 630}, 'potentialAction': {'@type': 'RegisterAction', 'name': 'Register for admission 2027–28', 'target': PG + '#register'}}]}
# The V2 icon hand: a front face that draws itself on hover (.hd), its depth, and one small detail (.dt)
I2 = {
 'child': '<path class="hd" pathLength="1" d="M4.500 10.500h16v15h-16z"/><path d="m4.500 10.500 4-3.200h16l-4 3.200M24.500 7.300v15l-4 3.200"/><circle cx="12.500" cy="16" r="2.500"/><path d="M8 23c.3-2.500 2-3.900 4.500-3.900s4.200 1.400 4.500 3.900"/><path class="dt" d="M11 7.300V5.200h7v2.100"/>',
 'class': '<path class="hd" pathLength="1" d="M4 8.500c4.300-1.700 8.300-1.200 12 1.300 3.700-2.500 7.700-3 12-1.300v14.200c-4.300-1.700-8.300-1.200-12 1.300-3.700-2.500-7.700-3-12-1.300z"/><path d="M16 9.800V24M4 22.700v2.600c4.300-1.700 8.300-1.200 12 1.300 3.700-2.500 7.700-3 12-1.300v-2.600"/><path class="dt" d="M7.200 12.600c2-.4 3.900-.2 5.800.7M7.200 16.200c2-.4 3.900-.2 5.800.7M24.800 12.600c-2-.4-3.900-.2-5.800.7"/>',
 'family': '<circle class="hd" pathLength="1" cx="10.500" cy="9" r="3.600"/><circle cx="21.500" cy="9.800" r="3.100"/><path class="hd" pathLength="1" d="M4 25.500v-3.200c0-3.900 2.700-6.500 6.500-6.500s6.500 2.600 6.500 6.500v3.200z"/><path d="M19.300 16.500c.7-.3 1.400-.4 2.200-.4 3.500 0 6 2.400 6 6v3.400H17"/><path class="dt" d="M10.500 21.900c-1.500-1.100-2.100-1.800-2.100-2.600 0-1.300 1.600-1.500 2.100-.4.5-1.100 2.100-.9 2.100.4 0 .8-.6 1.500-2.100 2.600z"/>',
 'phone': '<path class="hd" pathLength="1" d="M7 6.500h11v20H7z"/><path d="m7 6.500 3-2.500h11l-3 2.500M21 4v20l-3 2.500M10.800 23.700h3.400"/><path d="M9.300 9.300h6.400v11.400H9.300z"/><path class="dt" d="M24 9.500c1.600 1.900 1.600 5.100 0 7M26.700 7.300c2.700 3.300 2.700 8.100 0 11.400"/>',
 'send': '<path class="hd" pathLength="1" d="M4 11.500h18v13.500H4z"/><path d="m4 11.500 3.800-3h18l-3.800 3M25.800 8.500V22L22 25M4 11.500l9 7.300 9-7.300"/><path class="dt" d="M19.500 3.200c.3 1.500 1 2.200 2.500 2.500-1.500.3-2.200 1-2.500 2.500-.3-1.500-1-2.200-2.500-2.500 1.500-.3 2.200-1 2.500-2.500z"/>',
 'form': '<path class="hd" pathLength="1" d="M5.500 8h14v18.500h-14z"/><path d="m5.500 8 3.500-2.800h14L19.500 8M23 5.200v18.500l-3.500 2.800"/><path d="M10 6.600h5.500v3H10z"/><path class="dt" d="M8.500 14h8M8.500 17.500h8M8.500 21h4.500"/>',
 'print': '<path class="hd" pathLength="1" d="M4 13.500h18V22H4z"/><path d="m4 13.500 3.500-3h18l-3.500 3M25.500 10.500v8.500L22 22M9 10.500V4.800h11v5.700M8 19h10v7.500H8z"/><path class="dt" d="M18.500 16.200h1M10.500 22h5M10.500 24.300h3"/>',
 'back': '<path class="hd" pathLength="1" d="M27 16H6M13 8.500 5.500 16l7.500 7.500"/><path class="dt" d="M17 11.500h7M17 20.500h7"/>',
 'eye': '<path class="hd" pathLength="1" d="M4.500 10.500h16v13h-16z"/><path d="m4.500 10.500 4-3.200h16l-4 3.200M24.500 7.300v13l-4 3.200"/><circle cx="12.500" cy="17" r="4"/><circle class="dt" cx="12.500" cy="17" r="1.800"/><path d="M9 10.500 10.300 8h4.400l1.300 2.500"/>',
 'rings': '<ellipse class="hd" pathLength="1" cx="16" cy="23.500" rx="10" ry="3.400"/><path d="M6 23.500v1.800c0 1.900 4.500 3.400 10 3.400s10-1.500 10-3.400v-1.800"/><ellipse cx="16" cy="18" rx="7.600" ry="2.700"/><path d="M8.400 18v2.300M23.600 18v2.300"/><ellipse cx="16" cy="12.800" rx="5.200" ry="2"/><path d="M10.800 12.800v3M21.200 12.800v3"/><circle class="dt" cx="16" cy="6.900" r="2.900"/>',
 'cubes': '<path class="hd" pathLength="1" d="M3.500 17.500h10v9.500h-10z"/><path d="m3.500 17.500 3-2.500h10l-3 2.500M16.500 15v9.500l-3 2.500"/><path d="M17.500 19.500h7.500V27h-7.500zM25 19.500l2.500-2.100V25L25 27M17.500 19.500l1.500-1.300"/><path class="hd" pathLength="1" d="M9.500 6.500h8.500V15"/><path d="M9.500 6.500V15m0-8.500L12.500 4H21l-3 2.500M21 4v8.500L18 15"/><path class="dt" d="m6.300 24.300 2.200-4.600 2.200 4.600M7.100 22.800h2.800"/>',
 'pencils': '<path class="hd" pathLength="1" d="M8 14.500h14V25c0 1.500-3.100 2.700-7 2.700S8 26.500 8 25z"/><path d="M8 14.500c0 1.400 3.100 2.500 7 2.500s7-1.100 7-2.500M11 12.800V6.500l1.700-3 1.700 3v6M17.600 12.500l2-7.600 2.500-2 .7 3.200-2.100 7.300"/><path class="dt" d="M11 21.500c2.600.9 5.400.9 8 0M11 7h3.400M19.900 5.600l2.700.7"/>',
 'bridge': '<path class="hd" pathLength="1" d="M4 7.500h15v19H4z"/><path d="M4 7.500 7 5h15l-3 2.500M22 5v9M22 24l-3 2.500"/><path d="M7.300 11.500h8.400M7.300 15h8.400M7.300 18.500h4.500"/><path class="hd" pathLength="1" d="m15 24 .8-3.600 9.200-9.200 2.800 2.800-9.200 9.200z"/><path class="dt" d="m23.200 13 2.800 2.800"/>',
 'globe': '<circle class="hd" pathLength="1" cx="15" cy="13.500" r="8.500"/><path d="M15 5c-4.200 4.800-4.200 12.200 0 17M15 5c4.200 4.800 4.200 12.200 0 17M6.800 11h16.400M6.800 16h16.400"/><path d="M21.500 3.800c5.800 4 7 12.500 2 17.900-2.300 2.500-5.400 3.700-8.500 3.700v2.800M10 28.200h10"/><path class="dt" d="m20.300 5.200 1.900-2.400"/>'}
I2.update({
 'name': '<circle class="hd" pathLength="1" cx="15" cy="10.500" r="5"/><path class="hd" pathLength="1" d="M5.500 27c.5-6 4-9.200 9.500-9.200s9 3.200 9.500 9.200"/><path d="M19.500 8c1.200-.6 2.600.2 2.600 1.900 0 1.500-1 2.600-2.300 2.800"/><path class="dt" d="M12.700 22.500 15 25l5-5.500"/>',
 'school': '<path class="hd" pathLength="1" d="M4.500 13.500h17v13h-17z"/><path d="m4.500 13.500 8.500-7 8.500 7M21.500 13.500l5-3v13l-5 3M13 6.500l5-3 8.500 7M10.500 26.500v-6h5v6"/><path class="dt" d="M8 17h2.500M15.500 17H18"/>',
 'mail': '<path class="hd" pathLength="1" d="M4 10.500h19V25H4z"/><path d="m4 10.500 4-3.500h19l-4 3.500M27 7v14.500L23 25"/><path class="hd" pathLength="1" d="m4 11 9.500 7.500L23 11"/><path class="dt" d="M7 22h3.500"/>',
 'pin': '<path class="hd" pathLength="1" d="M15 26c-5-5.500-8-9.300-8-13.500a8 8 0 0 1 16 0c0 4.200-3 8-8 13.500z"/><circle cx="15" cy="12.500" r="3"/><path d="M10.500 24.300c-2.700.5-4.500 1.400-4.500 2.500 0 1.500 4 2.700 9 2.700s9-1.200 9-2.700c0-1.100-1.800-2-4.500-2.500"/><path class="dt" d="M17.500 4.600c3.700.9 7 4 7 8.400 0 2.200-.7 4.200-1.900 6.200"/>',
 'note': '<path class="hd" pathLength="1" d="M4 8h18v13.500H12.500L7.500 26v-4.500H4z"/><path d="m4 8 3.500-3h18L22 8M25.500 5v13.500l-3.500 3"/><path class="dt" d="M8 12.700h10M8 16.700h6.500"/>',
 'girl': '<circle class="hd" pathLength="1" cx="16" cy="13" r="6.500"/><path d="M9.700 11.500c3.500.3 5.800-1 7-3.300 1 2 3 3.200 5.700 3.300M9.500 14.500c-2.700.5-3.800 2.800-3.500 6M22.500 14.500c2.700.5 3.800 2.800 3.500 6M8.500 27.500c.7-3.700 3.300-5.700 7.500-5.700s6.800 2 7.500 5.700"/><path class="dt" d="M13.700 15.600c1.300 1.300 3.300 1.300 4.600 0"/>',
 'boy': '<circle class="hd" pathLength="1" cx="16" cy="13" r="6.500"/><path d="M9.600 11.300c1-4 4-5.900 7.200-5.600 3 .2 5.300 2.200 5.700 5.300-3.700.3-6-.6-7.500-2.300-1.200 1.700-3 2.500-5.400 2.600zM8.500 27.500c.7-3.700 3.300-5.700 7.500-5.700s6.800 2 7.500 5.700"/><path class="dt" d="M13.700 15.600c1.300 1.300 3.300 1.300 4.600 0"/>',
 'open': '<path class="hd" pathLength="1" d="M18.500 5.500h8v8M13.500 26.500h-8v-8"/><path class="hd" pathLength="1" d="m26 6-8.500 8.500M6 26l8.500-8.500"/>'})
FIC = {'child': 'name', 'school': 'school', 'father': 'name', 'mother': 'name', 'guardian': 'family', 'phone': 'phone', 'phone2': 'phone', 'email': 'mail', 'area': 'pin', 'note': 'note'}
svg = lambda n: f'<svg viewBox="0 0 32 32" aria-hidden="true">{I2[n]}</svg>'
def b2(text, kind, icon, tag='button', extra=''): return f'<{tag} class="btn btn-{kind} btn-lg"{extra}><i class="b-ic">{svg(icon)}</i><span>{text}</span>{AR}</{tag}>'
def fld(i, label, attrs='', w=False, opt=False, area=False):
    o = ' <span class="opt">(optional)</span>' if opt else ''
    el = f'<textarea id="{i}" name="{i}" {attrs} aria-describedby="{i}-e"></textarea>' if area else f'<input id="{i}" name="{i}" {attrs} aria-describedby="{i}-e">'
    return f'<div class="f{" w" if w else ""}"><label for="{i}">{label}{o}</label><span class="in">{svg(FIC[i])}{el}</span><p class="err" id="{i}-e"></p></div>'
def pick(name, label, items): return f'<fieldset class="f w" id="{name}" aria-describedby="{name}-e"><legend>{label}</legend><div class="pick">' + ''.join(f'<label><input type="radio" name="{name}" value="{v}">{svg({"Girl": "girl", "Boy": "boy"}[v]) if v in ("Girl", "Boy") else ""}<span>{v}</span></label>' for v in items) + f'</div><p class="err" id="{name}-e"></p></fieldset>'
def cls(items): return ''.join(f'<label><input type="radio" name="class" value="{t}">{svg(i)}<span>{t}<small>{k}</small></span></label>' for t, k, i in items)
opts = lambda ph, L: f'<option value="">{ph}</option>' + ''.join(f'<option value="{v}">{t}</option>' for v, t in L)
MON = 'January February March April May June July August September October November December'.split()
STEPS = [('Your child', 'child'), ('Class', 'class'), ('Parents', 'family'), ('Contact details', 'phone'), ('Check and send', 'send')]
SC = ['pg:adm-blocks', 'pg:adm-puzzle', 'pg:adm-parents', 'pg:adm-parents', 'pg:adm-puzzle']
scenes = ''.join(re.sub(r'sizes="[^"]*"', 'sizes="100vw"', pic(n)).replace('<img', f'<img data-s="{",".join(str(i) for i, x in enumerate(SC) if x == n)}"{" class=on" if n == SC[0] else ""}', 1) for n in dict.fromkeys(SC))
form = f'''<form class="rg" id="form" method="post" novalidate>
<ol class="path" aria-label="Form steps">{"".join(f'<li><button type="button" aria-label="Step {i + 1}: {n}">{svg(k)}</button><span aria-hidden="true">{n.split()[-1].capitalize() if i != 3 else "Contact"}</span></li>' for i, (n, k) in enumerate(STEPS))}</ol>
<noscript><p class="hint">Please turn on JavaScript in your browser to complete this form.</p></noscript>
<section class="step on" data-step aria-labelledby="h0"><h2 id="h0" tabindex="-1">Tell us about your child</h2><p class="hint">Step 1 of 5. It takes about three minutes.</p><div class="rg-f">
{fld('child', 'Child’s full name', 'autocomplete="off" placeholder="As on the birth certificate" maxlength="80" required', w=True)}
<fieldset class="f w" id="dob" aria-describedby="dob-e"><legend>Date of birth</legend><div class="dob"><select name="dd" aria-label="Day">{opts('Day', [(i, i) for i in range(1, 32)])}</select><select name="mm" aria-label="Month">{opts('Month', [(i + 1, m) for i, m in enumerate(MON)])}</select><select name="yy" aria-label="Year">{opts('Year', [(y, y) for y in range(2026, 2013, -1)])}</select></div><p class="err" id="dob-e"></p></fieldset>
{pick('gender', 'Gender', ['Girl', 'Boy'])}{fld('school', 'Current school', 'autocomplete="off" maxlength="100"', w=True, opt=True)}</div></section>
<section class="step" data-step aria-labelledby="h1"><h2 id="h1" tabindex="-1">Choose a class</h2><p class="hint">Step 2 of 5. Pick the class you would like to register for.</p><p class="year"><span>Academic year</span><b>2027–28</b></p>
<fieldset id="class" aria-describedby="class-e"><legend class="vh">Class</legend><div class="cls"><div><p class="lab">Early Years</p>{cls([('Early Years 1', 'Pre-Nursery', 'rings'), ('Early Years 2', 'Nursery', 'cubes'), ('Early Years 3', 'Kindergarten', 'pencils')])}</div><div><p class="lab">Primary</p>{cls([('Primary 1', 'Grade 1', 'bridge'), ('Primary 2', 'Grade 2', 'globe')])}</div></div><p class="err" id="class-e"></p></fieldset></section>
<section class="step" data-step aria-labelledby="h2"><h2 id="h2" tabindex="-1">Parents or guardian</h2><p class="hint">Step 3 of 5. Fill in at least one name.</p><div class="rg-f">{fld('father', 'Father’s name', 'maxlength="80" autocomplete="off"', w=True)}{fld('mother', 'Mother’s name', 'maxlength="80" autocomplete="off"', w=True)}{fld('guardian', 'Guardian’s name', 'maxlength="80" autocomplete="off"', w=True, opt=True)}{pick('contact', 'Who should we contact?', ['Father', 'Mother', 'Guardian'])}</div></section>
<section class="step" data-step aria-labelledby="h3"><h2 id="h3" tabindex="-1">How can we reach you?</h2><p class="hint">Step 4 of 5. Our admissions team will use these to contact you.</p><div class="rg-f">{fld('phone', 'Phone or WhatsApp', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX" maxlength="20" required')}{fld('phone2', 'Second number', 'type="tel" inputmode="tel" autocomplete="off" placeholder="03XX XXXXXXX" maxlength="20"', opt=True)}{fld('email', 'Email address', 'type="email" inputmode="email" autocomplete="email" placeholder="name@email.com" maxlength="120" required', w=True)}{fld('area', 'Area you live in', 'autocomplete="off" placeholder="For example, North Karachi" maxlength="100"', w=True, opt=True)}{fld('note', 'Anything you would like to ask', 'maxlength="600" rows="2"', w=True, opt=True, area=True)}</div></section>
<section class="step" data-step aria-labelledby="h4"><h2 id="h4" tabindex="-1">Check and send</h2><p class="hint">Step 5 of 5. Please make sure everything is right.</p><dl class="sum" id="sum"></dl><p class="fee">{svg('phone')}<span><b>Fees:</b> our admissions team will contact you and take you through the fee structure.</span></p><label class="ok"><input type="checkbox" id="agree" aria-describedby="agree-e"><span>These details are correct, and The Clarus School may contact me about this admission.</span></label><p class="err" id="agree-e"></p></section>
<section class="step end-s" id="end" aria-labelledby="h5"><img class="em" src="/assets/v2/brand/mark.svg" alt="" width="104" height="104"><h2 id="h5" tabindex="-1"></h2><p id="end-p"></p><p class="ref" id="end-ref" hidden></p><dl class="sum print" id="sum2"></dl><div class="go" id="end-go"></div></section>
<div class="rg-n" id="nav">{b2('Back', 'glass', 'back', extra=' type="button" id="back" hidden')}{b2('Continue', 'key btn-key-light', 'class', extra=' type="button" id="nextb"')}</div>
<p class="err" id="send-e" role="alert"></p><p class="vh" id="live" aria-live="polite"></p><template id="icons">{"".join(f"<i data-n={k}>{svg(k)}</i>" for k in ("class", "family", "phone", "send", "print"))}</template></form>'''
G = [('adm-g-circle', 'The reading circle'), ('adm-play', 'Pre-Nursery room'), ('adm-hero', 'Curious from day one'), ('adm-g-books', 'The curved library wall'), ('adm-blocks', 'Learning by building'), ('adm-class', 'Primary classroom'), ('adm-puzzle', 'Solving it together'), ('adm-g-stage', 'The little theatre')]
POS = {'adm-hero': '84% 40%', 'adm-blocks': '20% 40%', 'adm-puzzle': '24% 50%'}
ROT = [-6, 4, -2.5, 5, -4, 3, -5, 4]; LIFT = [14, -8, 10, -12, 6, -6, 12, -4]
cards = ''.join(f'<button type="button" class="fcard" data-full="{src("pg:" + n)}" aria-label="Open picture: {c}" style="--x:{9 + k * 82 / (len(G) - 1):.2f}%;--r:{ROT[k]}deg;--y:{LIFT[k]}px;--z:{10 + k}"><span class="fcard-in"><img src="{src("pg:" + n, True)}" alt="{c}" width="600" height="800" loading="lazy" decoding="async" style="object-position:{POS.get(n, "50% 50%")}"><span class="fcard-o">{svg("open")}</span><span class="fcard-t">{c}</span></span></button>' for k, (n, c) in enumerate(G))
hero_img = pic('pg:adm-hero', eager=True).replace('sizes="(max-width:900px) 94vw, 50vw"', 'sizes="(max-width:760px) 60vw, 100vw"')
CH = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
body = f'''<section class="phero ad-hero" id="top"><div class="ph-bg" aria-hidden="true">{hero_img}</div>
<header class="ad-top wrap"><img src="/assets/v2/brand/logo-dark.svg" width="1720" height="920" alt="The Clarus School. Ignite. Illuminate. Inspire."></header>
<svg class="tw tw1" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2c1.600 9.400 8.600 16.400 18 18-9.400 1.600-16.400 8.600-18 18C18.400 28.600 11.400 21.600 2 20c9.400-1.600 16.400-8.600 18-18Z"/></svg><svg class="tw tw2" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2c1.600 9.400 8.600 16.400 18 18-9.400 1.600-16.400 8.600-18 18C18.400 28.600 11.400 21.600 2 20c9.400-1.600 16.400-8.600 18-18Z"/></svg><svg class="tw tw3" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2c1.600 9.400 8.600 16.400 18 18-9.400 1.600-16.400 8.600-18 18C18.400 28.600 11.400 21.600 2 20c9.400-1.600 16.400-8.600 18-18Z"/></svg><div class="wrap ph-in"><div class="ph-copy"><p class="scr ph-scr">north karachi</p><h1 class="ph-h"><span>Admissions</span> <span>open</span> <span class="hollow">2027–28</span></h1>
<p class="ph-p">Register for Pre-Nursery, Nursery, Kindergarten, Grade 1 or Grade 2 at The Clarus School, Sector 11-B. Admissions are open from 1 January 2027, and school opens in April.</p>
<div class="ph-btns">{b2('Register your child', 'key btn-key-light', 'form', 'a', ' href="#register"')}{b2('See the school', 'glass', 'eye', 'a', ' href="#gallery"')}</div></div></div></section>
<section class="rg-s" id="register" aria-label="Registration form"><div class="rg-bg" aria-hidden="true">{scenes}</div><div class="rg-w">{form}</div></section>
<section class="gal" id="gallery" aria-labelledby="gal-h"><svg class="tw tw4" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2c1.600 9.400 8.600 16.400 18 18-9.400 1.600-16.400 8.600-18 18C18.400 28.600 11.400 21.600 2 20c9.400-1.600 16.400-8.600 18-18Z"/></svg><svg class="tw tw5" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2c1.600 9.400 8.600 16.400 18 18-9.400 1.600-16.400 8.600-18 18C18.400 28.600 11.400 21.600 2 20c9.400-1.600 16.400-8.600 18-18Z"/></svg><div class="wrap gal-h"><div><p class="scr">take a look</p><h2 class="h2" id="gal-h">Inside <span class="hollow">Clarus.</span></h2></div><p class="sec-p">A first look at the spaces we are building. These are design concepts, and the campus is under construction now.</p></div><div class="fan">{cards}</div></section>
<div class="lbx" hidden role="dialog" aria-modal="true" aria-label="Picture"><figure><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""><figcaption><b></b><span></span></figcaption></figure><button type="button" class="lb-b lb-p" aria-label="Previous picture">{CH("m14.500 6-6 6 6 6")}</button><button type="button" class="lb-b lb-n" aria-label="Next picture">{CH("m9.500 6 6 6-6 6")}</button><button type="button" class="lb-b lb-x" aria-label="Close">{CH("M6.500 6.500l11 11M17.500 6.500l-11 11")}</button></div>'''
NX = (ROOT / 'src/nexlyr.html').read_text().strip()
STAR = lambda x, y, r: f'M{x} {y - r}Q{x + r * .16:.2f} {y - r * .16:.2f} {x + r} {y}Q{x + r * .16:.2f} {y + r * .16:.2f} {x} {y + r}Q{x - r * .16:.2f} {y + r * .16:.2f} {x - r} {y}Q{x - r * .16:.2f} {y - r * .16:.2f} {x} {y - r}Z'
# Modelled icons for the footer: lit from the top left, shaded sides, soft contact shadow
I3D = """<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="k-navy" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#6C82D6"/><stop offset=".38" stop-color="#2B3C8C"/><stop offset="1" stop-color="#111A45"/></radialGradient>
<linearGradient id="k-nav2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B4EA6"/><stop offset="1" stop-color="#192559"/></linearGradient>
<linearGradient id="k-amb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD48C"/><stop offset=".5" stop-color="#EBA546"/><stop offset="1" stop-color="#C87F22"/></linearGradient>
<linearGradient id="k-mist" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C4E0F5"/><stop offset="1" stop-color="#7FB0DA"/></linearGradient>
<linearGradient id="k-sage" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C6DACA"/><stop offset="1" stop-color="#8FB096"/></linearGradient>
<linearGradient id="k-ivo" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EADCCB"/></linearGradient>
<linearGradient id="k-rod" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E9BC9"/><stop offset=".4" stop-color="#F6F8FF"/><stop offset="1" stop-color="#5A679C"/></linearGradient>
<radialGradient id="k-sh"><stop offset="0" stop-color="#192559" stop-opacity=".42"/><stop offset="1" stop-color="#192559" stop-opacity="0"/></radialGradient></defs></svg>"""
def box(x, y, w, face, top, side, d=6):  # one toy block, seen from the front, top and right
    return f'<path d="M{x} {y}l{d} {-d * .7:.1f}h{w}l{-d} {d * .7:.1f}z" fill="{top}"/><path d="M{x + w} {y}l{d} {-d * .7:.1f}v{w}l{-d} {d * .7:.1f}z" fill="{side}"/><rect x="{x}" y="{y}" width="{w}" height="{w}" fill="{face}"/><path d="M{x + .6} {y + w - 1}V{y + .6}H{x + w - 1}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1"/><rect x="{x + 3}" y="{y + 3}" width="{w - 6}" height="{w - 6}" rx="1.6" fill="none" stroke="#192559" stroke-opacity=".16"/>'
D3 = {
 'pin': f"""<ellipse cx="34" cy="59" rx="28" ry="5" fill="url(#k-sh)"/>
<path d="M4 47v3.600l18 8 13-6 14 6.200 12-6.400v-3.600L49 55l-14-6-13 6z" fill="#B9A488"/>
<path d="M4 47l13-11 12 4.500-7 14.500z" fill="url(#k-ivo)"/><path d="M22 55l7-14.500L41 36l-6 13z" fill="#E4D5C1"/><path d="M35 49l6-13 11 4.200L49 55z" fill="url(#k-ivo)"/><path d="M49 55l3-14.800 6-2.700 3 11.300z" fill="#DCCBB4"/>
<path d="M7.500 46.500 13.800 41.200l6.700 2.600-2.300 6.900z" fill="url(#k-sage)"/><path d="M40 47.700l3-7.500 7 2.800-1.700 8.200z" fill="url(#k-mist)"/>
<path d="M12 50.500 27 44l14-4.500 16 4" fill="none" stroke="#fff" stroke-width="2.600"/><path d="M12 50.500 27 44l14-4.500 16 4" fill="none" stroke="#EBA546" stroke-width="1" stroke-dasharray="2.200 1.800"/>
<ellipse class="sh3" cx="32" cy="46.500" rx="7.500" ry="2.700" fill="#192559" fill-opacity=".34"/>
<g class="up"><path d="M32 46C24 35.500 17.500 28.500 17.500 19.200a14.500 14.500 0 0 1 29 0C46.500 28.500 40 35.500 32 46z" fill="url(#k-navy)"/><path d="M32 46c8-10.500 14.500-17.500 14.500-26.800 0-3.400-1.200-6.600-3.100-9 .9 10.300-3.400 22.300-11.400 35.800z" fill="#0B1233" fill-opacity=".45"/>
<circle cx="32" cy="19" r="9.300" fill="url(#k-amb)"/><circle cx="32" cy="19.500" r="7.500" fill="#A9681A" fill-opacity=".55"/><circle cx="32" cy="19" r="7.300" fill="url(#k-ivo)"/><path d="{STAR(32, 19, 5.4)}" fill="url(#k-amb)"/>
<path d="M20.600 17.500c.5-4.600 3.200-8 7.300-9.600" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.800" stroke-linecap="round"/></g>""",
 'date': f"""<ellipse class="sh3" cx="33" cy="59" rx="26" ry="4.600" fill="url(#k-sh)"/><g class="up">
<path d="M8 15l7-5h41l-7 5z" fill="#FFE0AB"/><path d="M49 15l7-5v41l-7 6z" fill="#C9B79D"/><path d="M49 15l7-5v11l-7 5z" fill="#B87320"/>
<path d="M49 53.500l7-5.600M49 50.500l7-5.400" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>
<path d="M8 25h41v29.500a2.500 2.500 0 0 1-2.500 2.500h-36A2.500 2.500 0 0 1 8 54.500z" fill="url(#k-ivo)"/><path d="M8 15h41v11H8z" fill="url(#k-amb)"/><path d="M8 26h41v1.800H8z" fill="#192559" fill-opacity=".13"/><path d="M8.600 25V15.600H48" fill="none" stroke="#fff" stroke-opacity=".65"/>
<g fill="#7A4A10" fill-opacity=".55"><ellipse cx="18" cy="19.500" rx="2.700" ry="2"/><ellipse cx="39" cy="19.500" rx="2.700" ry="2"/></g><g fill="none" stroke="url(#k-rod)" stroke-width="2.800" stroke-linecap="round"><path d="M18 19.500V9.200c0-3 4.600-3 4.600 0v1.400"/><path d="M39 19.500V9.200c0-3 4.600-3 4.600 0v1.400"/></g>
<path d="M21.500 37.800l7-4.800h3.700v17.800h3.600v3.500H22.200v-3.500h5.300V38.600l-4 2.500z" fill="url(#k-nav2)"/><path d="M42 47.500l5 9.500H33z" fill="none"/><path d="M49 45.500V54.500A2.500 2.500 0 0 1 46.500 57H37.500z" fill="#D9C7AE"/><path d="M37.500 57l2.500-9.200 9-2.300z" fill="#fff"/>
<path d="{STAR(15, 34, 3.6)}" fill="url(#k-amb)"/></g>""",
 'blocks': f"""<ellipse cx="33" cy="58.500" rx="29" ry="5" fill="url(#k-sh)"/>
{box(5, 34, 23, 'url(#k-mist)', '#E3F1FB', '#5F92BF')}{box(33, 34, 23, 'url(#k-sage)', '#E0ECE2', '#6E9076')}
<path d="M11 53l5.500-14.500h2L24 53h-3.400l-1-2.900h-4.700l-1 2.900zm4.700-5.500h3l-1.500-4.600z" fill="#192559"/>
<circle cx="44.500" cy="46" r="6" fill="none" stroke="#192559" stroke-width="2.600"/><circle cx="44.500" cy="46" r="1.700" fill="#192559"/>
<ellipse class="sh3" cx="32" cy="33.500" rx="13" ry="1.800" fill="#192559" fill-opacity=".3"/><g class="up">{box(19, 10, 23, 'url(#k-nav2)', '#7387D2', '#0E1740')}<path d="{STAR(30.5, 21.5, 7.6)}" fill="url(#k-amb)"/></g>"""}
fact = lambda k, v, l: f'<p class="fact"><svg viewBox="0 0 64 64" aria-hidden="true">{D3[k]}</svg><span><b>{v}</b><small>{l}</small></span></p>'
FT = f'''<footer class="ad-ft">{I3D}<div class="wrap"><div class="ft-bar"><div class="ft-top"><img class="ft-logo" src="/assets/v2/brand/logo.svg" width="1720" height="920" alt="The Clarus School" loading="lazy">{fact("pin", "Sector 11-B", "North Karachi, Karachi")}{fact("date", "1 January 2027", "Admissions open")}{fact("blocks", "Pre-Nursery to Grade 2", "Academic year 2027–28")}</div>
<div class="ft-end"><p>© The Clarus School</p><a class="nx" href="https://nexlyr.solutions" target="_blank" rel="noopener">{NX}<span><small>Designed and built by</small><b>NEXLYR</b></span><span class="nx-c">Connect</span></a></div></div></div></footer>'''
# One stylesheet for this page, joined from the V2 files, so it loads in one request and never changes other live pages
CSS = '\n'.join((ROOT / f'css/{c}.css').read_text() for c in ['v2', 'v2b', 'v2c', 'v2d', 'v2e', 'v2f', 'v2-pages', 'v2-admissions'])
(ROOT / 'css/admission-form.css').write_text(CSS)
SUPPORT_CSS = f'<link rel="stylesheet" href="/css/admission-form.css?v={V}">'
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{T}</title>
<meta name="description" content="{D}">
<meta name="robots" content="index, follow, max-image-preview:large">
<!-- The brand reveal is 1 January 2027: until then this line keeps the page out of Google, then it stops by itself. -->
<script>if(Date.now()<Date.parse('2027-01-01T00:00:00+05:00')){{var m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.append(m)}}</script>
<meta name="theme-color" content="#192559">
<script>document.documentElement.dataset.theme='light'</script>
<link rel="canonical" href="{PG}">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Clarus School"><meta property="og:locale" content="en_PK"><meta property="og:url" content="{PG}">
<meta property="og:title" content="{OT}"><meta property="og:description" content="{OD}">
<!-- One wide picture with everything that matters inside the middle square, so big cards and small square thumbnails both read. -->
<meta property="og:image" content="{OI}"><meta property="og:image:secure_url" content="{OI}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{OA}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{OT}"><meta name="twitter:description" content="{OD}"><meta name="twitter:image" content="{OI}"><meta name="twitter:image:alt" content="{OA}">
<link rel="icon" href="/assets/v2/brand/favicon-48.png" type="image/png" sizes="48x48"><link rel="icon" href="/assets/v2/brand/favicon.svg" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" href="/assets/v2/brand/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Clarus"><meta name="application-name" content="The Clarus School">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="preload" href="/fonts/v2/source-sans-3-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/jud5xim.css" media="print" onload="this.media='all'">
{SUPPORT_CSS}
<script type="application/ld+json">{json.dumps(LD, ensure_ascii=False)}</script>
</head>
<body class="v2 v2p" data-page="register">
<a class="skip" href="#register">Skip to the registration form</a>
{defs}
<main id="main">
{body}
</main>
{FT}
<script src="/js/school.js" defer></script><script src="/js/admissions.js?v={V}" defer></script>
</body>
</html>
'''
(ROOT / 'admission-form.html').write_text(page); print('admission-form.html', len(page))
