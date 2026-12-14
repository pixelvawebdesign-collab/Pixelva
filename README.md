# Pixelva 3D Store

A bilingual (Persian/English), immersive 3D technology storefront demo.

## Stack

- Next.js 15 + React 19 + TypeScript
- Three.js, React Three Fiber and Drei for 3D scenes
- Framer Motion for interface transitions
- GSAP reserved for upcoming scroll choreography

## Requirements

- Node.js 20.9+
- npm

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm run start
```

## Railway

Connect this repository's `main` branch to a Railway service. Railway should detect the Node application from `package.json` and use the build/start scripts. No environment variables are required for this starter.

## Current scope

This is the first runnable foundation: responsive bilingual landing page, RTL/LTR switching, and an interactive Three.js hero scene. Product catalog, real price feeds, demo cart/orders, and Supabase-backed data are planned next. No real checkout or payment is implemented.
