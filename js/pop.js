/* pop.js — every card on every page opens a pop-up with more about it.
 * Cards are found by the CARDS selectors below. The pop-up shows the card's own label, icon, title and text,
 * plus the extra detail in MORE (keyed by the card's title, lower case). Edit MORE to change what a pop-up says.
 * Buttons with data-pop="key" open MORE[key] directly. Esc, the close button or a click outside closes it. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const VISIT = { label: 'Book a visit', href: '/admissions#visit' };

const MORE = {
  /* the Clarus Way */
  'way-spark': { k: 'The Clarus Way · 01', t: 'Spark', p: ['Ignite curiosity. Inspire the desire to discover.', 'Every lesson begins with something worth wondering about: an object on the table, a picture, a question with no easy answer. Children learn best when they want to know.'], list: ['A question or puzzle opens each lesson', 'Children are encouraged to ask "why?" and "what if?"', 'Wonder walls collect the class\'s questions'], link: { label: 'Read the Clarus Way', href: '/about#way' } },
  'way-discover': { k: 'The Clarus Way · 02', t: 'Discover', p: ['Explore knowledge. Question, investigate and understand.', 'Children find answers by doing: handling materials, testing ideas, reading, building and talking it through with others.'], list: ['Hands-on materials before worksheets', 'Experiments, projects and group work', 'Time to try, get it wrong and try again'], link: { label: 'Read the Clarus Way', href: '/about#way' } },
  'way-illuminate': { k: 'The Clarus Way · 03', t: 'Illuminate', p: ['Create clarity. Turn learning into understanding.', 'Teachers check understanding often and explain clearly, so that what a child has discovered becomes something they truly understand.'], list: ['Short, frequent checks for understanding', 'Clear explanations and worked examples', 'No child left guessing'], link: { label: 'Read the Clarus Way', href: '/about#way' } },
  'way-shine': { k: 'The Clarus Way · 04', t: 'Shine', p: ['Unlock possibilities. Grow with confidence and purpose.', 'Children show what they have learnt: they present, explain, perform and celebrate their progress, and grow the confidence to take on the next challenge.'], list: ['Presentations, show and tell, and performances', 'Progress celebrated, not only marks', 'Every child given a moment to shine'], link: { label: 'Read the Clarus Way', href: '/about#way' } },
  'spark': '@way-spark', 'discover': '@way-discover', 'illuminate': '@way-illuminate', 'shine': '@way-shine',

  /* core values */
  'curiosity': { p: ['Curiosity is where all learning starts. At Clarus, questions are welcomed, not hurried past.'], list: ['Lessons open with a question to explore', 'Wonder walls and question boxes in every class', 'Time for children to follow their own interests'] },
  'clarity': { p: ['Clarus means clear. We want every child to understand, not just remember.'], list: ['Clear explanations, one step at a time', 'Frequent, friendly checks for understanding', 'Learning linked to real life'] },
  'creativity': { p: ['Imagination is a skill. Children at Clarus make, build, draw, write and perform.'], list: ['Art, music and drama every week', 'Robotics and design challenges', 'Open-ended projects with more than one right answer'] },
  'confidence': { p: ['Confident children speak up, try new things and keep going when something is hard.'], list: ['Show and tell, presentations and class assemblies', 'Mistakes treated as part of learning', 'Every child given a role and a voice'] },
  'compassion': { p: ['Kindness is taught and practised: in how children treat each other, and in how they care for their community.'], list: ['Circle time and emotional learning', 'Clarus Cares charity and community projects', 'Respect, inclusion and good manners every day'] },
  'excellence': { p: ['Excellence at Clarus means each child doing their personal best, and then a little better.'], list: ['High expectations, with support to reach them', 'Progress shared with parents every term', 'Effort and improvement recognised as much as results'] },

  /* vision and mission */
  'illuminate a world of possibilities.': { k: 'Our vision', p: ['Our vision is to create a generation that does not simply follow the light, but learns to become a light for others.'], link: { label: 'Our core values', href: '/about#values' } },
  'ignite the natural curiosity of every child.': { k: 'Our mission', list: ['Encouraging curiosity, exploration and independent thinking', 'Making learning meaningful, engaging and relevant to real life', 'Developing confidence, communication and problem-solving skills', 'Nurturing emotional intelligence, empathy and integrity', 'Integrating technology and innovation into purposeful learning', 'Recognising individual strengths and celebrating every learner\'s progress', 'Preparing children to thrive in an ever-changing world'] },

  /* steps */
  'clarus eyes': { k: 'Step one · Montessori to KG', p: ['Clarus EYES is the early years: Montessori, Nursery and KG. Children learn through play, phonics, stories, songs and hands-on Montessori materials, in calm, bright rooms built for small hands.'], list: ['Jolly Phonics for early reading and writing', 'Montessori materials for number, order and focus', 'Fine and gross motor skills, practical life and good manners', 'Story corners, floor seating and the life skills lounge'], link: { label: 'Explore Clarus EYES', href: '/academics#eyes' }, link2: { label: 'Walk the rooms in 3D', href: '/junior' } },
  'clarus rise': { k: 'Step two · Class I to V', p: ['Clarus Rise is the primary years. Reading, writing and maths become strong and confident, and children begin to see how ideas connect, alongside robotics, music, sport and life skills.'], list: ['English, Urdu and Maths, taught in small steps', 'Science, the world around us, Islamiyat and values', 'Daily DEAR Time', 'Robotics with LEGO and VEX kits'], link: { label: 'Explore Clarus Rise', href: '/academics#rise' } },
  'clarus peak': { k: 'Step three · Class VI to O Levels', p: ['Clarus Peak is the secondary years. Subjects deepen, teachers specialise, and students prepare for Cambridge O Levels or Matric through the Aga Khan University Examination Board.', 'Clarus Peak opens year by year as the first students reach it.'], link: { label: 'Explore Clarus Peak', href: '/academics#peak' } },

  /* associations */
  'cambridge': { t: 'Cambridge', k: 'Association', img: '/assets/partners/cambridge.webp', p: ['Cambridge qualifications are recognised by universities and employers around the world. The Cambridge pathway leads Clarus students to O Levels.'], link: { label: 'Academics', href: '/academics#associations' } },
  'aga khan university examination board': { t: 'Aga Khan University Examination Board', k: 'Association', img: '/assets/partners/aku.webp', p: ['The Aga Khan University Examination Board offers the national SSC (Matric) qualification, known for testing understanding rather than memory.'], link: { label: 'Academics', href: '/academics#associations' } },
  'jolly phonics': { t: 'Jolly Phonics', k: 'Association', img: '/assets/partners/jolly-phonics.webp', p: ['Jolly Phonics teaches the 42 letter sounds through actions, songs and stories, so children start reading and writing early and with joy. It is used across Clarus EYES.'], link: { label: 'Clarus EYES', href: '/academics#eyes' } },

  /* programs */
  'robotics': { t: 'Robotics', k: 'Programme', p: ['Children design, build and program their own machines, learning to test an idea, fix it and try again. Robotics builds problem-solving, patience and teamwork.'], list: ['LEGO kits for younger children', 'VEX Robotics as students grow', 'Build challenges and showcase days'], imgs: ['/assets/partners/lego-education.webp', '/assets/partners/vex-robotics.webp'], link: { label: 'Life at Clarus', href: '/life#programs' } },
  'life skills': { k: 'Programme', p: ['Practical skills for everyday life, practised in the life skills lounge with its communication corner, blocks corner and role-play kitchen.'], list: ['Speaking up and listening', 'Sharing, tidying and taking turns', 'Saving, shopping and caring for others'] },
  'music': { k: 'Programme', p: ['Rhythm, songs and first instruments. Music builds listening, memory, concentration and the joy of making something together.'], list: ['Singing and rhythm games in the early years', 'Simple instruments in Clarus Rise', 'Performances at the Annual Show'] },
  'dear time': { k: 'Programme', p: ['Drop Everything And Read: once a day, the whole school stops and reads. Children choose their own books, in English and Urdu, from picture books to chapter books.'], list: ['Every day, for everyone, including teachers', 'A shelf for every reading level in the digital library', 'Reading Week once a year'], link: { label: 'More about DEAR Time', href: '/life#dear' } },
  'sports': { k: 'Programme', p: ['Movement every day, team games, and Sports Day, with the four houses keeping the competition friendly.'], list: ['Daily movement and play', 'Team games and coordination', 'House competitions and Sports Day'] },
  'art & craft': { k: 'Programme', p: ['Painting, clay, craft and Colour Day: creating by hand, and taking pride in the result.'], list: ['Weekly art and craft', 'Colour Day every year', 'Work displayed around the school'] },
  'montessori': { k: 'Programme', p: ['In Clarus EYES, Montessori materials build order, focus, independence and a feel for number and shape, used with care and in sequence.'], link: { label: 'Clarus EYES', href: '/academics#eyes' } },
  'four houses': { k: 'The houses', p: ['Every child joins one of four houses on their first day: Luma, Nova, Sophia or Solar. Houses compete in sport, reading and events throughout the year.'], link: { label: 'Meet the houses', href: '/life#houses' } },

  /* clubs */
  'clarus stage': { k: 'Club', p: ['Drama, recitation, debate and the Annual Show. Speaking in front of others builds confidence that lasts a lifetime.'] },
  'clarus steam': { k: 'Club', p: ['Science, technology, engineering, art and maths: experiments, robotics challenges and making things that work.'] },
  'book club': { k: 'Club', p: ['Reading circles, author days and book swaps, building a lifelong love of reading.'] },
  'clarus cares': { k: 'Club', p: ['Charity drives, gardening, recycling and visits that teach children to care for others and give back to their community.'] },

  /* events */
  'welcome day': { k: 'The year at Clarus', p: ['The first day of the year: new friends, a tour of the classroom, and every new child finds out which house they belong to.'] },
  'independence day': { k: '14 August', p: ['Green and white, national songs, flags and the anthem sung together as one school.'] },
  'science week': { k: 'The year at Clarus', p: ['A week of hands-on experiments, from floating and sinking to growing seeds in the classroom, that turn questions into discoveries.'] },
  'reading week': { k: 'The year at Clarus', p: ['Author days, book swaps, dress-up as a favourite character, and DEAR Time stretched across the week.'] },
  'eid milan & milad': { k: 'The year at Clarus', p: ['Celebrating Eid and the Prophet\'s birthday together: stories, naats, greetings and sharing as one school family.'] },
  'sports day': { k: 'The year at Clarus', p: ['Races, relays and house competitions that celebrate effort and teamwork. Families are warmly invited to attend.'] },
  'colour day': { k: 'The year at Clarus', p: ['A celebration of colour through painting, craft and creative play, with every class dressed in its own colour.'] },
  'annual show': { k: 'The year at Clarus', p: ['Every class performs on stage, with songs, short plays and recitations, before an audience of families and friends.'] },

  /* admissions */
  'enquire': { k: 'Admission process · 01', p: ['Complete the visit request form or contact the school. Our Admissions Office will respond promptly to arrange a visit.'], link: { label: 'Book a visit', href: '/admissions#visit' } },
  'visit the campus': { k: 'Admission process · 02', p: ['Tour the classrooms, the Digital Library and the Life Skills Lounge, and meet the admissions team.'], link: { label: 'See the campus plan', href: '/about#campus' } },
  'registration form': { k: 'Admission process · 03', p: ['Complete the registration form and submit it with the documents listed on the admissions page.'], link: { label: 'Documents to bring', href: '/admissions#documents' } },
  'meet and greet': { k: 'Admission process · 04', p: ['An informal interaction with your child, so that they can be placed in the class best suited to their readiness.'] },
  'welcome to clarus': { k: 'Admission process · 05', p: ['Admission is confirmed, and your family receives the house allocation, uniform details and the first-day plan.'] },

  /* the classes (staircase) */
  'nursery': { k: 'Clarus EYES · Open 2026', p: ['Where it all begins. Play, songs, stories and first friends, with Jolly Phonics and Montessori materials, in a gentle first year of school.'], list: ['Letter sounds through actions and songs', 'Hands-on Montessori materials', 'Story corner, floor time and outdoor play'], link: { label: 'Clarus EYES', href: '/academics#eyes' }, link2: { label: 'See the room in 3D', href: '/junior' } },
  'kg': { k: 'Clarus EYES · Open 2026', p: ['Letters, sounds and numbers come alive through picture books, rhymes and plenty of hands-on play, getting children ready for Class 1.'], list: ['Blending sounds into first words', 'Counting, shapes and patterns', 'Practical life: tidying, pouring, buttoning'], link: { label: 'Clarus EYES', href: '/academics#eyes' } },
  'class 1': { k: 'Clarus Rise · Open 2026', p: ['First real reading and writing, number work, and small experiments that turn "why?" into "let me try".'], list: ['Reading and writing with confidence', 'Number work and early maths', 'Robotics, music and DEAR Time begin'], link: { label: 'Clarus Rise', href: '/academics#rise' } },
  'class 2': { k: 'Clarus Rise · Open 2026', p: ['Confident readers start working in teams, presenting ideas and exploring the wider world. Class 2 is the highest class open in 2026.'], list: ['Thinking, speaking and sharing ideas', 'Team projects and presentations', 'Science and the world around us'], link: { label: 'Clarus Rise', href: '/academics#rise' } },
  'classes 3–5': { k: 'Clarus Rise · Planned', p: ['Classes 3, 4 and 5 complete Clarus Rise. Each opens a year at a time, as the first Clarus students move up.'], link: { label: 'Clarus Rise', href: '/academics#rise' } },
  'classes 6–8': { k: 'Clarus Peak · Planned', p: ['Classes 6, 7 and 8 begin Clarus Peak: specialist subject teachers, deeper study and independent projects.'], link: { label: 'Clarus Peak', href: '/academics#peak' } },
  'o levels': '@o levels & matric',
  'submit an enquiry': { k: 'Admissions · 01', p: ['Share your details in the enquiry form and our Admissions Office will contact you to arrange a visit at a convenient time.'], link: { label: 'Admission process', href: '/admissions#process' } },
  
  'confirm admission': { k: 'Admissions · 03', p: ['Complete the registration form with your documents, and the school confirms your child\'s place, class and house.'], link: { label: 'Documents to bring', href: '/admissions#documents' } },

  /* how Clarus grows */
  'clarus opens': { k: '2026', p: ['The Clarus School opens with Nursery, KG, Class 1 and Class 2. Nursery and KG are Clarus EYES; Class 1 and Class 2 are the first classes of Clarus Rise.'], link: { label: 'Book a visit', href: '/admissions#visit' } },
  'one more class': { k: 'Every year', p: ['Each year, as the first students move up, Clarus opens the next class, so every class is ready before its children arrive.'] },
  'o levels & matric': { k: 'The summit', p: ['The staircase leads to Cambridge O Levels and Matric through the Aga Khan University Examination Board, where the first Clarus students will sit their final papers.'], link: { label: 'Clarus Peak', href: '/academics#peak' } },

  /* identity */
  'the firefly': { k: 'Our mascot', p: ['A firefly, or jugnu, carries its own light. It represents the spark of curiosity Clarus seeks to ignite in every child. Each house has a firefly in its own colour.'], link: { label: 'Meet the firefly', href: '/life#firefly' } },
  'light': { k: 'Our identity', p: ['Light stands for knowledge and understanding: what turns curiosity into clarity.'] },
  'clarus': { t: 'Clarus', k: 'Latin · adjective', p: ['Clarus is Latin for clear, bright and distinguished. It represents clarity and enlightenment, and a school that helps children see the world clearly.'] },
};

