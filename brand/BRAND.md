# Recovery Desk brand

Never edit or add logo or icon files by hand in any app. Change only the master in
`recovery-desk-foundations/brand/`, run `node tools/build-icons.mjs`, release a new version,
and let each app copy the released files. `brand/check-brand.mjs` fails the build if anything drifts.

- Master logo: `brand/lockup.svg` (emerald gradient tile, cream swoosh, gold dot).
- Every icon is drawn from it by `tools/build-icons.mjs`. The share image is `brand/og-image.png`.
- Colours and fonts: `brand/contract.json`, generated into `brand/core.css`.

## App icons (v1.6.0)

There is one logo and one company colour. Product and Website, which customers see, both use the emerald tile.
HQ (blue), Hub (plum) and Readiness (slate) have a tile colour each for the tab, phone and taskbar icon only,
so people who keep several open can tell them apart. The logo inside each app and on every page does not change.

- Drawn by `tools/build-app-icons.mjs` into `app-icons/<app>/`. Each app copies its own folder only.
- Give a changed icon a new address in the manifest. Chrome does not look for a new picture at an old address,
  so a computer that already has the app keeps showing the old one.
