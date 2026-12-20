-- Kalaasetu v1 Seed Data: Belagavi Pilot
-- 4 categories, 3 demo artisans, 14 demo products, 2 single enquiries, 2 bulk enquiries

insert into public.categories (id, name_kn, name_en, craft_type) values
  ('handloom-saree', 'ಕೈಮಗ್ಗ ಸೀರೆಗಳು', 'Handloom Sarees', 'textile'),
  ('terracotta', 'ಮಣ್ಣಿನ ಪಾತ್ರೆಗಳು', 'Terracotta & Pottery', 'pottery'),
  ('bamboo-craft', 'ಬಿದಿರಿನ ಕರಕುಶಲ', 'Bamboo Craft', 'bamboo'),
  ('embroidery', 'ಕಸೂತಿ ಕಲೆ', 'Embroidery & Textile', 'embroidery')
on conflict (id) do nothing;

insert into public.artisans (id, name, phone, place, craft, skills, experience, language_pref, profile_photo_url) values
  (
    'artisan-laxmi',
    'Laxmi Kulkarni',
    '9845011223',
    'Shahapur, Belagavi',
    'Shahapur Handloom Saree Weaving & Kasuti',
    'Kondi interlock border, natural indigo dyeing, cotton-silk warp weaving, Kasuti embroidery',
    18,
    'kn-IN',
    '/images/crafts/artisan-laxmi.svg'
  ),
  (
    'artisan-basappa',
    'Basappa Kumbhar',
    '9900122334',
    'Khanapur, Belagavi',
    'Traditional Kumbhar Terracotta',
    'Wheel-thrown cooling matkas, festive clay diyas, natural red-clay burnishing',
    24,
    'kn-IN',
    '/images/crafts/artisan-basappa.svg'
  ),
  (
    'artisan-mahadev',
    'Mahadev Koravi',
    '9448122335',
    'Bailhongal, Belagavi',
    'Traditional Bamboo Basketry & Lighting',
    'Split bamboo weaving, grain winnowing trays (soopa), eco-friendly lampshades',
    21,
    'kn-IN',
    '/images/crafts/artisan-mahadev.svg'
  )
on conflict (id) do nothing;

