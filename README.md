# VOCHA MASTER

React + Vite + Supabase single-page app.

## Local setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase URL + anon key.
3. Run `supabase.sql` in the Supabase SQL Editor (tables, RLS, signup trigger).
4. Create the admin: either run `admin-setup.sql` (local only, git-ignored) or create
   the user in **Authentication → Users** and run:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
   on conflict do nothing;
   ```
5. `npm run dev` → `/` home, `/jiunge` register, `/ingia` login, `/admin` dashboard.

## Routes

| Path       | Page                                    |
| ---------- | --------------------------------------- |
| `/`        | Home                                    |
| `/jiunge`  | Sign up                                 |
| `/ingia`   | Log in                                  |
| `/admin`   | Admin dashboard (Supabase Auth + RLS)   |

## Hosting

The app is a client-side SPA, so every route must fall back to `index.html`.
The repo already includes `vercel.json`, `netlify.toml`, and `public/_redirects`.

### Vercel

1. Push the project to GitHub (or run `vercel` in this folder).
2. Import the repo at vercel.com. Vercel auto-detects Vite:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add environment variables in **Project → Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.

CLI alternative:
```bash
npm i -g vercel
vercel --prod
```

### Netlify

1. Push the project to GitHub and import it at app.netlify.com.
2. `netlify.toml` already sets build command `npm run build`, publish `dist`,
   and the SPA redirect.
3. Add the same two `VITE_*` environment variables in **Site settings → Build & deploy → Environment**.
4. Deploy.

CLI alternative:
```bash
npm i -g netlify-cli
netlify deploy --prod
```

### Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Add the two `VITE_*` variables, then deploy. `public/_redirects` handles SPA routing.

## Security notes

- `.env`, `admin-setup.sql`, `node_modules/`, and `dist/` are git-ignored.
- The Supabase **anon** key is safe to expose in the browser; RLS protects the data.
  Never put the **service_role** key in this app.
- Change the admin password before going public.
