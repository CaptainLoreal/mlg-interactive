# Umami customisations (self-hosted at munichleadership.com/stats)

Umami 3.2.0 runs from a git checkout of upstream in `~/umami` on the Hetzner box
(pm2 name `umami`, port 3006, `BASE_PATH=/stats`). Our local changes to that
checkout are kept here as `mlg-umami.patch` so an Umami update can't silently
drop them.

What the patch does:

1. **Duration column in the Sessions list** (`SessionsTable.tsx` +
   `getWebsiteSessions.ts`). Shows time on site per session, computed the same
   way as Umami's own "visit duration": per visit, first event to last event,
   summed over the session's visits in the selected date range. The time spent
   on the very last page is not measurable, so single-page sessions show `0s`.
   Only the Postgres query is patched; ClickHouse falls back to lastAt - firstAt.
2. **Favicon under /stats** (`layout.tsx`). Upstream hard-codes `/favicon.ico`
   etc., which ignores BASE_PATH; the links now get the base path prefixed.

## Rebuild without downtime

`next build` wipes `.next` first, so never build inside the live `~/umami`.

```bash
rsync -a --delete --exclude .next ~/umami/ ~/umami-build/
cd ~/umami-build && npx --yes pnpm@10 run build-app
B=~/umami-build/.next
cp -a ~/umami-build/public $B/standalone/
cp -a $B/static $B/standalone/.next/
cd ~/umami && rm -rf .next.old && mv .next .next.old && mv $B .next && pm2 restart umami
```

After `git pull` of a new Umami version: `git apply /path/to/mlg-umami.patch`
(fix conflicts if upstream changed those files), then rebuild as above.
