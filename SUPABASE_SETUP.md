# Supabase Setup Guide (Simple Roman Urdu)

Ye guide aap ko **free Supabase project** banane, database tayyar karne aur keys save karne mein madad karegi. Sab kuch browser se ho jayega — koi coding nahi karni.

---

## 1. Supabase account aur project banayein

1. `https://supabase.com` kholein → **Start your project** → Google ya GitHub se sign up karein (free plan).
2. **New project** par click karein.
3. Details bharein:
   - **Project name:** `nova-co` (ya jo bhi naam pasand ho)
   - **Database Password:** koi strong password likhein aur **kahin save kar lein** (baad mein zaroorat par sakti hai).
   - **Region:** Pakistan ke qareeb wala region chunein, jaise **Singapore** ya **Mumbai / South Asia**.
4. **Create new project** dabayein aur 1–2 minute wait karein. Project ready hone par dashboard khul jayega.

> Free plan chhote store ke liye kaafi hai (approx 500 MB database aur 1 GB storage). Jab zaroorat pare to plan upgrade ho sakta hai.

---

## 2. Database tables banayein (`schema.sql`)

1. Left menu mein **SQL Editor** kholein → **New query**.
2. Is project ki file **`supabase/schema.sql`** kholein (Notepad ya VS Code mein), poora content copy karein.
3. SQL Editor mein paste karein aur **Run** (green button) dabayein.
4. Neeche **"Success. No rows returned"** aana chahiye.

Is file mein kya banta hai:
- **Tables:** `categories`, `products`, `product_images`, `coupons`, `orders`, `order_items`, `reviews`, `store_settings`, `admin_users`.
- **`place_order()` function:** order sirf isi ke zariye banta hai. Ye server par asli qeemat, stock, coupon aur delivery charge khud check karta hai (client ki bheji hui qeemat par bharosa nahi karta) aur stock kam karta hai.
- **Security (RLS):** har table par Row Level Security on hai:
  - Public sirf active products, categories, approved reviews aur store settings **parh** sakta hai.
  - Reviews koi bhi bhej sakta hai lekin hamesha `is_approved = false` ke saath — admin approve karega tabhi website par dikhenge.
  - Orders, coupons aur admin list public ke liye bilkul band hain.
  - Sirf `admin_users` mein shamil login kiye hue admin ko sab kuch manage karne ki ijazat hai.
- **Storage bucket:** `product-images` (public read, sirf admin upload/delete kar sakta hai) — product photos yahan se aayengi.

> **Pehle `schema.sql` chala chuke hain?** Step 8 mein `orders` table mein `public_token` column aur updated `place_order()` function add hui hai. Naya `schema.sql` dobara SQL Editor mein paste karke Run karein (safe hai, existing data delete nahi hota). Isi tarah updated `seed.sql` bhi dobara run kar sakte hain (missing sample coupon aur sample reviews add ho jayenge, existing products/reviews safe rahenge).

---

## 3. Sample data daalein (`seed.sql`)

1. SQL Editor mein **New query** kholein.
2. **`supabase/seed.sql`** ka poora content copy-paste karein aur **Run** dabayein.
3. Is se 4 categories, 8 placeholder products (photos ke saath), delivery settings (Rs. 250 delivery fee, Rs. 5,000 se upar free), ek sample coupon (`WELCOME10` - 10% off, max Rs. 2,000, min order Rs. 2,500) aur kuch sample reviews (approved + ek pending approval ke liye) insert hote hain. Coupon aur reviews ko baad mein admin panel ya Supabase table se edit/delete kar sakte hain.

**Check karein:** New query mein ye chalayein:

```sql
select count(*) as products from public.products;      -- 8 aana chahiye
select count(*) as categories from public.categories;  -- 4 aana chahiye
select * from public.store_settings;                   -- 1 row
```

---

## 4. Admin login banayein

Admin panel mein login karne ke liye ek user banayein aur usay admin mark karein:

1. Left menu → **Authentication** → **Users** → **Add user** → **Create new user**.
2. **Email:** apna admin email likhein (jaise `admin@yourbrand.com`).
3. **Password:** strong password likhein aur save kar lein.
4. **Auto Confirm User** (ya "Confirm email") wala option on kar dein taake email confirm karna na pare.
5. User ban jane ke baad us ke **User UID** ko copy karein (Users list mein user par click karne par milta hai).
6. SQL Editor mein ye query chalayein (email aur UID apni values se replace karein):

