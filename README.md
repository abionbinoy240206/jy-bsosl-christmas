# JY BSOLS Feliz Navidad: site + shared leaderboard

Files
- public/index.html, public/preview.jpg : the invitation page and game
- worker.js : serves the page and the leaderboard API (GET/POST /api/scores)
- wrangler.jsonc : Cloudflare config

Deploy (one time, about 3 minutes)
1. Install Node.js, then in this folder run:  npx wrangler login
2. The KV namespace ID is already configured in wrangler.jsonc.
3. Deploy:  npx wrangler deploy
   The worker name is "jyfeliznavidad", so it should keep your
   jyfeliznavidad.jy-bsols.workers.dev address. Change "name" if yours differs.

After this, every phone that opens the page sees the same leaderboard.
Until then the page still works and saves scores on that phone only.
