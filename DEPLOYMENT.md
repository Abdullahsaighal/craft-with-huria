# Netlify Deployment Guide (Roman Urdu)

Ye guide aap ko craft with huria website **Netlify (free plan)** par live karne, Supabase ko production ke liye tayyar karne aur deploy ke baad final test karne mein madad karegi. Sab kuch browser se ho sakta hai — coding ki zaroorat nahi.

> **Pehle ye zaroori hai:** Supabase project, `schema.sql`, `seed.sql`, admin user aur API keys ke liye pehle [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) follow karein. Agar ye kaam ho chuka hai to aage barhein.

---

## 1. Deploy se pehle checklist

1. Supabase project tayyar hai (free plan chalega).
2. `supabase/schema.sql` aur `supabase/seed.sql` Supabase SQL Editor mein run ho chuke hain.
3. Admin user ban gaya hai aur uska UID `public.admin_users` table mein hai.
4. Storage bucket `product-images` maujood hai.
5. Aap ke paas ye values hain:
   - Supabase **Project URL** (jaise `https://xxxx.supabase.co`)
   - Supabase **anon / publishable key**
   - Supabase **service_role / secret key** (sirf tab jab aage chal kar server-side kaam ke liye chahiye; abhi storefront/admin RLS ke zariye chalta hai — phir bhi secret hai, kabhi `NEXT_PUBLIC_` na lagayein)
6. Local test pass hai:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```
7. `.env.local` mein asli keys hain lekin wo git mein commit **nahi** hongi (`.gitignore` mein `.env*` already ignored hai).

---

## 2. Code ko GitHub par le jayein

Netlify GitHub repo se seedha deploy karta hai. Agar abhi tak git repo nahi bana:

1. GitHub par khali repository banayein (private ya public, dono chalenge), lekin README/gitignore add na karein.
2. Project folder `D:\pr` mein terminal kholein aur chalayein (apna GitHub username/repo name lagayein):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO-NAME.git
   git push -u origin main
   ```

> **Dhyan rakhein:** `.env.local`, `.next/`, `node_modules/` push nahi hone chahiye — `.gitignore` inhein rokta hai. Push karne se pehle `git status` se ek baar check kar lein ke koi secret file stage nahi hui.

Agar code pehle se GitHub par hai to sirf latest changes push karein.

---

## 3. Netlify par site banayein

1. `https://app.netlify.com` kholein aur GitHub se login karein.
2. **Add new site** → **Import an existing project** → **Deploy with GitHub**.
3. GitHub authorize karein aur apni repository select karein.
4. Build settings Netlify khud detect kar lega (Next.js):
   - **Framework preset:** Next.js
   - **Build command:** `npm run build`
   - **Publish directory:** `.next` (isse change na karein; Netlify ka Next.js adapter isi ko use karta hai)
   - **Node version:** project mein `netlify.toml` maujood hai jo Node 22 set karta hai. Netlify 16.5 / Cache Components ko zero-config support karta hai; koi manual plugin install nahi karna padta.
5. **Deploy site** dabane se pehle ya baad mein Environment variables add karein (agli step). Behtar hai pehle add karein phir deploy karein.

---

## 4. Environment variables (sab se aham step)

Netlify dashboard mein: **Site configuration → Environment variables → Add a variable**. Ye 4 variables add karein:

| Variable | Value | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` | Nahi (browser mein safe) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon / publishable key | Nahi (browser mein safe) |
| `NEXT_PUBLIC_SITE_URL` | `https://YOUR-SITE.netlify.app` (ya aap ka custom domain) | Nahi |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role / secret key | **Haan — secret** (optional) |
| `RESEND_API_KEY` | Resend API key (order email alerts) | **Haan — secret** (optional) |
| `ORDER_NOTIFY_EMAIL` | Aap ki email jahan order alert jaye (multiple ho to comma se) | Nahi (optional) |
| `ORDER_NOTIFY_FROM` | Sender email (Resend verified domain) | Nahi (optional) |
| `WHATSAPP_CALLMEBOT_APIKEY` | CallMeBot API key (order WhatsApp alerts) | **Haan — secret** (optional) |
| `WHATSAPP_NOTIFY_PHONE` | Aap ka WhatsApp number country code ke sath (e.g. `923196332334`) | Nahi (optional) |

