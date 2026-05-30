# AutoGlow Services - AI Agent Technical Handbook

Welcome, Agent! This document provides a highly structured engineering layout, stack specification, state patterns, and development guidelines for the **AutoGlow Services** platform. Use this as your compass when implementing features or resolving issues in this repository.

---

## 🚀 1. Technology Stack Specification

- **Core Framework**: [Next.js 15.x](https://nextjs.org/) (App Router layout pipelines).
- **Styling Engine**: [Tailwind CSS v4](https://tailwindcss.com/) (modern CSS-in-JS variables mapping).
- **Interactive Layers**: [Framer Motion](https://www.framer.com/motion/) (micro-animations, spring state transitions).
- **Iconography**: [Lucide React](https://lucide.dev/) (consistent vector graphics system).
- **Backend Architecture**: [Firebase Client SDK](https://firebase.google.com/docs/web/setup) (Authentication, Firestore document collections).
- **Payment Pipeline**: Safaricom M-Pesa STK Push REST API gateways.

---

## 🎨 2. Design Tokens & Visual Theme System

AutoGlow uses an ultra-premium, dark-mode glassmorphic telemetry theme. Ensure all new components strictly inherit this design language.

### Theme Variables (`src/styles/globals.css`)
We support two primary premium dark themes mapping dynamically to `html` root class selectors:

1. **Glassmorphism Dark** (`.dark`):
   - **Backdrop**: Shifting cyan/indigo radial gradients (`#030303` base).
   - **Colors**: Neon Cyan (`#00f0ff`), Purple (`#bd00ff`), Pink (`#ff007a`).
2. **Deep Space Aurora** (`.deep-space`):
   - **Backdrop**: Deep violet/rose auroral mesh gradients (`#020204` base).
   - **Colors**: Lavender Purple (`#a855f7`), Hot Pink (`#ec4899`), Rose Red (`#e11d48`).

### Styling Presets
- **Glass Panel**: Use `.glass-panel` for thick, structural components (blur 20px, subtle border).
- **Glass Card**: Use `.glass-card` for individual clickable grid cards.
- **Dynamic Backdrop**: The main background is hardware-accelerated (`transition: background 1s`) and shifts dynamically via `@keyframes aurora` (200% width).

---

## 📂 3. Repository Architecture & Key Routes

```text
├── public/                 # Static assets, manifests, and QR code targets
├── src/
│   ├── app/                # Next.js App Router Tree
│   │   ├── (auth)/         # Auth pages (login, onboarding, registration)
│   │   │   ├── login/      # Standard customer portal credentials login
│   │   │   └── admin-login/# Strict console login (Blocks customer/staff roles)
│   │   ├── (public)/       # Landing page, bookings, contact, pricing views
│   │   ├── dashboard/      # Unified portal layout pipeline
│   │   │   ├── admin/      # Management telemetry dashboards & CSV exporters
│   │   │   ├── customer/   # QR pass checkers & payment timelines
│   │   │   └── staff/      # Detailing bay checklists queue
│   │   └── globals.css     # Entry styles importing styles/globals.css
│   ├── components/         # Structural & Shared components
│   │   ├── auth/           # Route guards (ProtectedRoute.tsx)
│   │   ├── dashboard/      # Occupancy controls, Revenue charts, AI chatbox
│   │   ├── layout/         # Sidebar, Navbar, ClientOnlyWidgets.tsx wrapper
│   │   └── shared/         # Premium glass buttons, cards, skeletons
│   ├── hooks/              # Custom React Hooks
│   │   ├── useAnalytics.ts # Shard arithmetic, financial aggregators
│   │   ├── useBooking.ts   # Scheduling wizards, payment checkouts
│   │   └── useAuth.ts      # Authentication wrapper
│   ├── lib/                # Telemetry cores, AI predictions, Firebase SDK
│   └── providers/          # Theme, Auth, Toast contexts
```

---

## 🔒 4. Critical Architectural Conventions

### A. Next.js Server Components vs. Client-Only Widgets
Because the root layout `src/app/layout.tsx` is a Next.js Server Component, it **cannot** contain client-side dynamic lazy-loads (`ssr: false`) directly.
- **Rules**: Always import the `<ClientOnlyWidgets />` component statically. 
- **Implementation**: Move all browser-only dynamic widgets (such as `<AiChatbot />` or `<PwaInstallBanner />`) inside the `"use client"` [ClientOnlyWidgets.tsx](file:///c:/Users/HP/carwash%20web/src/components/layout/ClientOnlyWidgets.tsx) component.

### B. Reactive Auth Profile Synchronization
The customer booking wizard dynamically binds profile parameters on load:
- **Profile Page**: Located inside the System Settings dashboard ([settings/page.tsx](file:///c:/Users/HP/carwash%20web/src/app/dashboard/settings/page.tsx)).
- **Auth Provider**: Context implements `updateProfile(displayName, phoneNumber)` committing changes to Firestore and locally.
- **Sync Hook**: The wizard hook `useBooking.ts` registers a `useEffect` observer listening directly to `profile`. Edits made in settings instantly pre-populate inside the order reservation inputs!

### C. M-Pesa STK Push Payment Lifecycle
All payments follow this secure workflow:
1. User provides Safaricom phone number in step 3.
2. Checkout engine triggers `addDocToCol` inside Firestore to create a pending booking node.
3. System sends STK push prompt via `/api/mpesa/stkpush`.
4. Chat UI enters waiting state and polls `/api/mpesa/query?paymentId=...` checking for callback status.
5. On success, an active QR pass entry ticket is auto-generated inside collections.

---

## 🛠 5. Verification & Test Shards

To verify structural, state, and algebraic changes, run our dedicated Node integration tests from the root of the project:
- **E2E Booking Wizard Simulator**: Simulates packages selection, scheduling calendar bounds, STK push prompt dispatch, and QR ticket generation.
  ```bash
  node src/lib/test-e2e-booking.js
  ```
- **Admin Shard Financial Analyzer**: Validates algebraic metrics calculations, date-preset filters (`today`, `7days`, `all`), and CSV transaction downloads.
  ```bash
  node src/lib/test-admin-sync.js
  ```

Ensure all verification runs complete with `✔ SUCCESS` indicators before committing changes.
