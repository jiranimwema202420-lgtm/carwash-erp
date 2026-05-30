# AutoGlow Services - Premium Telemetry Portal

AutoGlow Services is a production-grade, high-fidelity auto detailing and facility care management platform. Built with **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS v4**, the application features an ultra-premium dark glassmorphic design language inspired by modern tech hubs (Linear, Stripe, Vercel) with integrated real-time tracking, smart QR ticket scanners, and automated Safaricom M-Pesa checkouts.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/) with Turbopack compilers.
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict compiler type-checking).
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) using variables `@theme` and animated gradients.
- **Interactions**: [Framer Motion](https://www.framer.com/motion/) for custom micro-borders and spring physics.
- **State Management**: [Zustand](https://zustand.tech/) for hydrated client-side queue pipelines.
- **Database / Auth**: [Firebase SDK](https://firebase.google.com/) (Auth & Firestore) with zero-config local sandbox fallbacks.
- **Telemetry Integrations**: Google Gemini REST APIs, Google Maps, and Safaricom M-Pesa STK Push checkouts.

---

## 📂 Scalable Architecture Layout

```text
src/
 ├── app/                    # Next.js App Router Viewports & Pages
 │    ├── (auth)/            # Auth pages (login, onboarding, admin-login)
 │    ├── (public)/          # Landing page, bookings, contact, pricing views
 │    ├── dashboard/         # Dashboard Shell routes (admin, customer, staff)
 │    ├── globals.css        # Entry styles importing styles/globals.css
 │    └── layout.tsx         # Root Server layout rendering ClientOnlyWidgets
 ├── components/             # Reusable UI & Layout Components
 │    ├── layout/            # Sidebar, Navbar, ClientOnlyWidgets wrapper
 │    └── shared/            # Reusable shared elements (GlassCard, StatsCard, etc.)
 ├── hooks/                  # Custom React hooks (useBooking, useAnalytics, useAuth)
 ├── lib/                    # Firebase clients, M-Pesa gateways, Gemini engines
 ├── providers/              # Context Providers (ThemeProvider, ToastProvider)
 ├── store/                  # Central Zustand state stores
 └── styles/                 # Tailwind CSS v4 design variables & keyframe definitions
```

---

## 🌟 Premium Features & Custom Optimizations

### 1. Dynamic Aurora Backdrop & Themes
The system supports two primary premium dark themes mapping dynamically to root class selectors (`.dark` and `.deep-space`) without inline JS style blocks. The backdrop is hardware-accelerated (`transition: background 1s`) and shifts dynamically via CSS `@keyframes aurora`:
- **Glassmorphism Dark** (`.dark`): Sleek cyan-bezel glow (`#00f0ff`) with shifting indigo radial gradients.
- **Deep Space Aurora** (`.deep-space`): Premium rose-bezel glow (`#ec4899`) with shifting violet-rose aurora mesh gradients.

### 2. Client-Only Widgets Bundle Optimization
To satisfy Server Component constraints in Next.js 15, we decoupled browser-only dynamic lazy-load modules (using `{ ssr: false }`) from `layout.tsx`. All global overlays (such as the `<AiChatbot />` and `<PwaInstallBanner />`) are moved inside the `"use client"` [ClientOnlyWidgets.tsx](file:///c:/Users/HP/carwash%20web/src/components/layout/ClientOnlyWidgets.tsx) component. This significantly shrinks the critical render CSS/JS bundle sizes, resulting in a faster First Contentful Paint.

### 3. Reactive Profile details Synchronization
We built a premium **Profile Information Editor** inside the system preferences view ([settings/page.tsx](file:///c:/Users/HP/carwash%20web/src/app/dashboard/settings/page.tsx)). Changes to Display Name and Safaricom lines are validated and saved to Firestore. Because the Booking/Order Wizard reactively listens to the active `profile` context, saving edits immediately pre-populates name/phone details inside the checkout inputs!

### 4. Administrative Console Isolation
We created a separate, dedicated administrative login pipeline at `/admin-login` featuring a custom telemetry interface. Non-admin roles (customers/staff) attempting this path are intercepted, signed out immediately via `logout()`, and blocked with a warning alert, strictly enforcing access control guidelines.

### 5. Custom themed Google Map Yard Locator
We embedded a secure Google Map pointing directly near Brookshine School, **Kamulu, Kenya** inside a styled [contact/page.tsx](file:///c:/Users/HP/carwash%20web/src/app/(public)/contact/page.tsx) GlassCard. It uses custom dark-theme CSS filters (`grayscale(80%) invert(90%) contrast(120%)`) to blend organically into the dark telemetry visual palette.

---

## 🚀 Getting Started

### 1. Installation
Bootstrap dependencies:
```bash
npm install
```

### 2. Configure Environment Parameters
Configure environment keys in a local `.env.local` file:
```env
# Client-Side Firebase Keys
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyA1...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=autoglow-services-dev

# Google Gemini API key (Optional - Activates dynamic streaming chatbot context)
# GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Launch Development Server
```bash
npm run dev
```

---

## ⚡ Automated Integration Tests

Verify state compilation, data synchronization pipelines, and transactions logic out-of-the-box using our dedicated Node integration tests:

- **E2E Booking Wizard Simulator**: Executes simulated packages selection, date/time capacity checkers, mock STK Push checkouts, and active QR pass ticket generation.
  ```bash
  node src/lib/test-e2e-booking.js
  ```
- **Admin Shard Financial Analyzer**: Validates multi-preset date range filters (`today`, `7days`, `all`), aggregates gross sales, computes average ticket sizes, and verifies CSV transaction compilations.
  ```bash
  node src/lib/test-admin-sync.js
  ```
