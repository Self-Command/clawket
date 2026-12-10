# Clawket Unlocked

Fork of [p697/clawket](https://github.com/p697/clawket) (AGPL-3.0) with the Clawket Pro entitlement
gate removed, so the free tier's one-connection / one-agent ceiling and every other Pro gate are
gone. Everything else is upstream.

## What changed

| File | Change |
| --- | --- |
| `apps/mobile/src/utils/pro.ts` | `resolveProAccessEnabled`, `canAddGatewayConnection`, `canUseConnection`, `canUseAgent`, `canCreateAgent` return `true`; `FREE_CONNECTION_LIMIT` is infinite; `isGraceActive` returns `false`. |
| `apps/mobile/src/contexts/ProPaywallContext.tsx` | `hasProAccess` is always `true`; `showPaywall` always returns `false`, so no paywall can open. |
| `apps/mobile/app.json` | Android package `com.p697.clawket.unlocked`, display name `Clawket Unlocked` — installs beside the store app. |

Billing is also absent at build time: no RevenueCat or PostHog keys are supplied, so the app makes
no subscription or analytics calls. `EXPO_PUBLIC_UNLOCK_PRO=1` is baked in as a second layer.

## Build

`.github/workflows/build-unlocked-apk.yml` runs on pushes to the `unlocked` branch and from the
Actions tab. It produces `clawket-unlocked-3.2.1-arm64.apk` (arm64-v8a, debug-keystore signed) and
attaches it to the `unlocked-v3.2.1` release.

Local build, if you prefer:

```bash
npm ci
cd apps/mobile
cp .env.example .env.local     # then set EXPO_PUBLIC_UNLOCK_PRO=1 and leave RevenueCat/PostHog empty
npx expo prebuild --platform android --no-install
cd android
./gradlew app:assembleRelease -Pclawket.allowDebugReleaseSigning=true -PreactNativeArchitectures=arm64-v8a
```

Requires Node 22, JDK 17, Android SDK 36, NDK 27.1.12297006.
