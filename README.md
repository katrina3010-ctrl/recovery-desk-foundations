# Recovery Desk Foundations

This repository is the public-safe source for Recovery Desk's shared identity: canonical mark artwork, core colour and type tokens, and a small set of approved company facts and service URLs.

The four apps remain separate products and deployments. Their screens and customer-specific data stay in their existing repositories. Each app should consume or generate its brand inputs from a pinned Foundations release at build time. A new release must open an update pull request in every consumer; each app's checks must pass before its own deployment.

## Status

Foundations v1.0.0 and v1.1.0 are released. Product, HQ, Website and Company Hub pin v1.1.0. Version 1.1.1 restored the owner's exact original logo artwork. Version 1.2.0 restores the approved Paper & Ink palette from the supplied brand pack and expands the shared semantic colour scale so screens can retain their depth without inventing local brand colours. Consumers must update to v1.2.0 before the palette correction is live across all services.

## Proposed source files

- `brand/contract.json` — versioned core tokens, name and approved service URLs.
- `brand/lockup.svg` — the one master logo. See `brand/BRAND.md`.
- `brand/icon-192.png`, `brand/icon-512.png`, `brand/icon-maskable-512.png` — exact original Product and desktop icon artwork, byte-checked by the release gate. The maskable icon keeps the mark inside the safe area.
- `tools/verify.mjs` — source integrity and output checks.

## Release gate

- `npm run check` and `npm test` validate candidate and release source.
- `npm run release-check` additionally requires the contract state `released` and the exact `v{contractVersion}` tag in `GITHUB_REF_NAME`.
- Consumers pin a version and its commit on `main` (not a label) and open their own update PRs. This repository never deploys the apps.

## Safety boundaries

- No customer, worker, health, tenant or login data belongs here.
- Product-specific workflows and copy remain in Product. Public marketing claims need their own legal review.
- Never fetch brand assets at runtime. Consume a pinned release during build.
- Brand releases create review PRs, never automatic production deployments.
- Keep design rules aligned without forcing identical screen layouts across different app roles.

## The one logo (v1.4.0)

`brand/lockup.svg` is the only logo. Every icon is drawn from it with `node tools/build-icons.mjs`; never edit an icon by hand. Each app copies these files and its build check fails if any byte differs.

## App icons (v1.7.0)

`app-icons/<app>/` holds each app's tab, phone and taskbar icons: the one logo, emerald for Product, Website and Hub, with a tile colour each for HQ and Readiness. Draw them with `node tools/build-app-icons.mjs` (needs `sharp`). An app copies its own folder to its site root and points its manifest there; its copy of `brand/check-brand.mjs` then checks those files too. An app that has not copied its folder keeps working as before.
