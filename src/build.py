# Builds every page from its template in src/.
# The navbar, footer, chat and logo shapes (src/nav.html, foot.html, chat.html, defs.html) are shared, so every page always matches.
# Inner pages (about, academics, life, admissions, contact, portal) also share src/head.html; their titles live in META below.
# Run from the repo root:  python3 src/build.py
from pathlib import Path
s = Path('src')

META = {
  'about':      ('About Clarus · Ignite Curiosity, Illuminate Possibilities',
                 'The Clarus School: our story, vision, mission, core values, the Clarus Way, our identity, leadership and campus.'),
  'academics':  ('Academics · Clarus EYES, Rise and Peak',
                 'Three steps, one journey: Clarus EYES (Montessori to KG), Clarus Rise (Class I to V) and Clarus Peak (Class VI to O Levels).'),
  'life':       ('Life at Clarus · Programs, Houses and Events',
                 'Robotics, Life Skills, Music, DEAR Time, Sports and Art, the four Clarus houses, the firefly and the events of the year.'),
  'admissions': ('Admissions · Book a Visit to Clarus',
                 'How to join The Clarus School: the steps, booking a campus visit and answers to the questions parents ask.'),
  'contact':    ('Contact · The Clarus School',
                 'Get in touch with The Clarus School, see open roles for teachers and staff, and find the parent portal.'),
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
