# Builds every page from its template in src/.
# The navbar, footer, chat and logo shapes (src/nav.html, foot.html, chat.html, defs.html) are shared, so every page always matches.
# Inner pages (about, academics, life, admissions, contact, portal) also share src/head.html; their titles live in META below.
# Run from the repo root:  python3 src/build.py
from pathlib import Path
s = Path('src')

META = {
  'about':      ('About Us · The Clarus School',
                 'The story, vision, mission and core values of The Clarus School, the Clarus Way, our identity, leadership and campus.'),
  'academics':  ('Academics · Clarus EYES, Rise and Peak · The Clarus School',
                 'Three steps, one journey: Clarus EYES (Montessori to KG), Clarus Rise (Class I to V) and Clarus Peak (Class VI to O Levels and Matric), with Cambridge, AKU-EB and Jolly Phonics.'),
  'life':       ('Life at Clarus · Programmes, Houses and Events',
                 'Robotics, Life Skills, Music, DEAR Time, Sports and Art, the four Clarus houses, our firefly mascot and the school calendar.'),
  'admissions': ('Admissions 2026 · The Clarus School',
                 'Admissions for 2026 are open for Nursery, KG, Class 1 and Class 2. The admission process, required documents, campus visits and FAQs.'),
  'contact':    ('Contact · The Clarus School',
                 'Contact The Clarus School for admissions and campus visits, view career opportunities, and access the parent portal.'),
  'campus':     ('Campus & Facilities · The Clarus School',
                 'The Clarus campuses and learning spaces: classrooms, the Digital Library, the Life Skills Lounge, reception and the ground-floor plan.'),
  'news':       ('News & Events · The Clarus School',
                 'Announcements from The Clarus School and the school calendar for the 2026 session.'),
  'privacy':    ('Privacy & Cookies · The Clarus School',
                 'How The Clarus School website handles your information and uses cookies, and how to change your choices.'),
  'portal':     ('Parent & Student Portal · The Clarus School',
                 'The Clarus parent and student portal opens with the first term.'),
}

def part(name):
    f = s / (name.lower() + '.html')
    return f.read_text() if f.exists() else ''

head = part('HEAD')
pages = ['index', 'junior'] + list(META)
for name in pages:
    src = s / (name + '.template.html')
    if not src.exists():
        continue
    t = src.read_text()
    if name in META:
        title, desc = META[name]
        h = head.replace('{{TITLE}}', title).replace('{{DESC}}', desc).replace('{{PATH}}', name)
        t = t.replace('{{HEAD}}', h)
    for k in ['NAV', 'FOOT', 'CHAT', 'DEFS', 'NEXLYR', 'CLOUDS']:
        t = t.replace('{{%s}}' % k, part(k))
    Path(name + '.html').write_text(t)
    print(name + '.html built,', len(t), 'bytes')
