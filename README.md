# LF Sales Tracker

**Live:** https://4n2h8jc9mw-maker.github.io/lf-sales/

Prospecting, sales pipeline, opportunities and training for the sales team.
Sign-in is by email link (Supabase), and everything you enter is saved to Supabase and shows live for the rest of the team.

## Go live in 4 steps (about 15 minutes)

### 1. Create the Supabase project
1. Sign up at <https://supabase.com> (a new account gets 2 free projects).
2. **New project** → name `sales-tracker`, region **London (eu-west-2)**, set a database password (save it somewhere safe).
3. Wait about 2 minutes for it to finish setting up.

### 2. Set up the database
1. Open **SQL Editor → New query**.
2. Paste in all of [`supabase/schema.sql`](supabase/schema.sql).
3. **Change `YOUR-EMAIL@example.com`** (the line marked 👉 near the bottom) to the email you'll sign in with. That account becomes the manager.
4. Press **Run**. It should say *Success. No rows returned*.

### 3. Put it online (Vercel, free)
1. Go to <https://vercel.com>, sign in with GitHub, then **Add New → Project** and import this repo.
2. Under **Environment Variables**, add these two (from Supabase: **Project Settings → API**, or the **Connect** button):
   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | Project URL, e.g. `https://abcd1234.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | the `anon` `public` key |
3. Press **Deploy**. You'll get a URL like `https://sales-tracker-xyz.vercel.app`.

### 4. Point Supabase sign-in at your site
In Supabase go to **Authentication → URL Configuration**:
- **Site URL**: your Vercel URL
- **Redirect URLs**: add your Vercel URL (and `http://localhost:5173` if you run it locally)

Then open your site, enter your email, and click the link that arrives.

## Adding the team
Only the manager can add people. Nobody can sign themselves up.
1. **Setup → Reps → + Add rep**: enter their name and work email.
2. Under **Login**, click **Send invite**. They get a link, click it and choose their own password.
   (Until a custom email sender is connected, the app shows the link for you to copy and send by Teams, Slack or text.)
3. Under **Access**, switch tabs on or off for that rep: Prospecting dashboard, Log my numbers, Sales dashboard, Pipeline, Opportunities, Training.
4. **Forgot password:** open the rep and click **Reset password**.
5. Set a rep's status to **Left** and they lose access.

## Your data is protected
| Risk | Protection |
|---|---|
| Someone overwrites or deletes a deal, log or setting | Every change is copied to `records_history` first. Ask Claude, or run `select public.restore_record(<id>);` in the SQL Editor |
| A glitch tries to wipe lots of data | The app refuses any save that would delete more than 20% of records |
| Settings (reps, targets, business year) | Can be changed but never deleted |
| Wi-fi drops mid-save | The app retries automatically, saves as soon as you're back online, and warns before you close the tab with unsaved changes |
| Supabase itself loses data | Nightly off-site backup via GitHub Actions, kept 90 days (one-time setup below) |

**Turn on nightly backups (one time):** in Supabase click **Connect** and copy the **Session pooler** connection string, then put your database password into it. In GitHub go to **Settings → Secrets and variables → Actions → New repository secret**, name it `SUPABASE_DB_URL` and paste. To test it, go to **Actions → Nightly database backup → Run workflow**.

⚠️ Free Supabase projects **pause after 7 days with no use**. Your data is kept and you can resume from the dashboard, and daily use keeps it awake. Upgrading to Pro ($25/month) adds Supabase's own daily backups.

## Good to know
- **Email limits:** Supabase's built-in email sender only allows a few sign-in emails per hour. Before the whole team starts using it, connect your own email sender in **Authentication → Emails → SMTP Settings** (e.g. Resend or your company's mail server).
- **New business year:** rolls over automatically. On 28 December the app moves to 2027, adding it 52 weeks after 2026 if you haven't set it up. You can adjust the months in **Setup → Business year**.
- **Never pauses:** a daily GitHub job keeps the free Supabase project awake.
- **Your data:** reps can technically read team-wide data (the leaderboards need it), but can only change their own.
- **Logo:** the sidebar has a "Logo" placeholder. Swap it in `design/Main.dc.html`.

## Changing the design
The screens come from [`design/Main.dc.html`](design/Main.dc.html) (the design built in Claude).
After you edit it, run:
```bash
npm run design   # regenerates src/component.js and src/template.html
```

## Run locally
```bash
cp .env.example .env    # fill in the two values
npm install
npm run dev             # http://localhost:5173
```

## How it's built
- `src/dc.js`: small renderer for the design's template format (Preact underneath)
- `src/component.js`, `src/template.html`: generated from the design, with sample data switched off
- `src/sync.js`: saves each deal, update, daily log and setting as its own row, and listens for teammates' changes
- `src/main.js`: sign-in screen and start-up
- `supabase/schema.sql`: tables, security rules, live updates, and the manager account