Zaroori batein:

- `NEXT_PUBLIC_SITE_URL` mein **aakhir mein slash nahi** lagana (`https://nova-co.netlify.app` theek hai).
- Ye URL canonical links, Open Graph image, sitemap, robots.txt aur JSON-LD mein use hota hai. Agar ye ghalat (ya `localhost:3000`) rahe to Google ko galat links jayenge. Sahi URL daal kar **dobara deploy** zaroor karein — ye build-time par set hota hai.
- `NEXT_PUBLIC_` wale variables browser mein nazar aate hain — inmein sirf public keys dalein.
- `SUPABASE_SERVICE_ROLE_KEY` ko kabhi `NEXT_PUBLIC_` na banayein aur kabhi screenshot/chat mein share na karein. Filhal website ke saare admin kaam logged-in user + RLS se hote hain, isliye ye key optional hai; agar add karein to secret mark karein.
- Variables add karne ke baad **Deploys → Trigger deploy → Clear cache and deploy site** karein taake nayi values build mein aayein.

### Naye order par email / WhatsApp alert (optional)

Jab customer website se order place kare to aap ko **email** aur/ya **WhatsApp** par alert mil sakta hai. Dono channels alag alag hain — jo configure karenge sirf wohi chalega. Koi bhi set na ho to website normally kaam karti hai aur order admin panel (`/admin/orders`) mein nazar aata hai. Notification fail hone par bhi order place hota rehta hai (error sirf server logs mein aata hai).

**Email alert (Resend — free tier):**

