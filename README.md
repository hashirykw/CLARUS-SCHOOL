# The Clarus School website

Live at https://www.theclarusschool.org.pk (Vercel deploys `main`). Static pages, no build on the server.

| What | Where |
| --- | --- |
| Page words and layout | `src/pages3.py` (home, our school, classes, life, gallery, admissions, find us), `src/pages4.py` (all others) |
| Phone, email, Instagram, menus, footer | top of `src/build.py` |
| Rebuild every page | `python3 src/build.py` from this folder. Never edit the `.html` pages by hand |
| Hide the site from Google | `INDEX_ALL=False` in `src/build.py`, then rebuild |
| Look | `css/school.css` |
| Registration form | `src/form.html` and `js/form.js` |
| Question form | `ASKF` in `src/pages3.py` and `js/ask.js` |
| Database connection | `js/school.js` |
| Share pictures | `src/og.py` |

After changing a CSS or JS file, raise `V` in `src/build.py` and rebuild, so visitors get the new file.

## Database

The forms save to the school's Supabase project. Tables, access rules and staff logins are explained in the private `admin-clarus-school` repo.

The earlier designs (variants 1, 2 and 4) were removed on 1 January 2027. They are in the git branch `before-v3-only`.