insert into public.products (id, artisan_id, title_kn, title_en, description_kn, description_en, category, price_min, price_max, price_breakdown, images, status) values
  (
    'prod-indigo-saree',
    'artisan-laxmi',
    'ನೀಲಿ ಶಾಹಾಪುರ ಕೈಮಗ್ಗ ಸೀರೆ',
    'Indigo Shahapur Handloom Saree',
    'ಬೆಳಗಾವಿಯ ಶಾಹಾಪುರದಲ್ಲಿ ನೈಸರ್ಗಿಕ ನೀಲಿ ಬಣ್ಣದಿಂದ ನೇಯ್ದ ಶುದ್ಧ ಹತ್ತಿ-ರೇಷ್ಮೆ ಕೈಮಗ್ಗ ಸೀರೆ. ಸಾಂಪ್ರದಾಯಿಕ ದೇವಾಲಯದ ಅಂಚಿನೊಂದಿಗೆ.',
    'Handwoven cotton-silk saree dyed in rich natural indigo from Shahapur, Belagavi. Finished with a traditional temple border and breathable drape.',
    'handloom-saree',
    2200,
    2750,
    '{"material_cost": 950, "labour_hours": 18, "labour_cost": 1080, "similar_avg": 2550, "explanation_en": "Material ₹950 + 18 hrs weaving (₹1,080). Similar Belagavi handloom sarees sell around ₹2,550.", "explanation_kn": "ಸಾಮಗ್ರಿ ₹950 + 18 ಗಂಟೆ ನೇಯ್ಗೆ (₹1,080). ಇದೇ ರೀತಿಯ ಬೆಳಗಾವಿ ಸೀರೆಗಳ ಸರಾಸರಿ ಬೆಲೆ ₹2,550."}'::jsonb,
    '["/images/crafts/indigo-saree.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-shahapur-maroon',
    'artisan-laxmi',
    'ಕೆಂಪು-ಚಿನ್ನದ ಶಾಹಾಪುರ ಹಬ್ಬದ ಸೀರೆ',
    'Maroon Zari Shahapur Festive Saree',
    'ಹಬ್ಬ ಮತ್ತು ವಿಶೇಷ ಸಂದರ್ಭಗಳಿಗಾಗಿ ಶುದ್ಧ ಜರಿ ಅಂಚಿನೊಂದಿಗೆ ಕೈಯಿಂದ ನೇಯ್ದ ಗಾಢ ಕೆಂಪು ಸೀರೆ.',
    'Rich maroon handloom saree featuring antique gold zari stripes along the pallu, crafted for festivals and family gatherings.',
    'handloom-saree',
    2800,
    3400,
    '{"material_cost": 1250, "labour_hours": 22, "labour_cost": 1320, "similar_avg": 3200, "margin_note": "10% artisan margin for zari care & packaging", "explanation_en": "Material ₹1,250 + 22 hrs weaving (₹1,320). Comparable festive weaves average ₹3,200.", "explanation_kn": "ಸಾಮಗ್ರಿ ₹1,250 + 22 ಗಂಟೆ ನೇಯ್ಗೆ (₹1,320). ಹಬ್ಬದ ಸೀರೆಗಳ ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ₹3,200."}'::jsonb,
    '["/images/crafts/shahapur-maroon-saree.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-ilkal-green',
    'artisan-laxmi',
    'ಹಸಿರು ತೋಪಿ ತೇನಿ ಇಳಕಲ್ ಸೀರೆ',
    'Forest Green Ilkal-Style Kondi Saree',
    'ಉತ್ತರ ಕರ್ನಾಟಕದ ಪ್ರಸಿದ್ಧ ಕೊಂಡಿ ಜೋಡಣೆ ತಂತ್ರದಿಂದ ತಯಾರಿಸಿದ ಹಸಿರು ಮತ್ತು ಕೆಂಪು ಪಲ್ಲು ಸೀರೆ.',
    'North Karnataka inspired Ilkal-style saree with seamless Kondi-interlocked crimson pallu and geometric Topi Teni motifs.',
    'handloom-saree',
    2600,
    3150,
    '{"material_cost": 1100, "labour_hours": 20, "labour_cost": 1200, "similar_avg": 2950, "margin_note": "12% artisan buffer for loom setup", "explanation_en": "Material ₹1,100 + 20 hrs Kondi weaving (₹1,200). Market average ₹2,950.", "explanation_kn": "ಸಾಮಗ್ರಿ ₹1,100 + 20 ಗಂಟೆ ಕೊಂಡಿ ನೇಯ್ಗೆ (₹1,200). ಮಾರುಕಟ್ಟೆ ಸರಾಸರಿ ₹2,950."}'::jsonb,
    '["/images/crafts/ilkal-green-saree.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-kasuti-cotton-saree',
    'artisan-laxmi',
    'ಸಾಸಿವೆ ಹಳದಿ ಕಸೂತಿ ಹತ್ತಿ ಸೀರೆ',
    'Mustard Cotton Kasuti-Border Saree',
    'ದೈನಂದಿನ ಮತ್ತು ಕಚೇರಿ ಉಡುಗೆಗೆ ಸೂಕ್ತವಾದ ಶುದ್ಧ ಹತ್ತಿ ಸೀರೆ, ನೀಲಿ ಕಸೂತಿ ಅಂಚಿನೊಂದಿಗೆ.',
    'Breathable turmeric-mustard cotton saree edged with crisp indigo Kasuti geometric motifs, ideal for daily wear and gifting.',
    'handloom-saree',
    1850,
    2350,
    '{"material_cost": 760, "labour_hours": 15, "labour_cost": 900, "similar_avg": 2150, "margin_note": "10% fair margin including finishing wash", "explanation_en": "Material ₹760 + 15 hrs handloom & border work (₹900). Similar cotton sarees average ₹2,150.", "explanation_kn": "ಸಾಮಗ್ರಿ ₹760 + 15 ಗಂಟೆ ನೇಯ್ಗೆ ಮತ್ತು ಕಸೂತಿ (₹900). ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ₹2,150."}'::jsonb,
    '["/images/crafts/kasuti-cotton-saree.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-terracotta-matka',
    'artisan-basappa',
    'ತಂಪು ನೀರಿನ ಮಣ್ಣಿನ ಮಡಿಕೆ',
    'Hand-Thrown Terracotta Cooling Matka',
    'ಖಾನಾಪುರದ ಶುದ್ಧ ಕೆಂಪು ಮಣ್ಣಿನಿಂದ ಚಕ್ರದ ಮೇಲೆ ತಯಾರಿಸಿದ ನೈಸರ್ಗಿಕ ನೀರು ತಂಪಾಗಿಸುವ ಮಡಿಕೆ.',
    'Naturally cooling earthen water pot wheel-thrown in Khanapur red clay and slow-fired for earthy sweetness and strength.',
    'terracotta',
    450,
    650,
    '{"material_cost": 140, "labour_hours": 5, "labour_cost": 250, "similar_avg": 550, "margin_note": "12% breakage & kiln fuel buffer", "explanation_en": "Clay & firewood ₹140 + 5 hrs shaping/firing (₹250). Similar pots average ₹550.", "explanation_kn": "ಮಣ್ಣು ಮತ್ತು ಉರುವಲು ₹140 + 5 ಗಂಟೆ ಕೆಲಸ (₹250). ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ₹550."}'::jsonb,
    '["/images/crafts/terracotta-matka.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-diya-set',
    'artisan-basappa',
    'ಕೈಯಿಂದ ಕೆತ್ತಿದ ಮಣ್ಣಿನ ದೀಪಗಳ ಸೆಟ್ (12)',
    'Carved Terracotta Diya Set (12 pcs)',
    'ದೀಪಾವಳಿ ಮತ್ತು ನಿತ್ಯ ಪೂಜೆಗಾಗಿ ನೈಸರ್ಗಿಕ ಮಣ್ಣಿನಿಂದ ತಯಾರಿಸಿದ ಹನ್ನೆರಡು ಸುಂದರ ದೀಪಗಳು.',
    'Set of twelve hand-pinched terracotta lamps etched with lotus rims, ideal for Diwali and daily home rituals.',
    'terracotta',
    260,
    390,
    '{"material_cost": 80, "labour_hours": 4, "labour_cost": 180, "similar_avg": 330, "margin_note": "10% protective straw packing buffer", "explanation_en": "Clay ₹80 + 4 hrs carving & kiln finish (₹180). Similar sets average ₹330.", "explanation_kn": "ಮಣ್ಣು ₹80 + 4 ಗಂಟೆ ಕೆತ್ತನೆ ಕೆಲಸ (₹180). ಇದೇ ಸೆಟ್ ಸರಾಸರಿ ಬೆಲೆ ₹330."}'::jsonb,
    '["/images/crafts/terracotta-diya-set.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-bulk-diyas-50',
    'artisan-basappa',
    'ಹಬ್ಬದ ಮಣ್ಣಿನ ದೀಪಗಳು — ಬಲ್ಕ್ ಆರ್ಡರ್ (ಪ್ರತಿ ದೀಪ)',
    'Festival Terracotta Diyas — Bulk Friendly (per piece)',
    'ಮದುವೆ, ದೀಪಾವಳಿ ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳಿಗಾಗಿ 50+ ದೀಪಗಳ ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗೆ ಸೂಕ್ತವಾದ ಕೈಯಿಂದ ಮಾಡಿದ ದೀಪಗಳು.',
    'Event-ready terracotta oil lamps made to order for Diwali fairs, temples, and weddings. Ideal for bulk orders of 50+ pieces.',
    'terracotta',
    14,
    20,
    '{"material_cost": 5, "labour_hours": 1, "labour_cost": 7, "similar_avg": 18, "margin_note": "Per-piece bulk rate; discount confirmed on quote", "explanation_en": "Per diya: clay & kiln ₹5 + hand-shaping ₹7. Similar event lamps average ₹18 each.", "explanation_kn": "ಪ್ರತಿ ದೀಪಕ್ಕೆ: ಮಣ್ಣು ₹5 + ಕೆಲಸ ₹7. ಕಾರ್ಯಕ್ರಮ ದೀಪಗಳ ಸರಾಸರಿ ಬೆಲೆ ₹18."}'::jsonb,
    '["/images/crafts/bulk-diyas-50.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-terracotta-planter',
    'artisan-basappa',
    'ಕೈಯಿಂದ ಬಣ್ಣ ಹಚ್ಚಿದ ಮಣ್ಣಿನ ಗಿಡದ ಕುಂಡ',
    'Hand-Painted Terracotta Wall Planter',
    'ಬಾಲ್ಕನಿ ಮತ್ತು ಮನೆಯ ಅಲಂಕಾರಕ್ಕಾಗಿ ಬಿಳಿ ಗೆರೆಗಳ ಕಲೆಯೊಂದಿಗೆ ತಯಾರಿಸಿದ ಗಟ್ಟಿ ಮಣ್ಣಿನ ಕುಂಡ.',
    'Breathable red-clay planter accented with traditional chalk folk waves, ideal for indoor tulsi, herbs, and balcony greens.',
    'terracotta',
    380,
    520,
    '{"material_cost": 120, "labour_hours": 4, "labour_cost": 200, "similar_avg": 460, "margin_note": "12% natural pigment & kiln buffer", "explanation_en": "Clay & pigment ₹120 + 4 hrs moulding & painting (₹200). Market average ₹460.", "explanation_kn": "ಮಣ್ಣು ಮತ್ತು ಬಣ್ಣ ₹120 + 4 ಗಂಟೆ ಕೆಲಸ (₹200). ಮಾರುಕಟ್ಟೆ ಸರಾಸರಿ ₹460."}'::jsonb,
    '["/images/crafts/terracotta-planter.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-bamboo-soopa',
    'artisan-mahadev',
    'ಬೈಲಹೊಂಗಲ ಬಿದಿರಿನ ಮರ (ಸೂಪ)',
    'Woven Bamboo Winnowing Tray (Soopa)',
    'ಧಾನ್ಯ ಹಸನು ಮಾಡಲು ಮತ್ತು ಹಬ್ಬದ ಪೂಜೆಗೆ ಬಳಸುವ ಹಗುರವಾದ ಬಿದಿರಿನ ಕೈಹೆಣಿಗೆ ಮರ.',
    'Lightweight split-bamboo winnowing tray handwoven in Bailhongal for grain cleaning, kitchen utility, and festival rituals.',
    'bamboo-craft',
    220,
    320,
    '{"material_cost": 70, "labour_hours": 3, "labour_cost": 135, "similar_avg": 280, "margin_note": "10% seasoning & rim binding margin", "explanation_en": "Bamboo strips ₹70 + 3 hrs weaving (₹135). Similar trays average ₹280.", "explanation_kn": "ಬಿದಿರು ₹70 + 3 ಗಂಟೆ ಹೆಣಿಗೆ (₹135). ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ₹280."}'::jsonb,
    '["/images/crafts/bamboo-soopa.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-bamboo-basket',
    'artisan-mahadev',
    'ದುಂಡನೆಯ ಬಿದಿರಿನ ಹಣ್ಣಿನ ಬುಟ್ಟಿ',
    'Round Bamboo Harvest & Fruit Basket',
    'ಹಣ್ಣು, ತರಕಾರಿ ಮತ್ತು ಹೂವುಗಳ ಸಂಗ್ರಹಕ್ಕಾಗಿ ಪರಿಸರ ಸ್ನೇಹಿ ಗಟ್ಟಿಯಾದ ಬಿದಿರಿನ ಬುಟ್ಟಿ.',
    'Sturdy arched-handle bamboo basket woven cleanly for fruits, vegetables, temple flowers, and eco-friendly gifting hampers.',
    'bamboo-craft',
    290,
    420,
    '{"material_cost": 95, "labour_hours": 4, "labour_cost": 180, "similar_avg": 360, "margin_note": "10% natural finish & handle reinforcement", "explanation_en": "Seasoned bamboo ₹95 + 4 hrs weaving (₹180). Similar baskets average ₹360.", "explanation_kn": "ಬಿದಿರು ₹95 + 4 ಗಂಟೆ ಹೆಣಿಗೆ (₹180). ಇದೇ ಬುಟ್ಟಿಯ ಸರಾಸರಿ ಬೆಲೆ ₹360."}'::jsonb,
    '["/images/crafts/bamboo-basket.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-bamboo-lamp',
    'artisan-mahadev',
    'ಕೈಯಿಂದ ಹೆಣೆದ ಬಿದಿರಿನ ಲ್ಯಾಂಪ್‌ಶೇಡ್',
    'Handwoven Bamboo Pendant Lampshade',
    'ಮನೆ, ಕೆಫೆ ಮತ್ತು ಹೋಂಸ್ಟೇಗಳಿಗೆ ಬೆಚ್ಚಗಿನ ಬೆಳಕು ನೀಡುವ ಬಿದಿರಿನ ಪರಿಸರ ಸ್ನೇಹಿ ದೀಪದ ಕವಚ.',
    'Warm artisanal bamboo pendant lampshade that casts soft woven shadows — loved by homestays, cafes, and eco-homes.',
    'bamboo-craft',
    580,
    790,
    '{"material_cost": 190, "labour_hours": 7, "labour_cost": 330, "similar_avg": 720, "margin_note": "12% structural frame & polish margin", "explanation_en": "Treated bamboo ₹190 + 7 hrs fine weaving (₹330). Market average ₹720.", "explanation_kn": "ಬಿದಿರು ₹190 + 7 ಗಂಟೆ ಸೂಕ್ಷ್ಮ ಹೆಣಿಗೆ (₹330). ಮಾರುಕಟ್ಟೆ ಸರಾಸರಿ ₹720."}'::jsonb,
    '["/images/crafts/bamboo-lamp.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-kasuti-runner',
    'artisan-laxmi',
    'ಕಸೂತಿ ಕೈಕಲೆಯ ಟೇಬಲ್ ರನ್ನರ್ (ಬಲ್ಕ್ ಲಭ್ಯ)',
    'Kasuti Hand-Embroidered Table Runner (Bulk Ready)',
    'ಹೋಟೆಲ್, ಕೆಫೆ ಮತ್ತು ಮದುವೆ ಅಲಂಕಾರಕ್ಕಾಗಿ 20+ ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳಲ್ಲಿ ಲಭ್ಯವಿರುವ ನೀಲಿ ಕಸೂತಿ ಟೇಬಲ್ ರನ್ನರ್.',
    'Indigo cotton table runner hand-stitched with traditional Karnataka Kasuti stars and terracotta tassels. Bulk friendly for cafes, events, and boutiques (20+ pcs).',
    'embroidery',
    320,
    420,
    '{"material_cost": 120, "labour_hours": 3, "labour_cost": 180, "similar_avg": 390, "margin_note": "Bulk tier discount available above 20 pieces", "explanation_en": "Fabric & silk thread ₹120 + 3 hrs Kasuti stitching (₹180). Similar runners average ₹390.", "explanation_kn": "ಬಟ್ಟೆ ಮತ್ತು ದಾರ ₹120 + 3 ಗಂಟೆ ಕಸೂತಿ (₹180). ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ₹390."}'::jsonb,
    '["/images/crafts/kasuti-runner.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-kasuti-bangles',
    'artisan-laxmi',
    'ಕಸೂತಿ ದಾರದ ಬಳೆಗಳ ಸೆಟ್ (ಬಲ್ಕ್ ಗಿಫ್ಟ್)',
    'Handcrafted Kasuti Thread Bangles Set (Gift Bulk)',
    'ಮದುವೆ ರಿಟರ್ನ್ ಗಿಫ್ಟ್ ಮತ್ತು ಹಬ್ಬಗಳಿಗಾಗಿ ಬಣ್ಣಬಣ್ಣದ ರೇಷ್ಮೆ ದಾರದಿಂದ ಸುತ್ತಿದ ಕೈಕಲೆಯ ಬಳೆಗಳ ಸೆಟ್.',
    'Set of 3 silk-thread bangles embroidered with festive gold accent stitches. Great for wedding return gifts and boutique bulk orders (10–100 sets).',
    'embroidery',
    180,
    260,
    '{"material_cost": 65, "labour_hours": 2, "labour_cost": 100, "similar_avg": 230, "margin_note": "Per set bulk rate; custom colors on quote", "explanation_en": "Base bangles & silk thread ₹65 + 2 hrs wrapping/stitching (₹100). Market average ₹230.", "explanation_kn": "ಬಳೆ ಮತ್ತು ರೇಷ್ಮೆ ದಾರ ₹65 + 2 ಗಂಟೆ ಕೆಲಸ (₹100). ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ₹230."}'::jsonb,
    '["/images/crafts/kasuti-bangles.svg"]'::jsonb,
    'published'
  ),
  (
    'prod-kasuti-cushion',
    'artisan-laxmi',
    'ಇಳಕಲ್ & ಕಸೂತಿ ಪ್ಯಾಚ್‌ವರ್ಕ್ ಕುಶನ್ ಕವರ್',
    'Ilkal & Kasuti Patchwork Cushion Cover',
    'ನಿಮ್ಮ ಮನೆಯ ಸೋಫಾಕ್ಕೆ ಸಾಂಪ್ರದಾಯಿಕ ಸೊಬಗು ನೀಡುವ ಹತ್ತಿ-ರೇಷ್ಮೆ ಪ್ಯಾಚ್‌ವರ್ಕ್ ಕುಶನ್ ಕವರ್.',
    'Rich maroon and indigo cushion cover stitched from upcycled Ilkal loom borders and finished with Kasuti center embroidery.',
    'embroidery',
    420,
    580,
    '{"material_cost": 160, "labour_hours": 4, "labour_cost": 220, "similar_avg": 520, "margin_note": "10% artisan finishing & zip hardware margin", "explanation_en": "Loom border fabric ₹160 + 4 hrs embroidery & tailoring (₹220). Average retail ₹520.", "explanation_kn": "ಬಟ್ಟೆ ₹160 + 4 ಗಂಟೆ ಕಸೂತಿ ಮತ್ತು ಹೊಲಿಗೆ (₹220). ಸರಾಸರಿ ಬೆಲೆ ₹520."}'::jsonb,
    '["/images/crafts/kasuti-cushion.svg"]'::jsonb,
    'published'
  )
on conflict (id) do nothing;

insert into public.enquiries (id, product_id, buyer_phone, message, status) values
  ('enq-demo-1', 'prod-indigo-saree', '9880012345', 'Interested in 1 Indigo Shahapur Saree for family function.', 'confirmed'),
  ('enq-demo-2', 'prod-terracotta-matka', '9741122334', 'Do you deliver cooling matka inside Belagavi city?', 'enquiry')
on conflict (id) do nothing;

insert into public.bulk_enquiries (id, product_id, artisan_id, buyer_phone, quantity, unit, target_delivery_date, note, status) values
  ('bulk-demo-1', 'prod-bulk-diyas-50', 'artisan-basappa', '9845500112', 50, 'pieces', '2026-12-30', 'Need 50 painted terracotta diyas for community celebration in Belagavi.', 'quoted'),
  ('bulk-demo-2', 'prod-kasuti-runner', 'artisan-laxmi', '9739988776', 20, 'pieces', '2027-01-12', 'Cafe opening order — indigo runners with terracotta tassels.', 'enquiry')
on conflict (id) do nothing;
