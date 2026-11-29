# Maison Lumière — Premium Makeup Artist Booking Platform

A complete, production-quality makeup artist booking experience built with React, TypeScript, Vite, Tailwind, and Supabase.

It includes:

- A premium public website (Navbar, Hero, Services, About, Booking, Footer) with editorial imagery.
- A real, multi-step booking flow backed by Supabase.
- Slot-availability logic that respects business hours, blocked dates, service duration, slot interval, booking notice, and busy times from `get_booked_slots`.
- A secure admin dashboard with real Supabase Auth.
- Full management for appointments, services, business hours, blocked dates, and business settings.

---

## 1. Setup

### 1.1 Install dependencies

```bash
npm install
```

### 1.2 Configure Supabase

Create a Supabase project and paste your credentials into `.env`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY
```

### 1.3 Create the database schema

Open the Supabase **SQL Editor** and run the guide's Full Setup SQL (the same as [`supabase-schema.sql`](./supabase-schema.sql)). Create your admin user first (1.4, steps 1–3) and replace `PASTE_YOUR_AUTH_USER_ID_HERE` with its UUID before you run it.

This creates every table (`services`, `appointments`, `business_hours`, `blocked_dates`, `business_settings`, `admin_users`), enables Row Level Security, configures policies (public can read services/hours/blocked dates/settings and insert appointments; admins can do everything), adds the booking rules (the database checks every request and refuses double bookings; visitors see busy times only through `get_booked_slots`), and seeds a starter menu.

### 1.4 Create your admin user

1. In Supabase → **Authentication → Users**, click **Add user**.
2. Enter the email + password you want to log in with.
3. Copy the user's UUID.
4. If you did not paste the UUID into the setup SQL, run this in the SQL editor:

   ```sql
   insert into admin_users (user_id) values ('PASTE-USER-UUID-HERE');
   ```

5. Visit `/admin` and sign in with that email + password.

### 1.5 Run the app

```bash
npm run dev
```

The site is at `http://localhost:5173`. The admin dashboard is at `http://localhost:5173/admin`.

---

## 2. Project structure

```
src/
├── App.tsx
├── main.tsx
├── index.css
├── lib/
│   └── supabase.ts            # Supabase client (env vars only)
├── types/database.ts           # Table types
├── utils/
│   ├── availability.ts        # Slot generation logic
│   ├── format.ts              # Date/currency/status helpers
│   └── images.ts              # Centralized image URLs
├── contexts/StudioContext.tsx # Loads services + business_settings
├── hooks/useAdminAuth.ts       # Supabase auth + admin_users check
├── components/
│   ├── public/                 # Navbar, Hero, Services, About, Booking, Footer
│   │   └── booking/            # Multi-step booking UI
│   └── admin/                  # Layout, Sidebar, Login, pages
└── pages/
    ├── PublicPage.tsx
    └── AdminPage.tsx
```

---

## 3. Key design choices

- **No public SELECT on appointments.** The booking form uses `supabase.from('appointments').insert(...)` without `.select()` — the success screen is rendered from the in-memory form data.
- **Admin check uses `user.id`.** After `supabase.auth.signInWithPassword()`, the app calls `supabase.from('admin_users').select(...).eq('user_id', user.id).maybeSingle()`. Email is never used for authorization.
- **Stable sessions.** A transient error on the admin check shows a clear inline message but **does not** sign the user out or clear the session.
- **Availability logic** is centralized in `src/utils/availability.ts` and combines business hours, service duration, slot interval, booking notice, blocked dates, and busy times from `get_booked_slots` (no personal data), on the business time zone.

---

## 4. Replacing imagery

All public image URLs live in `src/utils/images.ts`. Update the `IMAGES` object (or the `serviceImageFor()` mapping) to swap in your own photography.

---

## 5. Available scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Run Vite dev server          |
| `npm run build` | Type-check and build for prod|
| `npm run preview`| Preview the production build|

---

## 6. Troubleshooting

### Database setup is out of date

- The booking page says **Online booking needs a database update.** when your Supabase project was created with an earlier version of the setup SQL, before the booking rules (the busy-times function and the business time zone).
- The Full Setup SQL is for a new, empty project; on an existing project it stops at the first table that already exists.
- **Site not live yet:** create a new Supabase project, run the latest Full Setup SQL from the guide, and update the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- **Live site with real bookings:** don't delete anything; contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
