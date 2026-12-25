-- ============================================================================
-- craft with huria — Supabase schema, functions, RLS policies & storage
-- Run this ENTIRE file in Supabase Dashboard → SQL Editor → New query → Run.
-- Safe to run more than once.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  short_description text not null default '',
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  sizes text[] not null default '{}',
  colors jsonb not null default '[]'::jsonb check (jsonb_typeof(colors) = 'array'),
  is_featured boolean not null default false,
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null default '',
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12,2) not null check (discount_value > 0),
  min_order_amount numeric(12,2) not null default 0 check (min_order_amount >= 0),
  max_discount_amount numeric(12,2) check (max_discount_amount is null or max_discount_amount >= 0),
  is_active boolean not null default true,
  starts_at timestamptz,
  expires_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id boolean primary key default true check (id),
  delivery_fee numeric(12,2) not null default 250 check (delivery_fee >= 0),
  free_delivery_threshold numeric(12,2) not null default 5000 check (free_delivery_threshold >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  public_token uuid not null default gen_random_uuid(),
  customer_name text not null,
  customer_email text,
  customer_phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  province text,
  postal_code text,
  country text not null default 'Pakistan',
  notes text,
  payment_method text not null check (payment_method in ('cod', 'bank_transfer')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null check (total >= 0),
  coupon_id uuid references public.coupons(id) on delete set null,
  coupon_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Adds the confirmation token to databases created before Step 8.
alter table public.orders
  add column if not exists public_token uuid not null default gen_random_uuid();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  image_url text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  selected_size text,
  selected_color text,
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 80),
  customer_email text,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 5 and 1500),
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

-- ----------------------------------------------------------------------------
-- 2. Indexes
-- ----------------------------------------------------------------------------

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_active_idx on public.products (is_active);
create index if not exists product_images_product_id_idx on public.product_images (product_id, sort_order);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create unique index if not exists orders_public_token_idx on public.orders (public_token);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists reviews_product_id_idx on public.reviews (product_id, is_approved);
create unique index if not exists coupons_code_upper_idx on public.coupons (upper(code));

