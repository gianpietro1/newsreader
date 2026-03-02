# CLAUDE.md — NewsReader

## What this project is
React Native 0.84, bare CLI (no Expo). iOS + Android. TypeScript strict.
News reader: Home, Article Detail, Search, Settings.
Bottom tab navigator + nested native stacks.

## Stack
React Native 0.84 / TypeScript (strict) / React Navigation 7
AsyncStorage / StyleSheet / Hermes V1

## Structure
src/screens/        One file per screen
src/navigation/     AppNavigator.tsx — all routing
src/services/       newsApi.ts — all API calls
src/hooks/          useSettings.ts, useBookmarks.ts
src/types/          news.ts, navigation.ts
src/components/     Shared UI

## Conventions
- Functional components only, no class components
- Named exports for components, default exports for screens
- No `any` type — typed promises throughout
- Navigation types in src/types/navigation.ts
- React Navigation 7 API only (not v6 patterns)

## What to avoid
- No Expo packages
- No Flipper — use React Native DevTools
- No Redux/MobX — local state and hooks only
