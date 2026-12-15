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
| wrangler.jsonc and .assetsignore | Cloudflare settings. .assetsignore lists files that stay in GitHub but are never published on the website (database scripts, README, check files) |
| .github/workflows/check-site.yml and scripts/check-site.mjs | Runs on every change: broken links and images, script errors, private keys in code, the coachPreview switch on main, and matching survey content between the individual and organization surveys |

## Database scripts (Supabase > SQL Editor, run in this order, each is safe to re-run)

1. supabase/schema.sql: Individual Profile results, pilot requests, heartbeat
2. supabase/schema-org.sql: Organization Assessment campaigns and responses
3. supabase/schema-cert.sql: Facilitator certification interest list
4. supabase/schema-coach.sql: Coach Report "Notify me" list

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