-- ----------------------------------------------------------------------------
-- 3. Triggers (updated_at)
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Admin check helper (used by RLS policies)
-- ----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. place_order(): the ONLY way to create an order.
--    Security definer: validates products, prices and stock on the server,
--    applies coupon + delivery rules, creates order + items and reduces stock.
-- ----------------------------------------------------------------------------

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_address_line1 text,
  p_address_line2 text,
  p_city text,
  p_province text,
  p_postal_code text,
  p_notes text,
  p_payment_method text,
  p_coupon_code text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text;
  v_public_token uuid := gen_random_uuid();
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_size text;
  v_color text;
  v_subtotal numeric(12,2) := 0;
  v_coupon public.coupons%rowtype;
  v_has_coupon boolean := false;
  v_discount numeric(12,2) := 0;
  v_delivery numeric(12,2) := 250;
  v_free_threshold numeric(12,2) := 5000;
  v_total numeric(12,2);
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;

  if coalesce(trim(p_customer_name), '') = '' then
    raise exception 'Please enter your full name.';
  end if;

  if coalesce(trim(p_customer_phone), '') = '' then
    raise exception 'Please enter your phone number.';
  end if;

  if coalesce(trim(p_address_line1), '') = '' then
    raise exception 'Please enter your street address.';
  end if;

  if coalesce(trim(p_city), '') = '' then
    raise exception 'Please enter your city.';
  end if;

  if p_payment_method is null or p_payment_method not in ('cod', 'bank_transfer') then
    raise exception 'Please choose a valid payment method.';
  end if;

  select delivery_fee, free_delivery_threshold
    into v_delivery, v_free_threshold
    from public.store_settings
   where id = true;

  if not found then
    v_delivery := 250;
    v_free_threshold := 5000;
  end if;

  v_order_number :=
    'NV-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    id, order_number, public_token, customer_name, customer_email, customer_phone,
    address_line1, address_line2, city, province, postal_code, country, notes,
    payment_method, payment_status, order_status,
    subtotal, discount_amount, delivery_fee, total
  ) values (
    v_order_id, v_order_number, v_public_token, trim(p_customer_name),
    nullif(trim(coalesce(p_customer_email, '')), ''), trim(p_customer_phone),
    trim(p_address_line1), nullif(trim(coalesce(p_address_line2, '')), ''),
    trim(p_city), nullif(trim(coalesce(p_province, '')), ''),
    nullif(trim(coalesce(p_postal_code, '')), ''), 'Pakistan',
    nullif(trim(coalesce(p_notes, '')), ''),
    p_payment_method, 'pending', 'pending',
    0, 0, 0, 0
  );

  for v_item in select t.elem from jsonb_array_elements(p_items) as t(elem)
  loop
    v_quantity := coalesce((v_item->>'quantity')::integer, 0);
    if v_quantity <= 0 or v_quantity > 100 then
      raise exception 'Invalid quantity in cart.';
    end if;

    if (v_item->>'product_id') is null then
      raise exception 'Invalid product in cart.';
    end if;

    select * into v_product
      from public.products
     where id = (v_item->>'product_id')::uuid
       and is_active = true
       for update;

    if not found then
      raise exception 'One of the products in your cart is no longer available.';
    end if;

    if v_product.stock < v_quantity then
      if v_product.stock = 0 then
        raise exception '% is out of stock.', v_product.name;
      else
        raise exception 'Only % left in stock for %.', v_product.stock, v_product.name;
      end if;
    end if;

    v_size := nullif(trim(coalesce(v_item->>'size', '')), '');
    if v_size is not null
       and coalesce(array_length(v_product.sizes, 1), 0) > 0
       and not (v_size = any(v_product.sizes)) then
      raise exception 'Selected size is not available for %.', v_product.name;
    end if;

    v_color := nullif(trim(coalesce(v_item->>'color', '')), '');
    if v_color is not null
       and jsonb_array_length(v_product.colors) > 0
       and not exists (
         select 1
           from jsonb_array_elements(v_product.colors) as e(elem)
          where e.elem->>'name' = v_color
       ) then
      raise exception 'Selected option is not available for %.', v_product.name;
    end if;

    insert into public.order_items (
      order_id, product_id, product_name, product_slug, image_url,
      unit_price, quantity, selected_size, selected_color, line_total
    ) values (
      v_order_id, v_product.id, v_product.name, v_product.slug,
      (
        select pi.url
          from public.product_images pi
         where pi.product_id = v_product.id
         order by pi.sort_order asc, pi.created_at asc
         limit 1
      ),
      v_product.price, v_quantity, v_size, v_color, v_product.price * v_quantity
    );

    update public.products
       set stock = stock - v_quantity
     where id = v_product.id;

    v_subtotal := v_subtotal + (v_product.price * v_quantity);
  end loop;

  if coalesce(trim(p_coupon_code), '') <> '' then
    select * into v_coupon
      from public.coupons
     where upper(code) = upper(trim(p_coupon_code))
       for update;

    if not found then
      raise exception 'This coupon code is not valid.';
    end if;

    if not v_coupon.is_active then
      raise exception 'This coupon code is no longer active.';
    end if;

    if v_coupon.starts_at is not null and now() < v_coupon.starts_at then
      raise exception 'This coupon code is not active yet.';
    end if;

    if v_coupon.expires_at is not null and now() > v_coupon.expires_at then
      raise exception 'This coupon code has expired.';
    end if;

    if v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit then
      raise exception 'This coupon code has reached its usage limit.';
    end if;

    if v_subtotal < v_coupon.min_order_amount then
      raise exception 'This coupon requires a minimum order of Rs. %.',
        to_char(v_coupon.min_order_amount, 'FM999,999,990.00');
    end if;

    if v_coupon.discount_type = 'percentage' then
      v_discount := round(v_subtotal * v_coupon.discount_value / 100, 2);
      if v_coupon.max_discount_amount is not null then
        v_discount := least(v_discount, v_coupon.max_discount_amount);
      end if;
    else
      v_discount := least(v_coupon.discount_value, v_subtotal);
    end if;

    v_has_coupon := true;
  end if;

  if v_subtotal >= v_free_threshold then
    v_delivery := 0;
  end if;

  v_total := greatest(v_subtotal - v_discount, 0) + v_delivery;

  update public.orders
     set subtotal = v_subtotal,
         discount_amount = v_discount,
         delivery_fee = v_delivery,
         total = v_total,
         coupon_id = case when v_has_coupon then v_coupon.id else null end,
         coupon_code = case when v_has_coupon then v_coupon.code else null end
   where id = v_order_id;

  if v_has_coupon then
    update public.coupons
       set used_count = used_count + 1
     where id = v_coupon.id;
  end if;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'public_token', v_public_token,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'delivery_fee', v_delivery,
    'total', v_total
  );
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, text, text, text, text, text, text, jsonb) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. Table privileges
-- ----------------------------------------------------------------------------

