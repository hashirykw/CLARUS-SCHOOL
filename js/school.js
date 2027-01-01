/* The school's database connection, used by every form and by the admin panel.
 * Paste the two values from Supabase (Project Settings > API keys). The publishable key is safe to show in a website:
 * the rules in supabase/schema.sql decide what it can do. Never put a secret or service_role key here.
 * While they are empty, forms open a ready-written email to the school instead. */
window.CLARUS = {
  save: { url: 'https://rylliqtbbuabzitonjzt.supabase.co', key: 'sb_publishable_M2C5rALZJXjDGXCuOnNDQQ_XS3whhmV' },
  email: 'theclarusschool@gmail.com',
  phone: '03330 CLARUS',
  tel: '+923330252787',
  whatsapp: '', // digits only, e.g. '923001234567'. Leave empty until the school confirms its WhatsApp number
};
