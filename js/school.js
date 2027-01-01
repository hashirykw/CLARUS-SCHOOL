/* The school's database connection, used by every form. The admin panel has the same two values in its own repo.
 * Paste the two values from Supabase (Project Settings > API keys). The publishable key is safe to show in a website:
 * the database rules decide what it can do. Never put a secret or service_role key here.
 * While they are empty, forms open a ready-written email to the school instead. */
window.CLARUS = {
  save: { url: 'https://rylliqtbbuabzitonjzt.supabase.co', key: 'sb_publishable_M2C5rALZJXjDGXCuOnNDQQ_XS3whhmV' },
  email: 'theclarusschool@gmail.com',
  phone: '03330 CLARUS',
  tel: '+923330252787',
  whatsapp: '923330252787',
};