revoke all on table
  public.categories,
  public.products,
  public.product_images,
  public.coupons,
  public.store_settings,
  public.admin_users,
  public.orders,
  public.order_items,
  public.reviews
from anon, authenticated;

grant select on table public.categories to anon, authenticated;
grant insert, update, delete on table public.categories to authenticated;

grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

grant select on table public.product_images to anon, authenticated;
grant insert, update, delete on table public.product_images to authenticated;

grant select on table public.reviews to anon, authenticated;
grant insert (product_id, customer_name, customer_email, rating, comment) on table public.reviews to anon;
grant update, delete on table public.reviews to authenticated;

grant select, insert, update, delete on table public.coupons to authenticated;

grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;

grant select on table public.store_settings to anon, authenticated;
grant update on table public.store_settings to authenticated;

grant select on table public.admin_users to authenticated;

-- ----------------------------------------------------------------------------
-- 7. Row Level Security
-- ----------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.coupons enable row level security;
alter table public.store_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- categories
drop policy if exists "Categories are viewable by everyone" on public.categories;
create policy "Categories are viewable by everyone"
  on public.categories for select to anon, authenticated
  using (true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- products
drop policy if exists "Active products are viewable by everyone" on public.products;
create policy "Active products are viewable by everyone"
  on public.products for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- product_images
drop policy if exists "Images of active products are viewable by everyone" on public.product_images;
create policy "Images of active products are viewable by everyone"
  on public.product_images for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
       where p.id = product_id and p.is_active = true
    )
  );

drop policy if exists "Admins can manage product images" on public.product_images;
create policy "Admins can manage product images"
  on public.product_images for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- reviews
drop policy if exists "Approved reviews are viewable by everyone" on public.reviews;
create policy "Approved reviews are viewable by everyone"
  on public.reviews for select to anon, authenticated
  using (is_approved = true);

drop policy if exists "Anyone can submit a review for approval" on public.reviews;
create policy "Anyone can submit a review for approval"
  on public.reviews for insert to anon, authenticated
  with check (is_approved = false);

drop policy if exists "Admins can view all reviews" on public.reviews;
create policy "Admins can view all reviews"
  on public.reviews for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update reviews" on public.reviews;
create policy "Admins can update reviews"
  on public.reviews for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete reviews" on public.reviews;
create policy "Admins can delete reviews"
  on public.reviews for delete to authenticated
  using (public.is_admin());

-- coupons (admin only; anon never reads coupons directly)
drop policy if exists "Admins can manage coupons" on public.coupons;
create policy "Admins can manage coupons"
  on public.coupons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- store_settings (public values, admin can update)
drop policy if exists "Store settings are viewable by everyone" on public.store_settings;
create policy "Store settings are viewable by everyone"
  on public.store_settings for select to anon, authenticated
  using (true);

drop policy if exists "Admins can update store settings" on public.store_settings;
create policy "Admins can update store settings"
  on public.store_settings for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- admin_users (only own membership row)
drop policy if exists "Admins can view their own membership" on public.admin_users;
create policy "Admins can view their own membership"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

-- orders (admin only; created through place_order RPC)
drop policy if exists "Admins can view orders" on public.orders;
create policy "Admins can view orders"
  on public.orders for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- order_items (admin only; created through place_order RPC)
drop policy if exists "Admins can view order items" on public.order_items;
create policy "Admins can view order items"
  on public.order_items for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Storage bucket for product images
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
