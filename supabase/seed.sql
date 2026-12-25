-- ============================================================================
-- Craft with Huria — Seed data (run AFTER schema.sql)
-- Store settings, coupon and the full handmade gifts & bouquets catalog.
-- Safe to run more than once (replaces the catalog tables each time).
-- ============================================================================

insert into public.store_settings (id, delivery_fee, free_delivery_threshold)
values (true, 250, 5000)
on conflict (id) do nothing;

insert into public.coupons (
  code, description, discount_type, discount_value, min_order_amount,
  max_discount_amount, is_active, usage_limit
)
values (
  'WELCOME10',
  '10% off your first order (sample coupon - edit or remove it anytime)',
  'percentage', 10, 2500, 2000, true, null
)
on conflict (code) do nothing;
-- ============================================================================
-- Craft with Huria — replace the placeholder furniture catalog with the
-- real handmade gifts & bouquets catalog (11 products, 4 categories).
--
-- Run this in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- WARNING: deletes the old placeholder categories/products/reviews first.
-- Orders are kept (their product links become empty, item details stay saved).
-- ============================================================================

delete from public.reviews;
delete from public.product_images;
delete from public.products;
delete from public.categories;

-- ----------------------------------------------------------------------------
-- Categories
-- ----------------------------------------------------------------------------
insert into public.categories (name, slug, description, image_url, sort_order)
values
  (
    'Baby & Newborn Gifts',
    'baby-gifts',
    'Customised hampers, hangers and keepsakes for little ones.',
    '/products/baby-girl-gift-hamper-1.jpg',
    1
  ),
  (
    'Chocolate & Sweet Bouquets',
    'chocolate-bouquets',
    'Handcrafted chocolate bouquets and sweet gift boxes.',
    '/products/dairy-milk-chocolate-bouquet-1.jpg',
    2
  ),
  (
    'Gift Hampers',
    'gift-hampers',
    'Curated hampers for him, her and every special occasion.',
    '/products/mens-grooming-gift-hamper-1.jpg',
    3
  ),
  (
    'Romantic Gifts',
    'romantic-gifts',
    'Teddy bears, bouquets and romantic surprise sets.',
    '/products/romantic-teddy-bouquet-combo-1.jpg',
    4
  );

