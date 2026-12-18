# Portfolio

Next.js 14 (App Router) portfolio with a private admin desk. All site content
(hero, projects, experience, education, skills, connect, nav, footer, metadata)
is stored in MongoDB and edited at `/admin`. If the database is unset or
unreachable, the site falls back to the defaults in `lib/content/defaults.js`.

## Stack

- Next.js 14, JavaScript, Tailwind
- MongoDB (`mongodb` driver, server-side only), collection `content_sections`
- Single-admin login: bcrypt password hash in env, signed JWT cookie (`jose`)
- Vercel Blob for project image uploads (optional)

## Setup

1. Create a MongoDB database (Atlas free tier or local). In Atlas, add your IP
   under Network Access.
2. Copy `.env.local.example` to `.env.local` and fill it in:
   - `MONGODB_URI`, `MONGODB_DB`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD_HASH`: run `npm run hash-password -- "your password"` and
     paste the output line.
   - `SESSION_SECRET`: any random 32+ character string
     (`openssl rand -base64 32`).
   - `BLOB_READ_WRITE_TOKEN` (optional): create a Blob store in your Vercel
     project to enable image uploads. Without it you can still paste image URLs.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `SITE_URL`
     (needed for the "forgot password" email). For Gmail use `smtp.gmail.com`,
     port `465` and an app password. `SITE_URL` is the public base URL used in
     the reset link, for example `https://yoursite.com`.
3. Seed the database: `npm run seed`. This copies the project images to
   `public/project-images/`, uploads them to Blob if a token is set, and
   upserts all 7 sections.
4. Start the site: `npm run dev`, then sign in at
   <http://localhost:3000/admin/login>.

## Let's connect form

Submitting the form on `/about` posts to `/api/contact`, which emails the
message to `CONTACT_TO` (or `ADMIN_EMAIL` if unset) through the same SMTP
settings. Reply-To is set to the visitor, so you can reply directly. It has a
hidden honeypot field and allows 5 messages per hour per IP. In local
development without SMTP, the message is printed in the `npm run dev` console.

## Changing or resetting the password

- **Change:** sign in and open **account** in the admin sidebar. Enter your
  current password and a new one (8+ characters). Other signed-in devices are
  signed out.
- **Forgot:** on the sign in page click "forgot password?", enter the admin
  email, and open the emailed link. It works once and expires in 30 minutes.
  In local development without SMTP, the link is printed in the `npm run dev`
  console instead of being emailed.
- **Lockout:** 3 wrong passwords in a row for the admin email lock the account
  (wrong "current password" attempts on the account page count too). A locked
  account rejects every sign in, even with the right password, and all
  sessions are signed out. Only a successful password reset unlocks it. Waiting
  does not help. A successful sign in resets the count. Because the reset link
  goes to your admin email, make sure SMTP is configured on your deployed
  site, or you will have to clear the lock in MongoDB by hand (delete the
  `admin_account` document to fall back to `ADMIN_PASSWORD_HASH`).
- The password is saved (hashed) in the `admin_account` collection. Until you
  change it the first time, `ADMIN_PASSWORD_HASH` from `.env.local` is used.
  After that the database value takes over and `ADMIN_PASSWORD_HASH` is ignored.

## Content sections

| Key | Shape |
| --- | --- |
| `site` | `{ title, description, brand, navLinks[], footerName }` |
| `hero` | `{ headline, badge, ctaText, ctaHref }` |
| `projects` | `{ items: [{ id, title, description, url, imageUrl, alt }] }` |
| `connect` | `{ heading, email, resumeUrl }` |
| `experience` | `{ jobs: [{ id, role, company, location, start, end }] }` |
| `education` | `{ items: [{ id, school, location, course, marks, batch }] }` |
| `skills` | `{ groups: [{ id, domain, skills }] }` |

Each document is stored as `{ _id: <section key>, data, updatedAt }`.

## Security notes

- The database is only accessed from server code. The browser never gets a
  connection string.
- `/admin/*` is protected by middleware, and every `/api/admin/*` route checks
  the session again and returns 401 without it.
- Admin pages are `noindex` and disallowed in `robots.txt`. The public site has
  no links to `/admin`.
- Never commit `.env.local`. It is gitignored.

## Deploying

Set the same environment variables in your host (for example Vercel). Saving a
section in the admin revalidates `/` and `/about`, so changes appear right away.
