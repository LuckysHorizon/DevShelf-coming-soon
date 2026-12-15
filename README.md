# devShelf · Coming soon

The pre-launch landing page for [devShelf](https://devshelf.in): a developer-first home to showcase live projects, get hired from proof, buy or sell websites and projects, and find collaborators.

Built with Vite. The page is plain HTML; animated parts are [React Bits](https://reactbits.dev) components mounted into it. One serverless function handles the waitlist.

```
index.html            page
src/main.jsx          mounts the React Bits components (silk, project ring, countdown, listings, tilt)
src/components/       React Bits source
src/projects.js       example projects shown in the ring and listings
src/launch.js         launch date
src/site.css          styles
src/site.js           tabs, live handle, waitlist form
public/shots/         landing page shots
api/waitlist.js       POST /api/waitlist (Vercel function)
supabase/schema.sql   waitlist table
```

Add another React Bits component with `npx shadcn@latest add @react-bits/<Name>-JS-CSS`.

## Waitlist setup

Signups are stored in Supabase. Each signup saves email, optional handle (`devshelf.in/<handle>`), role (developer, recruiter, buyer), source and time. Emails and handles are unique, so a handle can only be reserved once.

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Import this repo in Vercel (`vercel.json` sets the Vite build).
3. Add environment variables in Vercel:
   - `SUPABASE_URL`: Project Settings > API > Project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Project Settings > API > service_role key (server only)
   - Optional, to send a confirmation email on signup: `RESEND_API_KEY` and `WAITLIST_FROM` (for example `devShelf <hello@devshelf.in>`, on a domain verified in Resend)
4. Deploy. View signups in Supabase > Table Editor > `waitlist`.

To host the page somewhere else, deploy the function anywhere and point the page at it by adding this before `src/main.jsx` in `index.html`:

```html
<script>window.DEVSHELF_WAITLIST_ENDPOINT = "https://your-api.example.com/api/waitlist";</script>
```

## Local development

```
npm install
npm run dev         # page only
npx vercel dev      # page and waitlist API
```
