/* school.js — the school's details in one place, used by every page.
 * Fill these in when they are confirmed; empty values show "To be announced" and hide their buttons.
 * Fees and age limits are deliberately not on the website. */
window.CLARUS = {
  whatsapp: '',          // international format, digits only, e.g. '923001234567'
  phone: '',             // as it should be shown, e.g. '021 3456 7890'
  email: '',             // e.g. 'admissions@clarus.edu.pk'
  address: '',           // campus address, one line
  hours: '',             // e.g. 'Monday to Friday, 8:00 am to 1:30 pm'
  map: '',               // Google Maps link for Directions

  // The four houses. Names and colours from the school's house system; change here and every page follows.
  houses: [
    { name: 'Luma',   meaning: 'Light',    stands: 'Creativity and inspiration', colour: 'green',  hex: 'oklch(58% .14 150)' },
    { name: 'Nova',   meaning: 'New star', stands: 'Courage and new beginnings', colour: 'red',    hex: 'oklch(52% .18 25)' },
    { name: 'Sophia', meaning: 'Wisdom',   stands: 'Knowledge and clarity',      colour: 'blue',   hex: 'oklch(50% .15 255)' },
    { name: 'Solar',  meaning: 'Sun',      stands: 'Energy and leadership',      colour: 'yellow', hex: 'oklch(80% .15 85)' },
  ],
};
