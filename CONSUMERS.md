# Consumer wiring and release rules

## Current state

The four public services are Product, HQ, Website and Company Hub. Product, HQ and Website/Hub each consume Foundations through a pinned, checked-in copy and a focused consumer PR. Website and Hub share one Git repository but have separate Vercel builds. A passing consumer check proves that source tree's pin and guard; it does not prove that its PR is merged or production has deployed it.

Readiness Centre is a fifth, private owner workspace. It also pins and checks the same Foundations release, but it is deliberately not listed as a public service in `brand/contract.json` and must never be included in public service links or customer packs.

## Required consumer contract

Each consumer pins one released Foundations version and source commit in a lock file and checks every vendored Foundation file against its recorded hash. Build checks must verify the visible shared logo/icon and the complete light-theme mappings used by that app. A stale or edited copy must fail before deployment. Do not claim runtime metadata or atomic deployment unless those mechanisms are added and evidenced. Foundations provides brand values and shared public facts only; each app keeps its own screens, workflows, light/dark behaviour and security policy.

App-specific screens, customer/tenant branding, case workflows, security policy, copy and deployment settings remain owned by each app. The shared contract controls Recovery Desk corporate identity and common facts only.

## Update flow

1. Propose and review a change to this repository.
2. Every change to `brand/` or `app-icons/` raises the version in `brand/contract.json` and `package.json`. Release a version only after `npm test` passes and the visual mark and token preview are reviewed.
3. A scheduled update workflow in each consumer repo reads `main` here: the version in `brand/contract.json` and the commit it came from. No label is needed. A lower version than the one in use, or changed files under the same version, stops the update. Only a higher version is brought in, by opening an app-local PR with that repo's `GITHUB_TOKEN`.
4. Each PR runs that app's own build, browser, accessibility and security checks. Website and Hub share one consumer repo but keep separate Vercel builds.
5. Merge and deploy each app separately after its checks pass. A multi-repository release is not atomic; keep its rollout register explicit while consumers are at different versions.
6. Verify each live app uses the exact approved contract version and update HQ's official launch register. A local pin or green preview is not production evidence.

No runtime fetches, no bulk copying, no direct production push, and no auto-deploy from the Foundations repository.

## Rollback

Consumers pin a version. Revert a consumer to the prior released version through a reviewed PR if a visual or runtime regression is found. Never edit an old release in place.