/* the houses, from js/school.js */
((window.CLARUS && window.CLARUS.houses) || []).forEach(h => {
  MORE[h.name.toLowerCase()] = { k: `House · ${h.colour}`, t: h.name, colour: h.hex,
    p: [`${h.name} means ${h.meaning.toLowerCase()}. It stands for ${h.stands.toLowerCase()}.`,
        'Every child joins a house on their first day. Houses earn points through Sports Day, Reading Week, Science Week and good conduct, and support one another throughout the year.',
        'Each house has its own firefly in the house colour, a reminder that every light is different and every light matters.'],
    link: { label: 'Meet all four houses', href: '/life#houses' } };
});

/* the cards: selector → how to read it */
const CARDS = '.val, .way-step, .step, .stage-list li, .approach li, .assoc-card, .prog, .clubs li, .house, .evlist li, .process li, .roles li, .symbols li, .tcard, .vm-card, .anat li, .story-tl li, .cl, .adm-steps li, .bey-progs li, .portal-list li, .c3';

let dlg = null;
function build() {
  dlg = document.createElement('dialog');
  dlg.className = 'cpop';
  dlg.setAttribute('aria-labelledby', 'pop-t');
  dlg.innerHTML = '<div class="pop-in"><button class="pop-x" type="button" aria-label="Close"><span></span></button><div class="pop-body" id="pop-body"></div></div>';
  document.body.appendChild(dlg);
  $('.pop-x', dlg).addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
}
function resolve(key) { let m = MORE[key]; let guard = 0; while (typeof m === 'string' && guard++ < 3) m = MORE[m.slice(1)]; return m || null; }
function textOf(el, sel) { const x = $(sel, el); return x ? x.textContent.trim() : ''; }

