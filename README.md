# VentureRadar
Next.js on Vercel, Supabase and GitHub Actions. npm ci, then set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local and run npm run dev. npm run build for production. Use node scripts/check.mjs https://ventureradar.vercel.app from this workspace for smoke tests.

## Daily scan
.github/workflows/collect.yml runs daily at 05:17 UTC or via workflow_dispatch. DB_KEY is the publishable Supabase key. IMPORT_SECRET is a random per-project credential held only in GitHub Actions. Its SHA-256 digest is in the import RPC migration. Rotate by changing both via a new migration. Never use a service role key. The job stores titles, links and counters, never full post bodies. Inspect public.scans for per-source counts. Public dashboard displays the top 500. Catalog refreshed within 30 minutes. Counts are snapshots. Failed sources do not erase existing entries. Review failures in GitHub Actions.

## Private notes
In collector run npm ci then PRIVATE_NOTES=yes node index.mjs < /path/to/my-notes.json with a JSON array of objects containing title and body. Use your own original notes only. First run downloads the MiniLM model from Hugging Face. No notes are sent to the app. Do not commit private notes.
Reddit OAuth adapter remains disabled. Before enabling, obtain API and commercial approvals covering analysis and publication and implement the applicable deletion/retention terms. Set repository secrets REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET plus variables REDDIT_USER_AGENT and REDDIT_APPROVED only when authorized.

## Product
Review app/legal/page.tsx before launch. In Supabase SQL editor, select kind,count(*) from public.events group by kind. Counts measure actions, not unique visitors or confirmed subscriptions. Automatic briefs are excluded from indexing. UI credits: shadcn/ui Button, React Bits BlurText (legacy component). Scores use Xenova/all-MiniLM-L6-v2 and rule-based features, not financial forecasts.
