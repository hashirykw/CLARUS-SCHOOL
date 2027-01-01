# The Clarus School website

Live at https://www.theclarusschool.org.pk (Vercel deploys `main`). Static pages, no build on the server.

| What | Where |
| --- | --- |
| Page words and layout | `src/pages3.py` (home, our school, classes, life, gallery, admissions, find us), `src/pages4.py` (all others) |
| Phone, email, Instagram, menus, footer | top of `src/build.py` |
| Rebuild every page | `python3 src/build.py` from this folder. Never edit the `.html` pages by hand (except `admin.html`) |
| Let Google list every page | `INDEX_ALL=True` in `src/build.py`, then rebuild |
| Look | `css/school.css` |
| Registration form | `src/form.html` and `js/form.js` |
| Question form | `ASKF` in `src/pages3.py` and `js/ask.js` |
| Database connection | `js/school.js` |
| Database tables and rules | `supabase/schema.sql` |
| School office (admin panel) | `/admin`: `admin.html`, `css/admin.css`, `js/admin.js` |
| Share pictures | `src/og.py` |

After changing a CSS or JS file, raise `V` in `src/build.py` and rebuild, so visitors get the new file.

## Connect the database

1. Make a new Supabase project for the school only.
2. SQL Editor: paste `supabase/schema.sql` and run it.
3. Authentication > Sign In / Providers: turn off "Allow new users to sign up". Then add each staff member in Authentication > Users.
4. Run the last line of `schema.sql` with each person's email.
5. Put the project address and the publishable key in `js/school.js` and deploy. Never use the secret key here.

Until then, both forms open a ready-written email to the school.

The earlier designs (variants 1, 2 and 4) were removed on 1 January 2027. They are in the git history, tag `before-v3-only`.
