# Recovery Desk Foundations

This repository is the public-safe source for Recovery Desk's shared identity: canonical mark artwork, core colour and type tokens, and a small set of approved company facts and service URLs.

The four apps remain separate products and deployments. Their screens and customer-specific data stay in their existing repositories. Each app should consume or generate its brand inputs from a pinned Foundations release at build time. A new release must open an update pull request in every consumer; each app's checks must pass before its own deployment.

## Status

Foundations v1.0.0 is released. v1.1.0 is a candidate that adds the shared, verified app icon set. Product, HQ, Website and Company Hub are not yet wired to either release. Do not claim app-wide synchronisation until every consumer has a pinned version and drift checks.

## Proposed source files

- `brand/contract.json` — versioned core tokens, name and approved service URLs.
- `brand/recovery-desk-mark.svg` — canonical reusable mark artwork.
- `brand/icon-192.png`, `brand/icon-512.png`, `brand/icon-maskable-512.png` — canonical app icons, byte-checked by the release gate.
- `tools/verify.mjs` — source integrity and output checks.

## Release gate

- `npm run check` and `npm test` validate candidate and release source.
- `npm run release-check` additionally requires the contract state `released` and the exact `v{contractVersion}` tag in `GITHUB_REF_NAME`.
- Consumers pin a version tag and open their own update PRs. This repository never deploys the apps.

## Safety boundaries

- No customer, worker, health, tenant or login data belongs here.
- Product-specific workflows and copy remain in Product. Public marketing claims need their own legal review.
- Never fetch brand assets at runtime. Consume a pinned release during build.
- Brand releases create review PRs, never automatic production deployments.
- Keep design rules aligned without forcing identical screen layouts across different app roles.