```sql
insert into public.admin_users (user_id)
values ('YAHAN-USER-UID-PASTE-KAREIN')
on conflict (user_id) do nothing;
```

Ya email se bhi kar sakte hain:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'admin@yourbrand.com'
on conflict (user_id) do nothing;
```

> Sirf wohi user admin panel mein login kar sakega jo `admin_users` table mein hai. Baqi koi bhi Supabase Auth user admin nahi ban sakta.

---

## 5. API keys copy karein

1. Left menu → **Project Settings** (gear icon) → **API** (ya **API Keys**).
2. Ye teen cheezein copy karein:

| Cheez | Kahan milti hai | Kis env variable mein jayegi |
|---|---|---|
| **Project URL** | API settings mein `https://xxxx.supabase.co` | `NEXT_PUBLIC_SUPABASE_URL` |
| **anon / publishable key** | API settings mein "anon public" (ya naya "Publishable key") | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **service_role / secret key** | API settings mein "service_role" (ya naya "Secret key") — **ye secret hai** | `SUPABASE_SERVICE_ROLE_KEY` |

> **Zaroori baat:** `service_role` / Secret key kabhi bhi browser wale code mein ya `NEXT_PUBLIC_` ke saath nahi lagani. Ye sirf server par use hogi. Kabhi kisi ko bhejein ya screenshot mein na dikhayein. Agar ghalti se leak ho jaye to Supabase dashboard se key rotate kar dein.

---

## 6. Project mein keys lagayein (`.env.local`)

Project folder `D:\pr` mein ek nayi file banayein jiska naam **`.env.local`** ho, aur us mein likhein:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-OR-PUBLISHABLE-KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-OR-SECRET-KEY
```

- `.env.local` automatically git se ignore hoti hai (commit nahi hogi).
- Netlify par deploy karte waqt yehi char values Netlify ke **Environment variables** mein daalni hongi ([`DEPLOYMENT.md`](./DEPLOYMENT.md) mein detail se bataya gaya hai). Wahan `NEXT_PUBLIC_SITE_URL` apni asli website ka URL hoga.
- `.env.example` sirf namoonay ke liye project mein maujood hai — us mein asli keys na likhein.

---

## 7. Storage bucket check karein

**Storage** menu kholein → **product-images** bucket nazar aana chahiye (schema.sql ne bana diya hoga). Isi bucket mein admin panel se product photos upload hongi, aur unka public URL products ke saath save hoga.

---

## 8. Kaam ki tables ka matlab

- **categories** — shop categories (Furniture, Kitchen & Dining, etc.)
- **products** — product ki tafseel, qeemat, stock, sizes, colors, flags (`is_featured`, `is_new`, `is_best_seller`, `is_active`)
- **product_images** — har product ki photos (order `sort_order` se)
- **coupons** — discount codes (`percentage` ya `fixed`, minimum order, expiry, usage limit)
- **orders / order_items** — customer ke orders aur unke items (qeemat ka snapshot bhi save hota hai); `public_token` order confirmation link ko protect karta hai
- **reviews** — customer reviews; `is_approved` false hone tak public nahi dikhte
- **store_settings** — delivery fee aur free delivery threshold (public parh sakta hai, admin update karta hai)
- **admin_users** — kaun kaun admin panel use kar sakta hai

**Order status values:** `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`
**Payment status values:** `pending`, `paid`, `failed`, `refunded`
**Payment methods:** `cod`, `bank_transfer`

---

## 9. Masla ho to

- **SQL run karte waqt error aaye:** pehle `schema.sql` poora chalaya tha ya nahi check karein. Dono files dobara chalayi ja sakti hain (safe hain).
- **"permission denied" error:** SQL Editor mein `postgres` role se hi run karein (default). Storage policies ke liye bhi SQL Editor hi use karein.
- **Admin login nahi ho raha:** `Authentication → Users` mein user confirm hai? Aur uska UID `admin_users` table mein hai? Email/password bilkul theek hai?
- **Keys ghalat hain:** `.env.local` save karne ke baad dev server (`npm run dev`) restart karein.

Jab ye sab ho jaye to mujhe bata dein — agla step (Step 4) Supabase connection aur admin login banane ka hai.
