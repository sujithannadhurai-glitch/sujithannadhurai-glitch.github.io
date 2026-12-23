# Salesforce updates

From this directory with Node 24.2+ run `npm ci --ignore-scripts`, `npm test`,
then `npm run preview`. Preview reads public RSS only. It never writes or calls AI.

This test branch only includes a read-only check on an explicitly selected
workflow upload. It calls Gemini if fresh articles exist, reports validation status
without printing the summary, and never deploys. The following instructions
apply only after separately adding the production workflow.

For the personal portfolio, review the changes against GitHub `main` first.
The workflow is off until the repository variable `PORTFOLIO_PAGES` is `enabled`.
Switch Pages to GitHub Actions and run the workflow manually with only that
variable enabled to check the existing site, including Snake. The workflow
packages a fixed list of public files; update that list when adding site assets.

Retry HTTP 500/502/503/504 after 5 and 10 seconds (three attempts maximum).
Quota and authentication errors stop immediately without a paid fallback.
Before enabling AI, confirm Gemini Hydrogen is available on your free project
with Cloud Billing **not linked**. The script cannot detect billing status.
Store `GEMINI_API_KEY` only in Actions secrets. Public article titles and
excerpts go to Google; free-tier input and output may be reviewed.
Set the repository variable `DAILY_UPDATES` to `enabled` for scheduled and
manual publication. The workflow needs permission to push to `main`.
Disable only `DAILY_UPDATES` to pause AI without stopping site deployments.

Runs are scheduled for 09:00 IST, not guaranteed to start on the minute.
One working feed is enough. No eligible article means no new post.
An API error or invalid evidence stops publication. A matching quote does
not guarantee an accurate paraphrase. Check Actions logs for failures and
correct an inaccurate update in the homepage, keeping history to prevent repeats.
