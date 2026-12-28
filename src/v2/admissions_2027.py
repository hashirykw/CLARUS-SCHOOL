"""Builds /admissions-2027-28 (admissions-2027-28.html at the root) in the Clarus V2 design. Run: python3 src/v2/admissions_2027.py"""
import json, re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from parts import *
V = '8'; U = 'https://www.theclarusschool.org.pk'; PG = U + '/admissions-2027-28'
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', (ROOT / 'v2/index.html').read_text(), re.S)[0]
T = 'Admissions Open 2027–28 | The Clarus School, North Karachi'
D = 'Register at The Clarus School, North Karachi. Admissions open 1 January 2027 for Playgroup, Nursery, Kindergarten, Grade 1 and Grade 2, session 2027–28.'
FAQ = [
 ('Which classes are open for 2027–28?', 'Early Years 1 (Playgroup), Early Years 2 (Nursery), Early Years 3 (Kindergarten), Primary 1 (Grade 1) and Primary 2 (Grade 2).'),
 ('When do admissions open and when does school start?', 'Admissions are open from 1 January 2027 for the academic year 2027–28. The Clarus School opens in April 2027.'),
 ('Which curriculum does The Clarus School follow?', 'Our teaching is informed by the Cambridge learning pathway, with learning that is student-centred, inclusive and personal to each child. Our long-term vision is to grow towards O Levels. Those later stages are not offered yet.'),
 ('Where is The Clarus School?', 'The Clarus School is in Sector 11-B, North Karachi, Karachi.'),
 ('What are the fees?', 'Our admissions team will contact you and take you through the fee structure for the class you have chosen.'),
 ('I have more than one child. How do I register them?', 'Please complete one form for each child.'),
 ('How will you use our details?', 'Only to contact you about your child’s admission to The Clarus School.')]
LD = {'@context': 'https://schema.org', '@graph': [
 {'@type': ['School', 'Preschool'], '@id': U + '/#school', 'name': 'The Clarus School', 'slogan': 'Ignite. Illuminate. Inspire.', 'url': U + '/', 'logo': U + '/assets/icon-512.png', 'image': U + '/assets/v2/og/admissions-2027.jpg', 'address': {'@type': 'PostalAddress', 'streetAddress': 'Sector 11-B, North Karachi', 'addressLocality': 'Karachi', 'addressRegion': 'Sindh', 'addressCountry': 'PK'}, 'areaServed': ['North Karachi', 'Karachi']},
 {'@type': 'WebPage', '@id': PG, 'url': PG, 'name': T, 'description': D, 'inLanguage': 'en', 'about': {'@id': U + '/#school'}, 'primaryImageOfPage': U + '/assets/v2/og/admissions-2027.jpg', 'potentialAction': {'@type': 'RegisterAction', 'name': 'Register for admission 2027–28', 'target': PG + '#register'}},
 {'@type': 'FAQPage', '@id': PG + '#faq', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}]}
svg = lambda n: f'<svg viewBox="0 0 48 48" aria-hidden="true">{ICON[n]}</svg>'
def fld(i, label, attrs='', w=False, opt=False, area=False):
    o = ' <span class="opt">(optional)</span>' if opt else ''
    el = f'<textarea id="{i}" name="{i}" {attrs} aria-describedby="{i}-e"></textarea>' if area else f'<input id="{i}" name="{i}" {attrs} aria-describedby="{i}-e">'
    return f'<div class="f{" w" if w else ""}"><label for="{i}">{label}{o}</label>{el}<p class="err" id="{i}-e"></p></div>'