-- ----------------------------------------------------------------------------
-- Products
-- ----------------------------------------------------------------------------
insert into public.products (
  name, slug, category_id, short_description, description,
  price, compare_at_price, stock, sizes, colors,
  is_featured, is_new, is_best_seller, is_active
)
values
  (
    'Baby Girl Gift Hamper — Mamu-Mami Ki Jaan',
    'baby-girl-gift-hamper',
    (select id from public.categories where slug = 'baby-gifts'),
    'Purple princess-themed baby girl hamper with clothes, shoes and baby care essentials.',
    'A complete welcome gift for a new baby girl — a decorated hanger filled with tiny outfits, soft shoes, baby care products and a cuddly doll, finished with fluffy flowers and a personalised name plaque. Customisable with any name or message you like.',
    10500, null, 8, '{}'::text[],
    '[{"name":"Lilac","hex":"#B794F4"},{"name":"Pink","hex":"#F472B6"}]'::jsonb,
    true, false, true, true
  ),
  (
    'Romantic Teddy, Bouquet & Chocolate Combo',
    'romantic-teddy-bouquet-combo',
    (select id from public.categories where slug = 'romantic-gifts'),
    'Complete surprise set with a large teddy, flower bouquet, chocolate bouquet and balloon décor.',
    'Everything you need for a magical surprise — a large cuddly teddy bear, a hand-tied flower bouquet, a Dairy Milk chocolate bouquet and a butterfly balloon arrangement with fairy lights, styled around a small cake. Colours and message can be customised for birthdays, anniversaries and proposals.',
    13500, null, 8, '{}'::text[],
    '[{"name":"Pink & White","hex":"#F9A8D4"},{"name":"Red","hex":"#EF4444"},{"name":"Lilac","hex":"#C4B5FD"}]'::jsonb,
    true, false, true, true
  ),
  (
    'Customised Baby Hanger Gift Set',
    'customised-baby-hanger-gift-set',
    (select id from public.categories where slug = 'baby-gifts'),
    'Personalised baby clothes hanger with themed decoration and a keepsake name plaque.',
    'A handmade baby clothes hanger gift set, decorated with the baby''s name and charming themed cut-outs. A thoughtful keepsake for newborn welcomes, naming ceremonies and baby showers — customisable in pink, blue or any theme you love.',
    8500, null, 10, '{}'::text[],
    '[{"name":"Pink","hex":"#F472B6"},{"name":"Blue","hex":"#60A5FA"},{"name":"Custom","hex":"#A855F7"}]'::jsonb,
    true, false, true, true
  ),
  (
    'Dairy Milk Chocolate Bouquet',
    'dairy-milk-chocolate-bouquet',
    (select id from public.categories where slug = 'chocolate-bouquets'),
    'Hand-tied bouquet of Cadbury Dairy Milk bars wrapped in blue and white.',
    'A novel bouquet made entirely of Cadbury Dairy Milk bars, hand-wrapped in elegant white and black paper and finished with a blue ribbon and flowers. A perfect surprise for birthdays, anniversaries and thank-yous.',
    3500, null, 20, '{}'::text[],
    '[{"name":"Blue","hex":"#38BDF8"},{"name":"Pink","hex":"#F472B6"},{"name":"Red","hex":"#EF4444"}]'::jsonb,
    true, false, true, true
  ),
  (
    'Men''s Grooming Gift Hamper',
    'mens-grooming-gift-hamper',
    (select id from public.categories where slug = 'gift-hampers'),
    'Black gift box packed with grooming essentials — Nivea, Clear, Vaseline, Oral-B and more.',
    'A ready-to-gift black hamper filled with everyday grooming favourites: Nivea Men face wash, Clear shampoo, Adidas deodorant, Closeup toothpaste, Vaseline lotion, Oral-B toothbrush, a Gillette razor, a soft towel, chocolates and personalised message cards. Perfect for birthdays, Eid and Father''s Day.',
    6500, null, 10, '{}'::text[],
    '[{"name":"Black","hex":"#111827"}]'::jsonb,
    true, false, true, true
  ),
  (
    'Happy Engagement Chocolate Gift Box',
    'engagement-chocolate-gift-box',
    (select id from public.categories where slug = 'chocolate-bouquets'),
    'Personalised Happy Engagement box filled with Dairy Milk bars and a cash note.',
    'Celebrate their engagement with a handmade gift box — a custom Happy Engagement lid, layers of Dairy Milk chocolate bars tied with satin bows and a surprise cash note for the couple. Names, colours and messages can be personalised on request.',
    4500, null, 15, '{}'::text[],
    '[{"name":"Pink","hex":"#EC4899"},{"name":"Lilac","hex":"#C4B5FD"}]'::jsonb,
    false, true, false, true
  ),
  (
    'Personalised Chocolate Bouquet with Frame',
    'personalised-chocolate-bouquet-frame',
    (select id from public.categories where slug = 'chocolate-bouquets'),
    'Chocolate bouquet paired with a personalised framed keepsake and fairy lights.',
    'A unique gift combination — a Dairy Milk bouquet with red flowers and fairy lights, presented alongside a personalised frame featuring your names, date or a special message. Ideal for Eid, anniversaries, weddings and milestone celebrations.',
    5500, null, 12, '{}'::text[],
    '[{"name":"Red & Black","hex":"#DC2626"},{"name":"Blue & White","hex":"#38BDF8"}]'::jsonb,
    false, true, false, true
  ),
  (
    'Luxury Jewellery & Chocolate Gift Box',
    'luxury-jewellery-chocolate-gift-box',
    (select id from public.categories where slug = 'gift-hampers'),
    'Red gift box with a jewellery set, Dairy Milk bouquet, plush toy and fairy lights.',
    'An unforgettable surprise — a plush red gift box holding a traditional gold-tone jewellery set, a Dairy Milk chocolate bouquet wrapped in red roses, a soft plush toy and warm fairy lights. A statement gift for weddings, bridal showers, Eid and anniversaries.',
    12500, null, 6, '{}'::text[],
    '[{"name":"Red","hex":"#B91C1C"}]'::jsonb,
    false, true, false, true
  ),
  (
    'Rose & Cash Gift Box',
    'rose-cash-gift-box',
    (select id from public.categories where slug = 'gift-hampers'),
    'Black keepsake box with a rose bouquet, fairy lights and a cash surprise.',
    'A memorable way to gift money — an elegant black box with Love What You Do lettering, a heart of pink roses lit with fairy lights, scattered rose petals and a cash roll. The cash amount can be customised to suit your budget.',
    8000, null, 10, '{}'::text[],
    '[{"name":"Black","hex":"#000000"},{"name":"Pink","hex":"#F472B6"}]'::jsonb,
    false, true, false, true
  ),
  (
    'Baby Boss Boy Gift Set — Ibrahim Express',
    'baby-boss-boy-gift-set',
    (select id from public.categories where slug = 'baby-gifts'),
    'Blue Baby Boss themed hanger gift set with baby essentials and train décor.',
    'A fun blue-themed gift set for a little boy, built around a decorated hanger with a Baby Boss plaque, train and bunny cut-outs, baby clothes and essential care items. Personalise the name and theme for a truly one-of-a-kind welcome gift.',
    9500, null, 10, '{}'::text[],
    '[{"name":"Blue","hex":"#2563EB"}]'::jsonb,
    false, true, false, true
  ),
  (
    'Baby Boy Diaper Cake',
    'baby-boy-diaper-cake',
    (select id from public.categories where slug = 'baby-gifts'),
    'Two-tier nappy cake decorated with a cute elephant, bunnies and BOY banner.',
    'A practical and adorable gift for new parents — a two-tier cake made from quality baby nappies, wrapped with satin ribbon and decorated with a sweet elephant topper, bunnies and cloud cut-outs. A show-stopping centrepiece for baby showers and newborn gifts.',
    5500, null, 12, '{}'::text[],
    '[{"name":"Blue","hex":"#60A5FA"}]'::jsonb,
    false, true, false, true
  );

