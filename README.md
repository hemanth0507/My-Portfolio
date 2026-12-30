# Hemanth B. — Editable Portfolio

A responsive React + TypeScript portfolio with a public website, dark/light theme, and a protected content-management dashboard. The dashboard saves content to Supabase; the source-controlled seed file provides a second way to edit the portfolio directly in code.

## 1. Project architecture

```text
editable-portfolio/
├── index.html
├── package.json
├── vite.config.ts
├── .env.example
├── src/
│   ├── App.tsx                       # Public/admin route + theme state
│   ├── main.tsx                      # React entry point
│   ├── styles.css                    # Responsive design system and themes
│   ├── types.ts                      # Shared profile/content types
│   ├── data/
│   │   └── seed.ts                   # Source-code editing path / local fallback data
│   ├── lib/
│   │   ├── supabase.ts               # Supabase client and configuration check
│   │   └── content.ts                # Public content fetch + fallback
│   ├── components/
│   │   ├── SectionHeading.tsx
│   │   └── ThemeToggle.tsx
│   └── pages/
│       ├── PublicPortfolio.tsx       # Recruiter-facing portfolio
│       └── AdminPage.tsx             # Login, profile editor, content CRUD
└── supabase/
    └── schema.sql                    # Tables, indexes, admin allowlist, RLS policies
```

### Content model

`site_profile` stores the name, headline, intro, about text, contact details, education information, resume URL, and social links. `portfolio_items` stores projects, skills, experience, achievements, and certifications. Each content item has a kind, title, subtitle, description, optional links, tags, ordering, and a published/draft flag.

## 2. Run locally

You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The public site runs using the sample data in `src/data/seed.ts` even before Supabase is connected.

## 3. Connect Supabase for admin editing

1. Create a Supabase project.
2. Open **SQL Editor** and run the complete `supabase/schema.sql` file.
3. In **Authentication → Users**, create the one admin user you will use. Keep public sign-ups disabled.
4. Copy that user's UUID. In SQL Editor, add the user to the admin allowlist:

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('PASTE_AUTH_USER_UUID_HERE');
   ```

5. Copy the Project URL and publishable/anon key from **Project Settings → API**.
6. Copy `.env.example` to `.env` and fill in the values:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   VITE_CONTENT_MODE=database
   ```

7. Restart `npm run dev`, open the portfolio, then choose **Admin** and sign in.

`VITE_CONTENT_MODE=database` makes the public site read the Supabase content. Set it to `source` to publish the source-controlled `src/data/seed.ts` content instead; switching modes requires a redeploy. The app uses the public anon/publishable key in the browser. This is expected for Supabase client apps: Row Level Security is the security boundary. **Never put a Supabase service-role key in a Vite environment variable or frontend code.**

## 4. Two ways to edit

### Admin dashboard (no coding)

Open `/` and select **Admin** (or navigate to `/#admin`). After signing in, edit profile details or manage projects, skills, experience, achievements, and certifications. You can add, edit, delete, reorder, and unpublish content. Changes save directly to Supabase.

### Source code (Git workflow)

Edit `src/data/seed.ts`, commit the changes, and deploy. To make those source-controlled values the live public content, set `VITE_CONTENT_MODE=source`. To switch back to admin-managed live content, set `VITE_CONTENT_MODE=database` and redeploy. The two modes are explicit so database content and source defaults do not silently overwrite one another.

## 5. Deployment

```bash
npm run build
```

Deploy the generated `dist/` directory to Vercel or another static host. Add the two `VITE_SUPABASE_*` variables to the host's project environment settings and redeploy. Configure the custom domain and HTTPS in the hosting provider.

## 6. Before publishing

- Replace the sample resume URL with a public PDF URL (Supabase Storage can be added for direct uploads).
- Add your contact email and verify all social links.
- Replace the sample project repository links with the correct project repositories and demos.
- Review every project and internship description for accuracy before making it public.
- Upload project screenshots and certificate links when available.
- Keep private information out of the public profile table.

## Implementation notes

- `/#admin` is a client-side route; configure your host to serve `index.html` for app routes if you later add pathname routing.
- If the database is empty, the admin workspace offers an **Import starter content** action to copy the included sample profile entries into Supabase. Review and update these examples before publishing. The profile and content dashboard currently edits text and URLs. Direct image/PDF upload to Supabase Storage is the next enhancement; for now, paste public asset URLs.
- RLS policies restrict writes to user IDs added manually to `portfolio_admins`. A visitor cannot grant themselves admin access through the frontend.