def pick(name, label, items): return f'<fieldset class="f w" id="{name}" aria-describedby="{name}-e"><legend>{label}</legend><div class="pick">' + ''.join(f'<label><input type="radio" name="{name}" value="{v}"><span>{v}</span></label>' for v in items) + f'</div><p class="err" id="{name}-e"></p></fieldset>'
def cls(items): return ''.join(f'<label><input type="radio" name="class" value="{t}">{svg(i)}<span>{t}<small>{k}</small></span></label>' for t, k, i in items)
opts = lambda ph, L: f'<option value="">{ph}</option>' + ''.join(f'<option value="{v}">{t}</option>' for v, t in L)
MON = 'January February March April May June July August September October November December'.split()
STEPS = [('Your child', 'heart'), ('Class', 'book'), ('Parents', 'people'), ('Contact details', 'chat'), ('Check and send', 'check')]
SC = ['pg:adm-blocks', 'pg:adm-puzzle', 'pg:adm-parents', 'pg:adm-parents', 'pg:adm-puzzle']
scenes = ''.join(re.sub(r'sizes="[^"]*"', 'sizes="100vw"', pic(n)).replace('<img', f'<img data-s="{",".join(str(i) for i, x in enumerate(SC) if x == n)}"{" class=on" if n == SC[0] else ""}', 1) for n in dict.fromkeys(SC))
form = f'''<form class="rg" id="form" method="post" novalidate>
<ol class="path" aria-label="Form steps">{"".join(f'<li><button type="button" aria-label="Step {i + 1}: {n}">{svg(k)}</button></li>' for i, (n, k) in enumerate(STEPS))}</ol>
<noscript><p class="hint">Please turn on JavaScript in your browser to complete this form.</p></noscript>
<section class="step on" data-step aria-labelledby="h0"><h2 id="h0" tabindex="-1">Tell us about your child</h2><p class="hint">Step 1 of 5. It takes about three minutes.</p><div class="rg-f">
{fld('child', 'Child’s full name', 'autocomplete="off" placeholder="As on the birth certificate" maxlength="80" required', w=True)}
<fieldset class="f w" id="dob" aria-describedby="dob-e"><legend>Date of birth</legend><div class="dob"><select name="dd" aria-label="Day">{opts('Day', [(i, i) for i in range(1, 32)])}</select><select name="mm" aria-label="Month">{opts('Month', [(i + 1, m) for i, m in enumerate(MON)])}</select><select name="yy" aria-label="Year">{opts('Year', [(y, y) for y in range(2026, 2013, -1)])}</select></div><p class="err" id="dob-e"></p></fieldset>
{pick('gender', 'Gender', ['Girl', 'Boy'])}{fld('school', 'Current school', 'autocomplete="off" maxlength="100"', w=True, opt=True)}</div></section>
<section class="step" data-step aria-labelledby="h1"><h2 id="h1" tabindex="-1">Choose a class</h2><p class="hint">Step 2 of 5. Pick the class you would like to register for.</p><p class="year"><span>Academic year</span><b>2027–28</b></p>
<fieldset id="class" aria-describedby="class-e"><legend class="vh">Class</legend><div class="cls"><div><p class="lab">Early Years</p>{cls([('Early Years 1', 'Playgroup', 'hand'), ('Early Years 2', 'Nursery', 'blocks'), ('Early Years 3', 'Kindergarten', 'star')])}</div><div><p class="lab">Primary</p>{cls([('Primary 1', 'Grade 1', 'pen'), ('Primary 2', 'Grade 2', 'compass')])}</div></div><p class="err" id="class-e"></p></fieldset></section>
<section class="step" data-step aria-labelledby="h2"><h2 id="h2" tabindex="-1">Parents or guardian</h2><p class="hint">Step 3 of 5. Fill in at least one name.</p><div class="rg-f">{fld('father', 'Father’s name', 'maxlength="80" autocomplete="off"', w=True)}{fld('mother', 'Mother’s name', 'maxlength="80" autocomplete="off"', w=True)}{fld('guardian', 'Guardian’s name', 'maxlength="80" autocomplete="off"', w=True, opt=True)}{pick('contact', 'Who should we contact?', ['Father', 'Mother', 'Guardian'])}</div></section>
<section class="step" data-step aria-labelledby="h3"><h2 id="h3" tabindex="-1">How can we reach you?</h2><p class="hint">Step 4 of 5. Our admissions team will use these to contact you.</p><div class="rg-f">{fld('phone', 'Phone or WhatsApp', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="03XX XXXXXXX" maxlength="20" required')}{fld('phone2', 'Second number', 'type="tel" inputmode="tel" autocomplete="off" placeholder="03XX XXXXXXX" maxlength="20"', opt=True)}{fld('email', 'Email address', 'type="email" inputmode="email" autocomplete="email" placeholder="name@email.com" maxlength="120" required', w=True)}{fld('area', 'Area you live in', 'autocomplete="off" placeholder="For example, North Karachi" maxlength="100"', w=True, opt=True)}{fld('note', 'Anything you would like to ask', 'maxlength="600" rows="2"', w=True, opt=True, area=True)}</div></section>
<section class="step" data-step aria-labelledby="h4"><h2 id="h4" tabindex="-1">Check and send</h2><p class="hint">Step 5 of 5. Please make sure everything is right.</p><dl class="sum" id="sum"></dl><p class="fee">{svg('chat')}<span><b>Fees:</b> our admissions team will contact you and take you through the fee structure.</span></p><label class="ok"><input type="checkbox" id="agree" aria-describedby="agree-e"><span>These details are correct, and The Clarus School may contact me about this admission.</span></label><p class="err" id="agree-e"></p></section>
<section class="step end-s" id="end" aria-labelledby="h5"><img class="em" src="/assets/v2/brand/mark.svg" alt="" width="104" height="104"><h2 id="h5" tabindex="-1"></h2><p id="end-p"></p><p class="ref" id="end-ref" hidden></p><dl class="sum print" id="sum2"></dl><div class="go" id="end-go"></div></section>
<div class="rg-n" id="nav"><button class="btn btn-glass btn-lg" type="button" id="back" hidden><span>Back</span></button><button class="btn btn-light btn-lg" type="button" id="nextb"><span>Continue</span>{AR}</button></div>
<p class="err" id="send-e" role="alert"></p><p class="vh" id="live" aria-live="polite"></p></form>'''
def tl(items, c): return f'<ul class="tis {c}">' + ''.join(f'<li class="ti rv"><div>{ic(i)}<b>{t}<small>{k}</small></b><p>{p}</p></div></li>' for i, t, k, p in items) + '</ul>'
hero_img = pic('pg:adm-hero', eager=True).replace('sizes="(max-width:900px) 94vw, 50vw"', 'sizes="100vw"')
body = f'''<section class="phero ad-hero" id="top"><div class="ph-bg" aria-hidden="true">{hero_img}</div>
<div class="wrap ph-in"><div class="ph-copy"><p class="scr ph-scr">north karachi</p><h1 class="ph-h"><span>Admissions</span> <span>open</span> <span class="hollow">2027–28</span></h1>
<p class="ph-p">Register your child at The Clarus School, North Karachi. Admissions are open from 1 January 2027 for Playgroup, Nursery, Kindergarten, Grade 1 and Grade 2.</p>
<div class="ph-btns">{btn('Register your child', '#register', 'key', 'book')}</div>
<dl class="ph-facts"><div><dt>Campus</dt><dd>Sector 11-B, North Karachi</dd></div><div><dt>School opens</dt><dd>April 2027</dd></div></dl></div></div>
<nav class="ph-sub" aria-label="On this page"><ul class="wrap"><li><a href="#register">Registration form</a></li><li><a href="#classes">Classes</a></li><li><a href="#campus">The campus</a></li><li><a href="#next">What happens next</a></li><li><a href="#questions">Questions</a></li></ul></nav></section>
<section class="rg-s" id="register" aria-label="Registration form"><div class="rg-bg" aria-hidden="true">{scenes}</div><div class="rg-w">{form}</div></section>
''' + sec(head('early years and primary', 'Five classes,', 'open now.') + tl([
 ('hand', 'Early Years 1', 'Playgroup', 'Sensory exploration, first language skills and guided play, with nurturing care.'),
 ('blocks', 'Early Years 2', 'Nursery', 'Independence, social skills and early literacy and numeracy through purposeful play.'),
 ('star', 'Early Years 3', 'Kindergarten', 'School readiness, critical thinking, working together and confident self-expression.'),
 ('pen', 'Primary 1', 'Grade 1', 'English, mathematics, science, Urdu and Islamiyat, taught through questions, projects and practice.'),
 ('compass', 'Primary 2', 'Grade 2', 'The same strong subjects, with global awareness, digital literacy and creative and physical development.')], 'c5'), id_='classes') \