-- ----------------------------------------------------------------------------
-- Product images (served from the site's /public/products folder)
-- ----------------------------------------------------------------------------
insert into public.product_images (product_id, url, alt, sort_order)
select p.id, v.url, v.alt, v.sort_order
from (
  values
    ('baby-girl-gift-hamper', '/products/baby-girl-gift-hamper-1.jpg', 'Purple princess-themed baby girl gift hamper with clothes, shoes and baby care products', 0),
    ('baby-girl-gift-hamper', '/products/baby-girl-gift-hamper-2.jpg', 'Baby girl gift hamper being presented to new parents', 1),
    ('romantic-teddy-bouquet-combo', '/products/romantic-teddy-bouquet-combo-1.jpg', 'Large teddy bear, flower bouquet, chocolate bouquet and butterfly balloon décor', 0),
    ('romantic-teddy-bouquet-combo', '/products/romantic-teddy-bouquet-combo-2.jpg', 'Couple celebrating with a teddy bear, flower bouquet and balloon setup', 1),
    ('romantic-teddy-bouquet-combo', '/products/romantic-teddy-bouquet-combo-3.jpg', 'Teddy bear, flower bouquet and Dairy Milk chocolate bouquet surprise', 2),
    ('romantic-teddy-bouquet-combo', '/products/romantic-teddy-bouquet-combo-4.jpg', 'Close-up of teddy bear with flower and chocolate bouquets', 3),
    ('customised-baby-hanger-gift-set', '/products/customised-baby-hanger-gift-set-1.jpg', 'Personalised pink baby clothes hanger gift set with the name Zainab Naaz', 0),
    ('customised-baby-hanger-gift-set', '/products/customised-baby-hanger-gift-set-2.jpg', 'Pink baby hanger gift set with clothes hangers and baby shoe decorations', 1),
    ('dairy-milk-chocolate-bouquet', '/products/dairy-milk-chocolate-bouquet-1.jpg', 'Hand-tied Cadbury Dairy Milk chocolate bar bouquet with blue ribbon and flowers', 0),
    ('mens-grooming-gift-hamper', '/products/mens-grooming-gift-hamper-1.jpg', 'Black men''s grooming gift hamper with Nivea, Clear, Adidas, Vaseline and Oral-B products', 0),
    ('mens-grooming-gift-hamper', '/products/mens-grooming-gift-hamper-2.jpg', 'Men''s grooming hamper with chocolate bars and personalised gift tags', 1),
    ('engagement-chocolate-gift-box', '/products/engagement-chocolate-gift-box-1.jpg', 'Happy Engagement chocolate gift box with Dairy Milk bars and a cash note', 0),
    ('engagement-chocolate-gift-box', '/products/engagement-chocolate-gift-box-2.jpg', 'Close-up of the personalised Happy Engagement gift box lid', 1),
    ('personalised-chocolate-bouquet-frame', '/products/personalised-chocolate-bouquet-frame-1.jpg', 'Personalised framed keepsake with Dairy Milk chocolate bouquet and red flowers', 0),
    ('luxury-jewellery-chocolate-gift-box', '/products/luxury-jewellery-chocolate-gift-box-1.jpg', 'Red luxury gift box with a gold-tone jewellery set, Dairy Milk bouquet and plush toy', 0),
    ('rose-cash-gift-box', '/products/rose-cash-gift-box-1.jpg', 'Black gift box with pink rose bouquet, fairy lights and a cash note', 0),
    ('baby-boss-boy-gift-set', '/products/baby-boss-boy-gift-set-1.jpg', 'Blue Baby Boss themed baby boy gift set with train decorations and baby products', 0),
    ('baby-boy-diaper-cake', '/products/baby-boy-diaper-cake-1.jpg', 'Two-tier baby boy diaper cake decorated with an elephant, bunnies and BOY blocks', 0)
) as v(slug, url, alt, sort_order)
join public.products p on p.slug = v.slug;

-- ----------------------------------------------------------------------------
-- Optional sample reviews (approved and visible on product pages)
-- ----------------------------------------------------------------------------
insert into public.reviews (product_id, customer_name, rating, comment, is_approved, approved_at)
select p.id, v.customer_name, v.rating, v.comment, true, now()
from public.products p
join (
  values
    ('baby-girl-gift-hamper', 'Ayesha K.', 5, 'Ordered this for my niece''s arrival and my sister loved it. The packing and details were even prettier in person.'),
    ('baby-girl-gift-hamper', 'Hamza R.', 5, 'Beautiful hamper with everything a new baby needs. The name plaque was customised exactly as we asked.'),
    ('romantic-teddy-bouquet-combo', 'Sana M.', 5, 'Booked the romantic combo for our anniversary and it looked stunning. The teddy and bouquets were lovely quality.'),
    ('customised-baby-hanger-gift-set', 'Maryam T.', 5, 'The hanger set was so neatly made and the name lettering was perfect. Everyone at the baby shower asked where it was from!'),
    ('dairy-milk-chocolate-bouquet', 'Usman J.', 5, 'Sent this chocolate bouquet to my friend and she was delighted. Fresh stock and lovely wrapping.'),
    ('mens-grooming-gift-hamper', 'Nida H.', 5, 'Bought the grooming hamper for my husband''s birthday and he loved it. Genuine products and beautiful presentation.')
) as v(slug, customer_name, rating, comment) on v.slug = p.slug;

