# developer-sajjad

Sajjad's personal site: a night walk in 3D where light writes each chapter. Arabic at `/`, English at `/en/`.
Static Next.js export served by Caddy.

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static files in out/
npm run test:a11y      # axe, keyboard and overflow checks on out/
npm run check:content  # fails until contact details and projects are filled in
```

All text, contact details and projects live in `lib/content.ts`; the scene is `lib/world.ts`.
Without WebGL the same chapters show as a plain page. Slow devices lose resolution, then bloom, then motion.

## Deploy

Every push to `main` that passes the checks is published to GitHub Pages
(repository Settings, Pages, Source: GitHub Actions).

On your own server instead:

Copy `.env.example` to `.env`, set the domain, then run `docker compose up -d --build`.
The image refuses to build, and pages stay `noindex`, while `check:content` fails.
