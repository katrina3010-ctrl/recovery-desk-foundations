# Recovery Desk Foundations

This repository is the proposed public-safe source for Recovery Desk's shared identity: canonical mark artwork, core colour and type tokens, and a small set of approved company facts and service URLs.

The four apps remain separate products and deployments. Their screens and customer-specific data stay in their existing repositories. Each app should consume or generate its brand inputs from a pinned Foundations release at build time. A new release must open an update pull request in every consumer; each app's checks must pass before its own deployment.

## Status

The shared contract is being established. It is not yet wired into Product, HQ, Website or Company Hub. Do not claim app-wide synchronisation until all four consumers have a pinned version and drift checks.

## Proposed source files

- `brand/contract.json` — versioned core tokens, name and approved service URLs.
- `brand/recovery-desk-mark.svg` — canonical reusable mark artwork. App icon containers may differ only where platform maskable-icon rules require it.
- `tools/verify.mjs` — source integrity and output checks.

## Safety boundaries

- No customer, worker, health, tenant or login data belongs here.
- Product-specific workflows and copy remain in Product. Public marketing claims need their own legal review.
- Never fetch brand assets at runtime. Consume a pinned release during build.
- Brand releases create review PRs, never automatic production deployments.
- Keep design rules aligned without forcing identical screen layouts across different app roles.
