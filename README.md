# Culture ROADmap website

Culture ROADmap was developed by Jan Johnson and Travis Lozier, Jordan Johnson, Inc. Powered by Jordan Johnson, Inc.

Live site: https://culture-roadmap.tlozier.workers.dev/

## Pages

| File | What it does |
| --- | --- |
| index.html | Home page, Individual Profile survey, free report, and the Coach Report |
| organizations.html | For organizations page: why culture matters, process map, sample report, pilot form |
| org.html | Anonymous Organization Assessment survey. Link format: /org.html?c=CODE |
| builder.html | JJI report builder for Organization Assessment leader reports (internal) |
| certification.html | Facilitator certification page with interest form |
| privacy.html | Privacy notice (have it reviewed before broad launch) |

## Shared files

| File | What it does |
| --- | --- |
| config.js | Supabase address, public key, and the coachPreview switch |
| shared.js | Organization survey content, scoring and report text |
| coach-content.js | All Coach Report text |
| assets/ | Logos, the Five E's graphic, and the public sample leader report (sample-organization-report.pdf) with its preview image |
| .github/workflows/keepalive.yml | Daily job that keeps the free database from pausing |
| worker.js | Serves the site and handles /api/lead-alert, which emails Travis and Jan when a pilot, certification or Coach Report form comes in |
| wrangler.jsonc and .assetsignore | Cloudflare settings. .assetsignore lists files that stay in GitHub but are never published on the website (database scripts, README, check files) |
| .github/workflows/check-site.yml and scripts/check-site.mjs | Runs on every change: broken links and images, script errors, private keys in code, the coachPreview switch on main, and matching survey content between the individual and organization surveys |

## Database scripts (Supabase > SQL Editor, run in this order, each is safe to re-run)

1. supabase/schema.sql: Individual Profile results, pilot requests, heartbeat
2. supabase/schema-org.sql: Organization Assessment campaigns and responses
3. supabase/schema-cert.sql: Facilitator certification interest list
4. supabase/schema-coach.sql: Coach Report "Notify me" list
5. supabase/schema-alerts.sql: email alerts for new leads (replace the password placeholder in Supabase only, never in GitHub)

The website can add rows but cannot read them. View data in Supabase > Table Editor and export to CSV.

## Running an Organization Assessment

1. Supabase > Table Editor > org_campaigns > Insert row: code (lowercase, no spaces, e.g. acme-2027), org_name, optional groups.
2. Send staff the link /org.html?c=acme-2027.
3. When it closes, set is_open to false, export org_responses to CSV, and load it in builder.html.
4. Copy the comments into Claude to draft the Culture ROADmap, paste it back, and save the report as a PDF.

## Coach Report ($19)

Built and ready. Until checkout is connected, the free report collects "Notify me" requests in premium_interest. A sample is at /#coach-sample. Set coachPreview to true in config.js only when you want anyone to open the Coach Report on their own results. Next step: Stripe account, then checkout.

## Keep-alive setup

GitHub > Settings > Secrets and variables > Actions: SUPABASE_URL and SUPABASE_KEY, the same values as config.js.

## Lead alerts

New pilot requests, certification interest and Coach Report "Notify me" requests are emailed to Travis (add Jan later by editing ALERT_TO), with Reply-To set to the person who submitted.

How it works: the database calls the site's Worker at /api/lead-alert with a shared password, and the Worker sends the email through Resend. For now it sends from Resend's built-in address (onboarding@resend.dev), which only delivers to the email on the Resend account, so ALERT_TO must stay tlozier@jordanjohnsoninc.com. To add Jan or email customers, verify a domain in Resend and change ALERT_FROM.

Setup (one time):
1. Resend (resend.com, free plan): sign up with tlozier@jordanjohnsoninc.com and create an API key with sending access. No domain setup is needed while alerts go only to that address.
2. Cloudflare > Workers > culture-roadmap > Settings > Variables and secrets: add RESEND_API_KEY (Secret) and ALERT_SECRET (Secret, a long random password).
3. Supabase > SQL Editor: paste supabase/schema-alerts.sql, replace PASTE_ALERT_SECRET_HERE with the same ALERT_SECRET, and run. Do not save that edited copy anywhere.

To change who gets alerts, edit ALERT_TO in wrangler.jsonc.
