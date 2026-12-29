# Recovery Desk brand

Never edit or add logo or icon files by hand in any app. Change only the master in
`recovery-desk-foundations/brand/`, run `node tools/build-icons.mjs`, release a new version,
and let each app copy the released files. `brand/check-brand.mjs` fails the build if anything drifts.

- Master logo: `brand/lockup.svg` (emerald gradient tile, cream swoosh, gold dot).
- Every icon is drawn from it by `tools/build-icons.mjs`. The share image is `brand/og-image.png`.
- Colours and fonts: `brand/contract.json`, generated into `brand/core.css`.
