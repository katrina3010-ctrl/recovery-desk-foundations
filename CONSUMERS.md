# Consumer wiring and release rules

## Current state

Product, HQ, Website and Company Hub do not yet consume this source. Product/HQ/Website have similar but separately maintained marks and tokens; Hub is a second Vercel project inside the Website repository. The current verified production commits do not prove shared source wiring.

## Required consumer contract

Each app pins one released Foundations version and records its contract version in generated build metadata. The app build must generate or validate its logo and core token inputs from that exact version. A stale or edited generated copy must fail the app's existing check before deployment.

App-specific screens, customer/tenant branding, case workflows, security policy, copy and deployment settings remain owned by each app. The shared contract controls Recovery Desk corporate identity and common facts only.

## Update flow

1. Propose and review a change to this repository.
2. Release a version only after `npm test` passes and the visual mark and token preview are reviewed.
3. Open a consumer PR for Product, HQ and Website. The Website PR updates both Website and Hub.
4. Each PR runs that app's own build, browser, accessibility and security checks.
5. Merge and deploy each app separately after its checks pass.
6. Verify each live app uses the exact approved contract version and update HQ's official launch register.

No runtime fetches, no bulk copying, no direct production push, and no auto-deploy from the Foundations repository.

## Rollback

Consumers pin a version. Revert a consumer to the prior released version through a reviewed PR if a visual or runtime regression is found. Never edit an old release in place.
