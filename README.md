# craft with huria — E-commerce Website

craft with huria furniture, kitchen & dining, bedding aur home fragrance ka Pakistani e-commerce storefront hai — **Next.js 16.5.3 (App Router + Cache Components)** + **Supabase** (database, auth, storage) + **Netlify** par deploy ke liye tayyar.

## Features

- Storefront: Home, Shop (search/filter/sort), Product detail (gallery/zoom/variants/stock/related), Cart drawer + cart page, Wishlist, Checkout (COD + Bank Transfer + coupon + server-side stock/price verification), Order confirmation, Order tracking.
- Reviews (admin-approved), About, Contact (WhatsApp form), FAQ, Shipping, Returns, Privacy, Terms.
- Admin panel (`/admin`): products + images (Supabase Storage), categories, orders/status, coupons, reviews moderation, delivery settings, dashboard summary.
- SEO: metadata + canonicals, JSON-LD (Product, FAQ, Breadcrumb, OnlineStore/WebSite), `robots.txt`, `sitemap.xml`, dynamic Open Graph image.
- Quality: responsive mobile-first UI, Framer Motion animations with reduced-motion support, focus traps + skip links, WCAG-friendly contrast, skeleton loading states.

## Local Setup

```bash
npm install
cp .env.example .env.local   # phir .env.local mein apni Supabase keys bharein
npm run dev
```

`http://localhost:3000` kholein. Supabase setup ke liye [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) parhein.

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Haan (live DB ke liye) | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Haan (live DB ke liye) | Supabase anon / publishable key |
| `NEXT_PUBLIC_SITE_URL` | Production mein haan | Public site URL (`https://your-domain.com`); default `http://localhost:3000` |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server-only secret; current admin/storefront flows RLS + logged-in admin session use karte hain |
| `RESEND_API_KEY` | Optional | Resend API key — naye order par email alert bhejne ke liye (server-only secret) |
| `ORDER_NOTIFY_EMAIL` | Optional | Email address(es) jahan order alert jaye (comma se multiple) |
| `ORDER_NOTIFY_FROM` | Optional | Email sender (Resend verified domain; default `onboarding@resend.dev`) |
| `WHATSAPP_CALLMEBOT_APIKEY` | Optional | CallMeBot API key — naye order par WhatsApp alert bhejne ke liye (server-only secret) |
| `WHATSAPP_NOTIFY_PHONE` | Optional | WhatsApp number with country code (default `923196332334`) |

Keys ke baghair site sample catalog par chalti hai aur `/admin` login par redirect karta hai. Order notification env vars optional hain — na hone par website normally kaam karti hai.

## Scripts

```bash
npm run dev      # development server
npm run lint     # ESLint
npm run build    # production build
npm run start    # production server (build ke baad)
```

## Documentation

- [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) — Supabase project, SQL schema/seed, admin user, Storage aur keys.
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) — Netlify deployment guide, env vars, custom domain aur final test checklist.
- [`PROGRESS.md`](./PROGRESS.md) — step-by-step build log aur pending live tests.

## Tech Stack

Next.js 16.5.3, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Supabase (`@supabase/ssr` + `@supabase/supabase-js`), lucide-react, Netlify (OpenNext adapter, zero-config).
