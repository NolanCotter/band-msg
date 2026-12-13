# Breaking-major dependency migration notes

Branch: `migration/breaking-majors`. Purpose: clear the 15 production
vulnerabilities that `npm audit fix` could not reach on `main` because every
fix path required a breaking major upgrade. SECURITY.md documented these as a
deferred migration; this branch is that migration.

## What changed

| Package | From | To | Why |
|---|---|---|---|
| firebase | 12.x | 13.5.0 | firestore/grpc advisories (SDK unused at runtime in the app) |
| @sveltejs/kit | 2.x | 3.5.2 | nested esbuild advisory chain via vite-plugin-svelte |
| @sveltejs/adapter-vercel | 6.x | 7.0.5 | required peer of kit 3 |
| @sveltejs/vite-plugin-svelte | 6.x | 7.3.3 | required peer of kit 3 |
| @vercel/analytics | 2.0.1 | 2.3.0-canary | kit-3 peer support exists only in the canary line (published 2026-08-26, no stable release yet) |
| @tailwindcss/typography chain | — | postcss-selector-parser ^6.1.5 override | typography advisory |
| @vercel/nft, tsx | semver refresh | latest in-range | glob/minimatch/esbuild advisories |
| tailwind postcss/vite | 4.2.x | 4.3.5 | patch-level refresh |

Source-level SvelteKit 3 migration: `$lib/...` import specifiers rewritten
to `#lib/....js` across routes/stores/components, adapter/preprocess config
moved into `vite.config.js` per kit 3 convention, tsconfig paths updated.

## Verification evidence (this branch, at tip)

- `npm install` resolves cleanly; `npm audit` reports **0 vulnerabilities**
  (was 15: 6 low / 4 moderate / 5 high on main).
- `npm run check` (svelte-check): 0 errors, 0 warnings.
- `npm run build`: green, adapter-vercel serverless output generated.
- `node --test scripts/*.test.js`: pass.

## Known residuals (accepted, documented not hidden)

- `runed@0.35.1` (bits-ui dep) declares peerOptional `@sveltejs/kit ^2.21.0`;
  npm overrides it and the build passes, but it is not a declared-compatible
  combination. Re-check when bits-ui/runed publish kit-3 support.
- `@melt-ui/svelte` legacy peer (`svelte >=3 <5` vs svelte 5) predates this
  migration; unchanged.
- `@vercel/analytics` is pinned exact `2.3.0-canary` — move back to stable
  when a stable release supports kit 3.
- Runtime behavior beyond build/typecheck (auth flows, push, realtime) is
  not exercised here — no live Convex/Neon/Firebase environment exists in
  this repo. Deploy-preview verification recommended before merging.
