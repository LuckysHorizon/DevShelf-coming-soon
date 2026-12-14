# devShelf · Coming soon

The pre-launch landing page for [devShelf](https://devshelf.in): a developer-first home to showcase live projects, get hired from proof, buy or sell websites and projects, and find collaborators.

Static HTML/CSS/JS with one serverless function for the waitlist.

```
index.html            page
assets/site.css       styles
assets/site.js        tabs, listings rail, countdown, waitlist form
assets/img/           project photos (Unsplash, see credits.json)
api/waitlist.js       POST /api/waitlist (Vercel function)
supabase/schema.sql   waitlist table
```

## Waitlist setup

Signups are stored in Supabase. Each signup saves email, optional handle (`devshelf.in/<handle>`), role (developer, recruiter, buyer), source and time. Emails and handles are unique, so a handle can only be reserved once.

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Import this repo in Vercel (framework preset: Other, no build command).
3. Add environment variables in Vercel:
   - `SUPABASE_URL`: Project Settings > API > Project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Project Settings > API > service_role key (server only)
   - Optional, to send a confirmation email on signup: `RESEND_API_KEY` and `WAITLIST_FROM` (for example `devShelf <hello@devshelf.in>`, on a domain verified in Resend)
4. Deploy. View signups in Supabase > Table Editor > `waitlist`.

To host the page somewhere else, deploy the function anywhere and point the page at it by adding this before `assets/site.js` in `index.html`:

```html
<script>window.DEVSHELF_WAITLIST_ENDPOINT = "https://your-api.example.com/api/waitlist";</script>
```

## Local development

```
npx vercel dev
```

## Credits

Project photos are from [Unsplash](https://unsplash.com) under the Unsplash License. Photographers are listed in `assets/img/credits.json`.