function fromCard(card) {
  const h = $('h3, b', card) || $('dt', card);
  let title = h ? ((h.firstChild && h.firstChild.nodeType === 3 && h.firstChild.textContent.trim()) || h.textContent).trim().replace(/\s+/g, ' ') : card.textContent.trim().split('\n')[0].trim();
  if (/^\d+$/.test(title)) title = card.textContent.replace(h.textContent, '').trim().replace(/\s+/g, ' ');
  const key = title.toLowerCase();
  const m = resolve(key) || {};
  const colourM = m.colour || '';
  const SECTION = { val: 'Core value', 'way-step': 'The Clarus Way', step: 'Clarus Steps', prog: 'Programme', house: 'House', 'vm-card': 'Vision & mission', cl: 'Class', tcard: 'Our team' };
  const kind = Object.keys(SECTION).find(c => card.classList.contains(c));
  const num = textOf(card, '.val-n, .cl-n, .process-n, .step-no') || (textOf(card, ':scope > .lbl').match(/^\d+$/) ? textOf(card, ':scope > .lbl') : '');
  const firstLbl = textOf(card, '.lbl');
  const label = m.k || (kind ? SECTION[kind] + (num ? ' · ' + num : '') : (/^\d+$/.test(firstLbl) ? '' : firstLbl)) || '';
  const sub = textOf(card, '.val-t, .step-cls, .house-m, .t-role, .cl-stage') || '';
  const own = $$('p:not(.lbl):not(.val-t):not(.step-cls), span:not(.lbl):not(.step-no):not(.house-band)', card)
    .map(p => p.textContent.trim()).filter(s => s && s !== title && s.length > 3);
  const icon = $('svg.val-ic, svg.prog-ic, svg.house-ff, .symbols svg', card) || (card.matches('.symbols li') ? $('svg', card) : null);
  const img = m.img || ($('img', card) && !card.matches('.tcard') ? $('img', card).getAttribute('src') : '');
  const ownLink = card.matches('a') ? card : (card.querySelector(':scope > a') || null);
  const link = m.link || (ownLink && ownLink.getAttribute('href') ? { label: 'Open', href: ownLink.getAttribute('href') } : null);
  return { k: label, t: title, sub, num, own: m.p ? [] : own.filter(s => s !== sub && s !== firstLbl && s !== num).slice(0, 3), p: m.p || [], list: m.list || [], icon: icon ? icon.outerHTML : '', img, imgs: m.imgs || [], link, link2: m.link2, colour: card.style.getPropertyValue('--hc') || colourM };
}
function render(d) {
  const box = $('.pop-in', dlg);
  box.style.setProperty('--pc', d.colour || '');
  box.classList.toggle('has-colour', !!d.colour);
  const body = $('#pop-body', dlg);
  body.innerHTML = `
    <header class="pop-head">
      ${d.num ? `<span class="pop-num" aria-hidden="true">${esc(d.num)}</span>` : ''}
      <p class="lbl pop-k">${esc(d.k || 'The Clarus School')}</p>
      <div class="pop-title">
        ${d.icon ? `<div class="pop-ic">${d.icon}</div>` : ''}
        ${d.img ? `<img class="pop-img" src="${esc(d.img)}" alt="">` : ''}
        <div><h2 class="pop-t" id="pop-t">${esc(d.t)}</h2>${d.sub ? `<p class="pop-sub">${esc(d.sub)}</p>` : ''}</div>
      </div>
    </header>
    <div class="pop-main">
      ${[...(d.own || []), ...d.p].map((x, i) => `<p class="${i === 0 ? 'pop-lead' : ''}">${esc(x)}</p>`).join('')}
      ${d.list.length ? `<ul class="pop-list">${d.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${d.imgs.length ? `<div class="pop-imgs">${d.imgs.map(s => `<img src="${esc(s)}" alt="">`).join('')}</div>` : ''}
      <div class="pop-act">
        ${d.link ? `<a class="btn" href="${esc(d.link.href)}">${esc(d.link.label)}<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>` : ''}
        ${d.link2 ? `<a class="link" href="${esc(d.link2.href)}">${esc(d.link2.label)}</a>` : ''}
        ${!d.link || d.link.href !== VISIT.href ? `<a class="link" href="${VISIT.href}">${VISIT.label}</a>` : ''}
        <svg class="pop-mark" viewBox="14 6 465 398" aria-hidden="true"><use href="#cmark"/></svg>
      </div>
    </div>`;
  $$('a', body).forEach(a => a.addEventListener('click', () => close(true)));
}
let opener = null;
function open(d, from) {
  if (!dlg) build();
  render(d); opener = from || null;
  window.__lenis && window.__lenis.stop();
  dlg.showModal(); document.documentElement.classList.add('pop-open'); window.SFX && window.SFX.play('open');
  requestAnimationFrame(() => dlg.classList.add('on'));
}
function close(now) {
  if (!dlg || !dlg.open) return;
  dlg.classList.remove('on'); window.SFX && window.SFX.play('close');
  setTimeout(() => { dlg.close(); document.documentElement.classList.remove('pop-open'); window.__lenis && window.__lenis.start(); opener && opener.focus && opener.focus({ preventScroll: true }); }, now === true || REDUCE ? 0 : 260);
}
window.clarusPop = { open, close, MORE };

/* wire up: every card becomes a button (links inside a card still work) */
function wire(root) {
  $$(CARDS, root).forEach(card => {
    if (card.dataset.popWired) return; card.dataset.popWired = '1';
    card.classList.add('poppable');
    if (!card.matches('a, button')) { card.setAttribute('tabindex', '0'); card.setAttribute('role', 'button'); }
    card.setAttribute('aria-haspopup', 'dialog');
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pop]');
  if (b) { e.preventDefault(); const m = resolve(b.dataset.pop); if (m) open({ k: m.k, t: m.t || b.getAttribute('aria-label') || '', own: [], p: m.p || [], list: m.list || [], icon: (b.querySelector('svg.house-ff') || {}).outerHTML || '', img: m.img || '', imgs: m.imgs || [], link: m.link, link2: m.link2, colour: m.colour }, b); return; }
  const card = e.target.closest('.poppable');
  if (!card) return;
  const inner = e.target.closest('a, button');
  if (inner && inner !== card && card.contains(inner) && !inner.matches('.step > a')) return;   // a real link or button inside the card (the step cards' own cover link opens the pop-up)
  e.preventDefault();
  open(fromCard(card), card);
});
document.addEventListener('keydown', e => {
  if (e.target.matches && e.target.matches('[data-pop]:not(button)') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); return; }
  const card = e.target.closest && e.target.closest('.poppable');
  if (card && e.target === card && (e.key === 'Enter' || e.key === ' ') && !card.matches('a, button')) { e.preventDefault(); open(fromCard(card), card); }
});
wire(document);
// cards drawn later by scripts (houses, floor plan) get wired too
const main = document.getElementById('main') || document.body;
let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; wire(main); }); }).observe(main, { childList: true, subtree: true });

/* ═════════ themed dropdowns: every <select> in a form gets a Clarus list in place of the system one.
   The real select stays in the form (hidden), so the value, "required" and the form code all work as before. ═════════ */
let uid = 0;
function themeSelect(sel) {
  if (sel.dataset.themed) return; sel.dataset.themed = '1';
  const id = 'cs' + (++uid);
  const box = document.createElement('div'); box.className = 'csel';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'csel-btn';
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
  const list = document.createElement('ul'); list.className = 'csel-list'; list.id = id; list.setAttribute('role', 'listbox'); list.tabIndex = -1;
  sel.parentNode.insertBefore(box, sel); box.append(btn, list, sel);
  sel.classList.add('csel-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  const label = sel.closest('label') && sel.closest('label').querySelector('.lbl');
  if (label) btn.setAttribute('aria-label', label.textContent.trim());
  let active = 0;
  const opts = () => [...sel.options];
  const draw = () => {
    list.innerHTML = opts().map((o, i) => `<li role="option" id="${id}-${i}" data-i="${i}" class="${o.value === '' ? 'is-ph ' : ''}${i === sel.selectedIndex ? 'on' : ''}" aria-selected="${i === sel.selectedIndex}">${esc(o.textContent)}</li>`).join('');
    const o = sel.options[sel.selectedIndex];
    btn.innerHTML = `<span class="${!o || o.value === '' ? 'is-ph' : ''}">${esc(o ? o.textContent : 'Choose')}</span><i aria-hidden="true"></i>`;
  };
  const mark = i => { active = Math.max(0, Math.min(opts().length - 1, i)); $$('li', list).forEach((li, j) => li.classList.toggle('act', j === active)); const li = list.children[active]; if (li) { btn.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } };
  const openL = () => { document.querySelectorAll('.csel.open').forEach(c => c !== box && c.classList.remove('open')); draw(); box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); mark(Math.max(0, sel.selectedIndex)); };
  const closeL = () => { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-activedescendant'); };
  const pick = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true })); draw(); closeL(); btn.focus(); };
  btn.addEventListener('click', () => box.classList.contains('open') ? closeL() : openL());
  btn.addEventListener('keydown', e => {
    const isOpen = box.classList.contains('open');
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); if (!isOpen) openL(); else mark(active + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); isOpen ? pick(active) : openL(); }
    else if (e.key === 'Escape' && isOpen) { e.preventDefault(); e.stopPropagation(); closeL(); }
    else if (e.key === 'Tab') closeL();
    else if (e.key.length === 1) { const k = e.key.toLowerCase(); const j = opts().findIndex((o, n) => n > active && o.textContent.toLowerCase().startsWith(k)); const f = j >= 0 ? j : opts().findIndex(o => o.textContent.toLowerCase().startsWith(k)); if (f >= 0) { if (!isOpen) openL(); mark(f); } }
  });
  list.addEventListener('pointerdown', e => e.preventDefault());
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(+li.dataset.i); });
  list.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li) mark(+li.dataset.i); });
  document.addEventListener('click', e => { if (!box.contains(e.target)) closeL(); });
  sel.addEventListener('change', draw);
  new MutationObserver(draw).observe(sel, { childList: true });
  // a validation outline on the real select shows on the themed button
  sel.addEventListener('invalid', () => box.classList.add('bad'));
  draw();
}
const themeAll = () => $$('form select').forEach(themeSelect);
themeAll();
addEventListener('load', themeAll);
})();