+ sec(head('the campus', 'A floor for', 'every stage.') + f'<figure class="room rv">{re.sub(chr(115) + "izes=" + chr(34) + "[^" + chr(34) + "]*" + chr(34), "sizes=" + chr(34) + "(max-width:1360px) 94vw, 1280px" + chr(34), pic("pg:adm-room", "Design concept of the early years reading room at The Clarus School, with curved bookshelves, navy and ivory floor seating and a small wooden stage"))}<figcaption>Design concept for the ground floor. The campus is being built now.</figcaption></figure>' + tl([
 ('blocks', 'Ground floor', 'Early Years 1, 2 and 3', 'Classrooms for Playgroup, Nursery and Kindergarten.'),
 ('book', 'First floor', 'Primary 1 and 2', 'Classrooms for Grade 1 and Grade 2.'),
 ('play', 'Top floor', 'Everyone together', 'Assembly, gatherings and playtime.')], 'c3'), 'alt', 'campus') \
+ steps('after you register', 'What happens', 'next.', 'Our admissions team guides you from here.', [('We contact you', 'First', 'Our admissions team will call or message the number you gave us.'), ('Fees and documents', 'Then', 'You will hear about the fee structure, the documents to bring and anything you asked in the form.'), ('Your child begins', 'April 2027', 'The Clarus School opens its doors for the 2027–28 academic year.')], 'pg:adm-parents', 'A mother and her young son reading a picture book together', id_='next') \
+ sec(head('answers for families', 'Common', 'questions.') + faq(FAQ), 'alt', 'questions')
SUPPORT_CSS = ''.join(f'<link rel="stylesheet" href="/css/{c}.css?v={V}">' for c in ['v2', 'v2b', 'v2c', 'v2d', 'v2e', 'v2f', 'v2-pages', 'v2-admissions'])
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
<script>(function(){{var t;try{{t=localStorage.getItem('clarus-theme')}}catch(e){{}}if(t!=='dark')t='light';var d=document.documentElement;d.dataset.theme=t;d.classList.add('js')}})()</script>
<link rel="canonical" href="{PG}">
<meta property="og:type" content="website"><meta property="og:site_name" content="The Clarus School"><meta property="og:locale" content="en_PK"><meta property="og:url" content="{PG}">
<meta property="og:title" content="Admissions open 2027–28 · The Clarus School"><meta property="og:description" content="{D}">
<meta property="og:image" content="{U}/assets/v2/og/admissions-2027.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Admissions open 2027–28 at The Clarus School, North Karachi">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/v2/brand/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/v2/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="preload" href="/fonts/v2/source-sans-3-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/jud5xim.css" media="print" onload="this.media='all'">
{SUPPORT_CSS}
<script type="application/ld+json">{json.dumps(LD, ensure_ascii=False)}</script>
</head>
<body class="v2 v2p" data-page="register">
<a class="skip" href="#register">Skip to the registration form</a>
<div class="sbar" aria-hidden="true"><i class="sbar-t"><b></b></i></div>
{defs}
{nav('admissions').replace(' aria-current="page"', '').replace(' aria-current=page', '')}
<main id="main">
{body}
</main>
{foot()}
<script src="/vendor/gsap/gsap.min.js"></script><script src="/vendor/gsap/ScrollTrigger.min.js"></script><script src="/vendor/lenis/lenis.min.js"></script>
<script src="/js/school.js"></script><script src="/js/sfx3.js"></script><script src="/js/prefs.js"></script><script src="/js/v2-nav.js?v={V}"></script><script src="/js/v2-pages.js?v={V}"></script><script src="/js/admissions.js?v={V}"></script>
</body>
</html>
'''
(ROOT / 'admissions-2027-28.html').write_text(page); print('admissions-2027-28.html', len(page))
