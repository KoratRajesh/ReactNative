# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Schmooze is a React Native dating app built with Expo (SDK 53), targeting iOS, Android, and Web. It uses TypeScript with a meme-based matching system.

## Development Commands

```bash
# Start dev server (default/staging/production)
yarn start                  # Default dev client
yarn start:stag             # Staging environment
yarn start:prod             # Production environment

# Run on platform
yarn ios                    # iOS
yarn ios:stag               # iOS with staging
yarn android                # Android
yarn android:stag           # Android with staging
yarn web                    # Web (defaults to staging)

# Code quality
yarn lint                   # ESLint with auto-fix
yarn lint:check             # ESLint check only
yarn format                 # Prettier with auto-fix
yarn format:check           # Prettier check only
yarn test                   # Jest tests

# Build & deploy (EAS)
yarn build                  # EAS build (requires -e flag for environment)
yarn submit:staging         # Submit staging build
yarn submit:production      # Submit production build
yarn update:staging         # OTA update to staging channel
yarn update:prod            # OTA update to production channel
```

## Path Aliases

All aliases resolve from `src/`:

- `@api` → `src/api`
- `@components` → `src/components`
- `@foundation` → `src/foundation`
- `@hooks` → `src/hooks`
- `@db` → `src/db`
- `@managers` → `src/managers`
- `@navigation` → `src/navigation`
- `@providers` → `src/providers`
- `@storage` → `src/storage`
- `@types` → `src/types`
- `@utils` → `src/utils`
- `@images` → `src/assets/images`
- `@lottie` → `src/assets/lottie`

## Architecture

### Entry Point & Provider Stack

`index.tsx` sets up the provider hierarchy:
`QueryProvider` → `RealmProvider` → `SafeAreaProvider` → `KeyboardProvider` → `PortalProvider` → `GestureHandlerRootView` → `App`

`src/App.tsx` handles initialization (`useInit`), OTA updates, then renders the `Navigator`.

### Navigation Flows

The Navigator (`src/navigation/Navigator.tsx`) conditionally renders one of these flows based on auth/onboarding state:

- **LoginFlow** – Authentication screens
- **OnboardingFlow** – New user setup
- **PostOnboardingFlow** – Main app experience (tabs, matching, chat)
- **BlockersFlow** – Blocked/banned user states

### API Layer

- `src/api/utils/ApiClient.ts` – Axios-based client with automatic token refresh, client signature generation, and request encryption
- API endpoints are versioned: `v1/`, `v2/`, `v3/`, `v5/` directories under `src/api/`
- `src/api/index.ts` re-exports all endpoint functions

### State Management

- **Zustand** – Auth state (`useAuth` store) and other client-side stores
- **React Query (v4)** – Server state, caching, and data fetching
- **Realm** – Local database for messages, chatrooms, and notifications (schema v3)
- **MMKV** (`primitiveStorage`) – Synchronous key-value storage for flags/preferences
- **Keychain** (`keychainStorage`) – Secure storage for auth tokens

### Hooks Pattern

Domain hooks in `src/hooks/` follow a consistent pattern:
- `use*Query` hooks wrap React Query's `useQuery` for data fetching
- `use*Mutation` hooks wrap React Query's `useMutation` for write operations
- Organized by domain: `matchData/`, `chatData/`, `memeData/`, `auth/`, `onboarding/`, `iap/`, etc.

### Design System (Oasis)

`src/components/oasis/` contains the design system primitives: `Button`, `BottomSheet`, `Modal`, `Icon`, `StyledText`, `Chip`, `Tag`, `Slider`, `Switch`, `ProgressBar`, `Radio`, `Carousel`, etc.

`src/foundation/` defines design tokens: `colors`, `typography`, `dimensions`, `gradients`, `shadows`, `borders`.

### Managers (Singletons)

`src/managers/` contains singleton service classes:
- `AnalyticsManager` – Aggregates events across Mixpanel, WebEngage, Firebase Analytics, Adjust, UXCam, and Embrace
- `NotificationManager` – Push notification handling
- `LocationManager` – Location services
- `ContactsManager` – Device contacts access

### Storage Layer

`src/storage/` provides multiple storage backends:
- `primitiveStorage` – MMKV-based sync storage
- `keychainStorage` – Secure keychain storage
- `asyncStorage` – AsyncStorage wrapper
- `keys.ts` – Central `StorageKeys` enum

## Build Configuration

- **App variants**: Controlled by `APP_VARIANT` env var (`staging` | `production`)
- **EAS Build**: `eas.json` defines `staging` and `production` profiles
- **Firebase**: Separate configs per variant in `config/firebase/{staging,production}/`
- **Babel**: `react-native-reanimated/plugin` must be last in plugins array
- **Patches**: Uses `patch-package` (runs on `postinstall`)

## Key Conventions

- ESLint config extends `@schmooze/eslint-config` + `prettier`
- Prettier config from `@schmooze/prettier-config`
- Husky + lint-staged for pre-commit hooks
- API base URL comes from `Constants.expoConfig.extra.apiOrigin`
- Auth tokens stored in keychain; refresh logic handled automatically by `ApiClient`
