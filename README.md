# recurva — Software Engineering Partner (Website)

Production-ready, high-performance marketing website for **recurva** built strictly following brand guidelines v3.0, the November 2026 Website Blueprint, and modern scroll choreography principles.

---

## 🚀 Quickstart

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Run production build & typecheck
npm run build

# Preview production build locally
npm run preview
```

---

## 🎨 Design System & Strict Rules

- **Colors:**
  - `Midnight #0B0720` (Background)
  - `Surface #160E38` (Cards)
  - `Deep Violet #25134D` (Raised surfaces)
  - `Violet #6A2FC8` (Buttons & primary actions)
  - `Lavender #9D71E8` (Dark accent — strictly 1 per section)
  - `Lilac #D1B8FF` (Highlights & focus rings)
  - `Mist #F2E9FF` (Light surfaces)
  - `Muted #A79BC4` (Secondary text)
  - `Border #2A1D55` (1px structural borders)
- **Strict Constraints:**
  - **No shadows, glows, blurs, or backdrop-filters.** Depth comes purely from stepping through violet tones and parallax speeds.
  - **No bounce, overshoot, or elastic easing.**
  - **One signature gradient band** on the entire page, positioned directly underneath the hero.
  - Brand name is strictly lowercase **"recurva"**.

---

## ⚙️ Motion Architecture

All animation constants and timings live in a single file:
**`src/animations/tokens.ts`**

- **Smooth Scrolling:** Powered by **Lenis**, integrated with GSAP ScrollTrigger:
  - `lenis.on('scroll', ScrollTrigger.update)`
  - Driven by `gsap.ticker` with `lagSmoothing(0)`
  - Automatically disabled when `prefers-reduced-motion` is detected.
- **ScrollTrigger Registration:** Registered once in `src/animations/gsap.ts`.
- **React StrictMode Safe:** Built using `@gsap/react`'s `useGSAP` with scoped references. All tweens revert cleanly on unmount.
- **GPU-Friendly:** Animates only `transform` and `opacity` (with an accordion grid-template-row exception).

---

## 📝 Editing Copy & Data

All copy lives cleanly in typed data files rather than JSX:
- `src/data/services.ts` — 6 services, titles, descriptions, and "from PKR" tags.
- `src/data/pricing.ts` — Launch, Build, Brand+Build packages, PKR/USD toggle rates, care plans, and pricing notes.
- `src/data/faq.ts` — 6 questions and answers.

---

## 🌐 Deployment

The project produces a standard static single-page bundle (`dist/`) deployable anywhere:
- **Vercel:** `npx vercel` (Root directory: `./`)
- **Netlify:** Drag-and-drop `dist/` or connect Git repo with build command `npm run build` and publish directory `dist`.
- **Cloudflare Pages:** Build command `npm run build`, output directory `dist`.

Set the optional environment variable for contact form submissions:
```env
VITE_FORMSPREE_ID=your_formspree_id
```