1. [resend.com](https://resend.com) par account banayein → **API Keys** → nayi key banayein.
2. Env vars add karein:
   - `RESEND_API_KEY` = Resend API key (secret)
   - `ORDER_NOTIFY_EMAIL` = jis email par alert chahiye (multiple ho to comma se: `a@example.com,b@example.com`)
   - `ORDER_NOTIFY_FROM` = sender (optional). Default `onboarding@resend.dev` hai jo Resend testing mein sirf aap ki apni account email par bhej sakta hai. Apna domain verify kar ke `Craft with Huria <orders@yourdomain.com>` set karein.

**WhatsApp alert (CallMeBot — personal WhatsApp, sab se aasan):**

1. Apne phone mein `+34 644 51 95 23` ko contact save karein.
2. WhatsApp par us number ko ye message bhejein: `I allow callmebot to send me messages`
3. Bot reply mein API key dega.
4. Env vars add karein:
   - `WHATSAPP_CALLMEBOT_APIKEY` = bot wali API key (secret)
   - `WHATSAPP_NOTIFY_PHONE` = aap ka WhatsApp number country code ke sath (optional; default `923196332334`)

Local testing ke liye ye variables `.env.local` mein add karein aur `npm run dev` restart karein. Netlify par add karne ke baad **Clear cache and deploy** zaroor karein.

---

## 5. Supabase ko production URL ke liye set karein

Supabase dashboard → **Authentication → URL Configuration**:

1. **Site URL:** `https://YOUR-SITE.netlify.app` (ya custom domain).
2. **Redirect URLs:** `https://YOUR-SITE.netlify.app/**` add karein.

> Abhi admin login email + password se hota hai (OAuth/email links use nahi hote), lekin ye setting rakhna behtar hai taake aage chal kar password reset ya magic link add ho to kaam kare.

---

## 6. Custom domain (optional, lekin professional)

1. Netlify → **Domain management → Add a domain** → apna domain add karein.
2. Netlify jo nameservers ya DNS records deta hai unhein domain registrar (GoDaddy, Namecheap, Cloudflare, etc.) mein set karein.
3. HTTPS certificate Netlify khud (Let's Encrypt) bana deta hai — thori der lag sakti hai.
4. Custom domain chalne ke baad:
   - Netlify mein `NEXT_PUBLIC_SITE_URL` ko naye domain se update karein.
   - Supabase **Site URL / Redirect URLs** mein bhi naya domain add karein.
   - **Clear cache and deploy site** karein.

---

## 7. Deploy ke baad Final Test (manual checklist)

Har item browser mein production URL par check karein (incognito window behtar hai):

### Storefront
- [ ] Home page khul raha hai; hero mein asli catalog ka featured product aur uski photo nazar aa rahi hai.
- [ ] Announcement bar, TrustBar, product page aur cart mein delivery fee / free-delivery threshold wahi hai jo **Admin → Settings** mein set hai (default Rs. 250 / Rs. 5,000).
- [ ] `/shop` — category pills, search, price filter, sort, stock filter kaam kar rahe hain; koi horizontal overflow nahi (mobile 390px par bhi).
- [ ] Product page — gallery zoom/lightbox, variant select, quantity, Add to Cart, Wishlist, related products.
- [ ] Cart drawer + `/cart` — add/remove/quantity update, subtotal, free-delivery progress bar.
- [ ] `/checkout` — COD aur Bank Transfer dono flows, coupon (`WELCOME10`), delivery charge, order place kar ke confirmation page tak jayein.
- [ ] Order confirmation page ka link kaam karta hai; `/track-order` par order number + phone/email se order milta hai.
- [ ] `/wishlist` page par saved items dikhte hain (localStorage browser-specific hota hai).
- [ ] `/faq`, `/about`, `/contact`, `/shipping`, `/returns`, `/privacy`, `/terms` sab 200 par khulte hain; FAQ mein aap ke settings wale delivery numbers dikhte hain.
- [ ] WhatsApp floating button har page par sahi number kholta hai (`src/config/site.ts` mein number change kiya ja sakta hai).
- [ ] Galat URL par custom 404 page aata hai.

### Admin panel
- [ ] `/admin` logged-out state mein `/admin/login` par redirect karta hai.
- [ ] Admin email/password se login hota hai; dashboard par asli counts (products, categories, orders, pending reviews, low stock) dikhte hain.
- [ ] Product create/edit/delete; image upload Supabase Storage (`product-images`) mein jata hai aur storefront par dikhta hai.
- [ ] Category, coupon aur review approve/unapprove/delete kaam karte hain; approved review product page par aata hai.
- [ ] Customer ka test order Admin → Orders mein aa gaya hai; status update (confirm/ship/deliver) track-order page par reflect hota hai.
- [ ] Settings update (delivery fee / free threshold) save hota hai aur storefront par refresh ke baad naya value dikhta hai.
- [ ] Logout ke baad `/admin/products` dobara login par redirect karta hai.

### SEO / Performance / Security
- [ ] `https://YOUR-SITE/robots.txt` — `Disallow: /admin` aur `Sitemap: https://YOUR-SITE/sitemap.xml` dikh raha hai.
- [ ] `https://YOUR-SITE/sitemap.xml` — saare pages/products production domain ke saath hain (agar `localhost:3000` dikhe to `NEXT_PUBLIC_SITE_URL` theek karein aur redeploy karein).
- [ ] Home page ka `view-source` — `<link rel="canonical" href="https://YOUR-SITE">` aur JSON-LD (`OnlineStore`, `WebSite`) mojood hai.
- [ ] WhatsApp/Facebook par link share kar ke preview image (Open Graph) nazar aati hai; `https://YOUR-SITE/opengraph-image-1wp2gd` (ya metadata wala OG URL) 1200×630 PNG return karta hai.
- [ ] Browser console mein koi error nahi; homepage par Network tab mein images optimize ho kar aa rahi hain.
- [ ] Mobile par (ya DevTools 390px) layout theek hai, focus outline nazar aata hai, aur `prefers-reduced-motion` on hone par animations ruk jati hain.

> **Note:** Agar aap ne Supabase keys add nahi ki hain to website sample catalog (demo data) dikhayegi aur admin login redirect karega. Ye expected behaviour hai — keys add kar ke redeploy karein.

---

## 8. Aage ke updates kaise deploy honge

- `main` branch par har `git push` Netlify par automatic naya production deploy trigger karta hai (CI build + deploy).
- Pull requests par Netlify **Deploy Preview** banata hai (agar aap chahein to preview ke liye alag Supabase project use karein taake production data safe rahe).
- Admin panel se products, categories, coupons, orders, reviews aur settings change karne ke liye redeploy ki zaroorat **nahi** — website directly Supabase se parhti hai aur admin actions cache update kar dete hain.
- Brand name, WhatsApp number, address, return window waghera `src/config/site.ts` mein hain; inhein change karne ke baad push/redeploy karein.
- Supabase plan/data ka backup waqtan waqtan Supabase dashboard se le lein.

---

## 9. Netlify CLI (optional — GitHub ke baghair bhi deploy)

Agar GitHub use nahi karna chahte ya local se seedha deploy karna hai:

```bash
npm install -g netlify-cli
netlify login
netlify link            # site select karein ya nayi banayein
netlify env:set NEXT_PUBLIC_SUPABASE_URL "https://YOUR-PROJECT.supabase.co"
netlify env:set NEXT_PUBLIC_SUPABASE_ANON_KEY "YOUR-ANON-KEY"
netlify env:set NEXT_PUBLIC_SITE_URL "https://YOUR-SITE.netlify.app"
netlify deploy --build --prod
```

(`.netlify` folder ko git mein commit na karein — `.gitignore` mein add kar diya gaya hai.)

---

## 10. Masla ho to (Troubleshooting)

| Masla | Wajah / Hal |
|---|---|
| Build fail ho raha hai | Local par `npm run lint && npx tsc --noEmit && npm run build` chalayein. Netlify par Node 22 (`netlify.toml`) aur env variables check karein. `.next` cache clean karke redeploy karein. |
| Site par sample/demo products aa rahe hain | `NEXT_PUBLIC_SUPABASE_URL` ya `NEXT_PUBLIC_SUPABASE_ANON_KEY` missing/ghalat hai. Sahi values daal kar **Clear cache and deploy** karein. |
| Canonical/OG/sitemap mein `localhost:3000` | `NEXT_PUBLIC_SITE_URL` set nahi hua ya build ke waqt maujood nahi tha. Production URL set karke redeploy karein. |
| Admin login baar baar login page par bhej de raha hai | Supabase keys ghalat hain, user confirm nahi hai, ya user ka UID `admin_users` table mein nahi. Aur agar browser mein purani cookies hain to site data clear karein. |
| Admin login ke baad dashboard khali/error | Supabase SQL mein `schema.sql`/`seed.sql` run karein; RLS policies aur `store_settings` row check karein. |
| Uploaded product image nazar nahi aati | Supabase Storage bucket `product-images` public hona chahiye aur image URL `https://<project>.supabase.co/storage/v1/object/public/...` format mein ho. `next.config.ts` mein `*.supabase.co` allowed hai. |
| Admin se product edit kiya magar site par purana data | Page refresh karein; agar phir bhi purana ho to Netlify par redeploy karein. (Admin actions `updateTag` se cache clear karte hain.) |
| WhatsApp link/phone ghalat hai | `src/config/site.ts` mein `whatsapp.display` aur `whatsapp.number` update karke redeploy karein. |
| Password reset/email link kaam nahi kar raha | Supabase **Authentication → URL Configuration** mein production Site URL aur Redirect URLs update karein. |
| Custom domain par SSL error | Netlify → Domain management mein DNS propagation aur HTTPS certificate status check karein (kabhi kabhi 15–60 min lagte hain). |

---

## 11. Aakhri baat

Deploy complete hone ke baad upar wali **Final Test** checklist ek baar poori karein. Koi bhi item fail ho to us ka masla upar troubleshooting table se match karein. Live Supabase (login, CRUD, Storage upload, RLS) aur live Netlify test tab tak pending rahega jab tak asli keys aur deployment na ho jaye.
