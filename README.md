# Culture ROADmap website

Culture ROADmap was developed by Jan Johnson and Travis Lozier, Jordan Johnson, Inc.

## What is here

| File | What it does |
| --- | --- |
| index.html | Landing page, Individual Profile survey and report |
| privacy.html | Privacy notice (draft for legal review) |
| config.js | Supabase address and public key |
| supabase/schema.sql | Creates the database tables and security rules |
| .github/workflows/keepalive.yml | Daily job that keeps the free database from pausing |

## How it runs

- Cloudflare Pages serves the site for free, rebuilding whenever this repository changes.
- Supabase stores survey results and pilot requests. The website can add rows but cannot read them.
- Reports are assembled in the browser from fixed text, so there is no AI cost per report.

## Viewing results

Supabase dashboard > Table Editor > individual_responses (or pilot_interest). Use Export to CSV for analysis.

## Keep-alive setup

In GitHub: Settings > Secrets and variables > Actions > New repository secret. Add SUPABASE_URL and SUPABASE_KEY with the same values as config.js.
