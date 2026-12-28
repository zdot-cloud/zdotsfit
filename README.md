# ZdotsFit

Minimal, matte frosted-glass **Fitness Tracking & Daily Routine Manager** mobile app built with **React Native (Expo)**, **TypeScript**, and **Firebase**.

## Highlights

- **True OLED Pure Black (`#000000`) Dark Mode** for AMOLED battery saving + crisp **Light Mode**
- **Liquid Frosted Floating Bottom Navigation Bar** with interactive drag/swipe spring physics, velocity stretch, edge rubber-banding, and haptic feedback
- **Daily Task & Routine Manager** with recurring daily habits, priorities, due times, category filters, and one-tap checkoffs on Home
- **Workouts & Exercise Library** — 30+ bilingual (`EN` / `বাংলা`) exercises, templates, live sets/reps/weight logger, automatic rest timer, and Personal Record (PR) detection
- **Live Step Counter & Hydration Tracker** — 3-ring SVG activity rings, `expo-sensors` pedometer sync, and one-tap water logging
- **Nutrition & Bangladeshi Food Presets** — daily calorie budget, Protein/Carbs/Fat macro bars, custom foods, and everyday Bangladeshi + global staples
- **GPS Route Tracking & Progress Analytics** — live Run/Walk/Cycle map polyline, pace/distance HUD, weight & BMI logger, and 7-day SVG charts
- **Offline-First + Firebase Sync** — works immediately with local AsyncStorage and syncs automatically to Cloud Firestore when configured

## Project Structure

- `src/app/` — Expo Router screens (`(auth)`, `(tabs)`, `tasks`, `workout/active-session`, `settings`)
- `src/components/` — `LiquidGlassTabBar`, `AmbientBackdrop`, `GlassCard`, `ActivityRings`, `MiniCharts`, `GpsRouteMap`
- `src/store/` — Persisted Zustand stores (`useFitnessStore`, `useSettingsStore`)
- `src/services/firebase/` — Firebase Auth & offline-first Firestore sync
- `firestore.rules` — Strict owner-only Cloud Firestore Security Rules
- `landing/` — Standalone OLED glass landing page (`landing/index.html`) and Android APK (`landing/downloads/ZdotsFit-v1.0.0.apk`)

## Local Development

```bash
npm install
npm start
```

### Typecheck & Unit Tests

```bash
npm run typecheck
npm test
```

### Firebase Setup (Optional)

Copy `.env.example` to `.env` and fill in your Firebase Web SDK keys. Without `.env`, ZdotsFit runs in instant offline local mode.
