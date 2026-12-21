-- Kalaasetu Curated Real Craft Catalog Seed
-- 8 categories, 3 artisans, 13 real products with photorealistic studio images in /public/images/products/

insert into public.categories (id, name_kn, name_en, craft_type) values
  ('handloom-saree', 'ಕೈಮಗ್ಗ ಸೀರೆಗಳು', 'Handloom Sarees', 'textile'),
  ('terracotta', 'ಮಣ್ಣಿನ ಪಾತ್ರೆಗಳು', 'Terracotta & Pottery', 'pottery'),
  ('bamboo-craft', 'ಬಿದಿರಿನ ಕರಕುಶಲ', 'Bamboo Craft', 'bamboo'),
  ('embroidery', 'ಕಸೂತಿ ಕಲೆ', 'Embroidery & Textile', 'embroidery'),
  ('wooden-craft', 'ಮರದ ಕಲಾಕೃತಿಗಳು', 'Wooden Crafts', 'wood'),
  ('traditional-painting', 'ಸಾಂಪ್ರದಾಯಿಕ ಚಿತ್ರಕಲೆ', 'Traditional Paintings', 'painting'),
  ('handmade-jewellery', 'ಕೈಯಿಂದ ಮಾಡಿದ ಆಭರಣಗಳು', 'Handmade Jewellery', 'jewellery'),
  ('home-decor', 'ಮನೆಯ ಅಲಂಕಾರ', 'Home Decor', 'decor')
on conflict (id) do update set
  name_kn = excluded.name_kn,
  name_en = excluded.name_en,
  craft_type = excluded.craft_type;

insert into public.artisans (id, name, phone, place, craft, skills, experience, language_pref, profile_photo_url) values
  (
    'artisan-laxmi',
    'Laxmi Kulkarni',
    '9845011223',
    'Shahapur, Belagavi',
    'Handloom Saree Weaving & Kasuti Embroidery',
    'Kondi interlock borders, natural indigo dyeing, cotton-silk warp weaving, Kasuti embroidery, silk-thread bangles',
    18,
    'kn-IN',
    '/images/crafts/artisan-laxmi.svg'
  ),
  (
    'artisan-basappa',
    'Basappa Kumbhar',
    '9900122334',
    'Khanapur, Belagavi',
    'Traditional Kumbhar Terracotta & Pottery',
    'Wheel-thrown cooling matkas, carved festive clay diyas, hand-painted vases & planters',
    24,
    'kn-IN',
    '/images/crafts/artisan-basappa.svg'
  ),
  (
    'artisan-mahadev',
    'Mahadev Koravi',
    '9448122335',
    'Bailhongal, Belagavi',
    'Bamboo Craft & Channapatna Woodwork',
    'Split bamboo baskets, woven pendant lampshades, lacquered wooden toy craft',
    21,
    'kn-IN',
    '/images/crafts/artisan-mahadev.svg'
  )
on conflict (id) do nothing;

insert into public.products (
  id, artisan_id, title_kn, title_en, description_kn, description_en, category,
  price_min, price_max, price_breakdown, images, status,
  material_cost, labour_hours, artisan_hourly_wage, artisan_cost_price, artisan_final_price,
  ai_suggested_price_min, ai_suggested_price_max
) values
  (
    'prod-indigo-saree', 'artisan-laxmi',
    'ನೀಲಿ ಶಾಹಾಪುರ ಕೈಮಗ್ಗ ಸೀರೆ', 'Indigo Shahapur Handloom Saree',
    'ಬೆಳಗಾವಿಯ ಶಾಹಾಪುರದಲ್ಲಿ ನೈಸರ್ಗಿಕ ನೀಲಿ ಬಣ್ಣದಿಂದ ಕೈಯಿಂದ ನೇಯ್ದ ಶುದ್ಧ ಹತ್ತಿ-ರೇಷ್ಮೆ ಸೀರೆ.',
    'Authentic cotton-silk saree handwoven on pit looms in Shahapur, Belagavi and dyed in natural indigo. Finished with an antique gold woven border and hand-knotted tassels.',
    'handloom-saree', 2200, 2750,
    '{"material_cost":950,"labour_hours":18,"labour_cost":1080,"similar_avg":2550,"margin_note":"Includes ₹100 packaging & finishing","explanation_en":"Material ₹950 + 18 hrs weaving (₹1,080) + finishing (₹100). Similar Belagavi handloom sarees sell around ₹2,550.","explanation_kn":"ಸಾಮಗ್ರಿ ₹950 + 18 ಗಂಟೆ ನೇಯ್ಗೆ (₹1,080). ಸರಾಸರಿ ಬೆಲೆ ₹2,550."}'::jsonb,
    '["/images/products/indigo-saree.jpg"]'::jsonb, 'published',
    950, 18, 60, 2130, 2450, 2200, 2750
  ),
  (
    'prod-shahapur-maroon', 'artisan-laxmi',
    'ಕೆಂಪು ಜರಿ ಹಬ್ಬದ ರೇಷ್ಮೆ ಸೀರೆ', 'Maroon Zari Handloom Silk Saree',
    'ಮದುವೆ ಮತ್ತು ಹಬ್ಬಗಳಿಗಾಗಿ ಪುರಾತನ ಚಿನ್ನದ ಜರಿ ಅಂಚಿನೊಂದಿಗೆ ಕೈಯಿಂದ ನೇಯ್ದ ಗಾಢ ಕೆಂಪು ರೇಷ್ಮೆ ಸೀರೆ.',
    'Rich maroon handloom silk saree adorned with antique gold zari borders and grand woven pallu stripes for weddings and festivals.',
    'handloom-saree', 2800, 3450,
    '{"material_cost":1250,"labour_hours":22,"labour_cost":1320,"similar_avg":3250,"margin_note":"Includes zari box packing (₹100)","explanation_en":"Silk yarn & zari ₹1,250 + 22 hrs weaving (₹1,320) + packing (₹100). Market average ₹3,250.","explanation_kn":"ರೇಷ್ಮೆ ಮತ್ತು ಜರಿ ₹1,250 + 22 ಗಂಟೆ ನೇಯ್ಗೆ (₹1,320). ಸರಾಸರಿ ಬೆಲೆ ₹3,250."}'::jsonb,
    '["/images/products/maroon-zari-saree.jpg"]'::jsonb, 'published',
    1250, 22, 60, 2670, 3190, 2800, 3450
  ),
  (
    'prod-ilkal-green', 'artisan-laxmi',
    'ಹಸಿರು ಕೊಂಡಿ ಇಳಕಲ್ ಕೈಮಗ್ಗ ಸೀರೆ', 'Forest Green Ilkal Kondi Saree',
    'ಉತ್ತರ ಕರ್ನಾಟಕದ ಪ್ರಸಿದ್ಧ ಕೊಂಡಿ ಜೋಡಣೆ ತಂತ್ರದಿಂದ ತಯಾರಿಸಿದ ಹಸಿರು ಮತ್ತು ಕೆಂಪು ಪಲ್ಲು ಇಳಕಲ್ ಸೀರೆ.',
    'North Karnataka heritage weave featuring a deep forest green body seamlessly joined to a crimson pallu using the traditional Kondi interlock technique.',
    'handloom-saree', 2600, 3150,
    '{"material_cost":1100,"labour_hours":20,"labour_cost":1200,"similar_avg":2950,"margin_note":"Includes ₹100 loom setup & fold packing","explanation_en":"Material ₹1,100 + 20 hrs Kondi weaving (₹1,200) + packing (₹100). Market average ₹2,950.","explanation_kn":"ಸಾಮಗ್ರಿ ₹1,100 + 20 ಗಂಟೆ ಕೊಂಡಿ ನೇಯ್ಗೆ (₹1,200). ಸರಾಸರಿ ಬೆಲೆ ₹2,950."}'::jsonb,
    '["/images/products/ilkal-green-saree.jpg"]'::jsonb, 'published',
    1100, 20, 60, 2400, 2850, 2600, 3150
  ),
  (
    'prod-terracotta-matka', 'artisan-basappa',
    'ತಂಪು ನೀರಿನ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಮಣ್ಣಿನ ಮಡಿಕೆ', 'Hand-Thrown Terracotta Water Matka',
    'ಖಾನಾಪುರದ ಶುದ್ಧ ಕೆಂಪು ಮಣ್ಣಿನಿಂದ ಚಕ್ರದ ಮೇಲೆ ತಯಾರಿಸಿದ ನೈಸರ್ಗಿಕ ನೀರು ತಂಪಾಗಿಸುವ ಮಡಿಕೆ.',
    'Naturally cooling 5-litre earthen water pot with matching clay lid, wheel-thrown from Khanapur red clay and slow-fired.',
    'terracotta', 450, 650,
    '{"material_cost":140,"labour_hours":5,"labour_cost":250,"similar_avg":560,"margin_note":"Includes ₹60 cushioned box packing","explanation_en":"Clay & kiln fuel ₹140 + 5 hrs shaping/firing (₹250) + safe packing (₹60). Similar pots average ₹560.","explanation_kn":"ಮಣ್ಣು ಮತ್ತು ಉರುವಲು ₹140 + 5 ಗಂಟೆ ಕೆಲಸ (₹250). ಸರಾಸರಿ ಬೆಲೆ ₹560."}'::jsonb,
    '["/images/products/terracotta-matka.jpg"]'::jsonb, 'published',
    140, 5, 50, 450, 550, 450, 650
  ),
  (
    'prod-diya-set', 'artisan-basappa',
    'ಕೈಯಿಂದ ಕೆತ್ತಿದ ಮಣ್ಣಿನ ದೀಪಗಳ ಸೆಟ್ (12)', 'Carved Festive Terracotta Diya Set (12 pcs)',
    'ದೀಪಾವಳಿ ಮತ್ತು ನಿತ್ಯ ಪೂಜೆಗಾಗಿ ಕಮಲದ ಅಂಚಿನ ಕೆತ್ತನೆಯೊಂದಿಗೆ ತಯಾರಿಸಿದ 12 ಅಸಲಿ ಮಣ್ಣಿನ ದೀಪಗಳ ಸೆಟ್.',
    'Set of twelve hand-pinched terracotta oil lamps featuring carved lotus rims for Diwali and daily home rituals.',
    'terracotta', 280, 390,
    '{"material_cost":80,"labour_hours":4,"labour_cost":180,"similar_avg":340,"margin_note":"Includes ₹30 straw cushioning","explanation_en":"Natural clay ₹80 + 4 hrs carving & kiln finish (₹180) + packing (₹30). Average ₹340.","explanation_kn":"ಮಣ್ಣು ₹80 + 4 ಗಂಟೆ ಕೆತ್ತನೆ ಕೆಲಸ (₹180). ಸರಾಸರಿ ಬೆಲೆ ₹340."}'::jsonb,
    '["/images/products/terracotta-diyas.jpg"]'::jsonb, 'published',
    80, 4, 45, 290, 340, 280, 390
  ),
  (
    'prod-bulk-diyas-50', 'artisan-basappa',
    'ಹಬ್ಬದ ಮಣ್ಣಿನ ದೀಪಗಳು — ಬಲ್ಕ್ ಪ್ಯಾಕ್ (ಪ್ರತಿ ದೀಪ)', 'Festival Terracotta Diyas — Bulk Event Pack (per piece)',
    'ಮದುವೆ, ದೀಪಾವಳಿ ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳಿಗಾಗಿ 50+ ದೀಪಗಳ ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗೆ ಲಭ್ಯ.',
    'Uniform terracotta oil lamps crafted in batches for Diwali fairs, hotels, temples, and weddings (10+ bulk orders).',
    'terracotta', 14, 22,
    '{"material_cost":5,"labour_hours":1,"labour_cost":7,"similar_avg":18,"margin_note":"Per-piece bulk rate","explanation_en":"Per diya: clay & firing ₹5 + hand-shaping ₹7. Event diyas average ₹18 per piece.","explanation_kn":"ಪ್ರತಿ ದೀಪಕ್ಕೆ: ಮಣ್ಣು ₹5 + ಕೆಲಸ ₹7. ಸರಾಸರಿ ಬೆಲೆ ₹18."}'::jsonb,
    '["/images/products/terracotta-diyas.jpg"]'::jsonb, 'published',
    5, 0.2, 40, 13, 18, 14, 22
  ),
  (
    'prod-terracotta-planter', 'artisan-basappa',
    'ಕೈಯಿಂದ ಬಣ್ಣ ಹಚ್ಚಿದ ಮಣ್ಣಿನ ಹೂದಾನಿ', 'Hand-Painted Terracotta Vase & Planter',
    'ಮನೆಯ ಟೇಬಲ್ ಮತ್ತು ಬಾಲ್ಕನಿಯ ಸೊಬಗನ್ನು ಹೆಚ್ಚಿಸುವ ಬಿಳಿ ಜಾನಪದ ಗೆರೆಗಳ ಮಣ್ಣಿನ ಹೂದಾನಿ.',
    'Matte red-clay flower vase decorated with hand-painted white folk geometric bands for indoor plants and fresh stems.',
    'terracotta', 420, 580,
    '{"material_cost":120,"labour_hours":4,"labour_cost":200,"similar_avg":490,"margin_note":"Includes ₹60 break-proof packing","explanation_en":"Clay & pigment ₹120 + 4 hrs shaping & painting (₹200) + packing (₹60). Average ₹490.","explanation_kn":"ಮಣ್ಣು ಮತ್ತು ಬಣ್ಣ ₹120 + 4 ಗಂಟೆ ಕೆಲಸ (₹200). ಸರಾಸರಿ ಬೆಲೆ ₹490."}'::jsonb,
    '["/images/products/terracotta-vase.jpg"]'::jsonb, 'published',
    120, 4, 50, 380, 490, 420, 580
  ),
  (
    'prod-bamboo-basket', 'artisan-mahadev',
    'ಕೈಯಿಂದ ಹೆಣೆದ ಬಿದಿರಿನ ಹಣ್ಣಿನ ಬುಟ್ಟಿ', 'Handwoven Bamboo Harvest & Fruit Basket',
    'ಹಣ್ಣು, ತರಕಾರಿ, ಹೂವು ಮತ್ತು ಗಿಫ್ಟ್ ಹ್ಯಾಂಪರ್‌ಗಳಿಗಾಗಿ ನೈಸರ್ಗಿಕ ಬಿದಿರಿನಿಂದ ಹೆಣೆದ ಬುಟ್ಟಿ.',
    'Sturdy split-bamboo fruit and harvest basket with curved handle, naturally seasoned in Bailhongal.',
    'bamboo-craft', 320, 450,
    '{"material_cost":95,"labour_hours":4,"labour_cost":192,"similar_avg":390,"margin_note":"Includes ₹43 handle binding & packing","explanation_en":"Seasoned bamboo ₹95 + 4 hrs weaving (₹192) + packing (₹43). Average ₹390.","explanation_kn":"ಬಿದಿರು ₹95 + 4 ಗಂಟೆ ಹೆಣಿಗೆ (₹192). ಸರಾಸರಿ ಬೆಲೆ ₹390."}'::jsonb,
    '["/images/products/bamboo-basket.jpg"]'::jsonb, 'published',
    95, 4, 48, 330, 390, 320, 450
  ),
  (
    'prod-bamboo-lamp', 'artisan-mahadev',
    'ಕೈಯಿಂದ ಹೆಣೆದ ಬಿದಿರಿನ ಪೆಂಡೆಂಟ್ ಲ್ಯಾಂಪ್', 'Handwoven Bamboo Pendant Lampshade',
    'ಮನೆ, ಕೆಫೆ ಮತ್ತು ರೆಸಾರ್ಟ್‌ಗಳಿಗೆ ಬೆಚ್ಚಗಿನ ಬೆಳಕು ನೀಡುವ ಬಿದಿರಿನ ನೇತಾಡುವ ದೀಪ.',
    'Architectural woven bamboo ceiling lampshade crafted from smooth treated strips for warm organic lighting.',
    'home-decor', 620, 880,
    '{"material_cost":190,"labour_hours":7,"labour_cost":350,"similar_avg":780,"margin_note":"Includes ₹70 protective carton","explanation_en":"Treated bamboo ₹190 + 7 hrs fine weaving (₹350) + carton (₹70). Market average ₹780.","explanation_kn":"ಬಿದಿರು ₹190 + 7 ಗಂಟೆ ಸೂಕ್ಷ್ಮ ಹೆಣಿಗೆ (₹350). ಸರಾಸರಿ ಬೆಲೆ ₹780."}'::jsonb,
    '["/images/products/bamboo-lamp.jpg"]'::jsonb, 'published',
    190, 7, 50, 610, 750, 620, 880
  ),
  (
    'prod-kasuti-runner', 'artisan-laxmi',
    'ಕಸೂತಿ ಕೈಕಲೆಯ ಟೇಬಲ್ ರನ್ನರ್ (ಬಲ್ಕ್ ಲಭ್ಯ)', 'Kasuti Hand-Embroidered Table Runner (Bulk Ready)',
    'ಡೈನಿಂಗ್ ಟೇಬಲ್, ಕೆಫೆ ಮತ್ತು ಮದುವೆ ಅಲಂಕಾರಕ್ಕಾಗಿ 20+ ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳಲ್ಲಿ ಲಭ್ಯವಿರುವ ಕಸೂತಿ ರನ್ನರ್.',
    'Indigo cotton table runner hand-embroidered with Karnataka Kasuti geometric star motifs and tassels.',
    'embroidery', 350, 490,
    '{"material_cost":130,"labour_hours":3.5,"labour_cost":210,"similar_avg":430,"margin_note":"Bulk tier discount for 20+ pcs","explanation_en":"Cotton & thread ₹130 + 3.5 hrs Kasuti embroidery (₹210) + finishing (₹40). Average ₹430.","explanation_kn":"ಬಟ್ಟೆ ಮತ್ತು ದಾರ ₹130 + 3.5 ಗಂಟೆ ಕಸೂತಿ (₹210). ಸರಾಸರಿ ಬೆಲೆ ₹430."}'::jsonb,
    '["/images/products/kasuti-runner.jpg"]'::jsonb, 'published',
    130, 3.5, 60, 380, 420, 350, 490
  ),
  (
    'prod-kasuti-bangles', 'artisan-laxmi',
    'ರೇಷ್ಮೆ ದಾರದ ಕೈಯಿಂದ ಮಾಡಿದ ಬಳೆಗಳ ಸೆಟ್', 'Handcrafted Silk-Thread Festive Bangles Set',
    'ಹಬ್ಬ ಮತ್ತು ಮದುವೆ ರಿಟರ್ನ್ ಗಿಫ್ಟ್‌ಗಳಿಗಾಗಿ ಕೆಂಪು, ಹಸಿರು ಮತ್ತು ಚಿನ್ನದ ರೇಷ್ಮೆ ದಾರದ ಬಳೆಗಳ ಸೆಟ್.',
    'Vibrant set of handmade silk-thread bangles wrapped in crimson, emerald green, and antique gold accents.',
    'handmade-jewellery', 190, 290,
    '{"material_cost":65,"labour_hours":2,"labour_cost":110,"similar_avg":250,"margin_note":"Includes ₹30 gift sleeve","explanation_en":"Base bangles & silk thread ₹65 + 2 hrs crafting (₹110) + gift sleeve (₹30). Average ₹250.","explanation_kn":"ಬಳೆ ಮತ್ತು ರೇಷ್ಮೆ ದಾರ ₹65 + 2 ಗಂಟೆ ಕೆಲಸ (₹110). ಸರಾಸರಿ ಬೆಲೆ ₹250."}'::jsonb,
    '["/images/products/silk-bangles.jpg"]'::jsonb, 'published',
    65, 2, 55, 205, 240, 190, 290
  ),
  (
    'prod-kasuti-cushion', 'artisan-laxmi',
    'ಕಸೂತಿ ಪ್ಯಾಚ್‌ವರ್ಕ್ ಕುಶನ್ ಕವರ್', 'Hand-Embroidered Patchwork Cushion Cover',
    'ನಿಮ್ಮ ಸೋಫಾಕ್ಕೆ ಸಾಂಪ್ರದಾಯಿಕ ಸೊಬಗು ನೀಡುವ ನೀಲಿ ಮತ್ತು ಕೆಂಪು ಕುಶನ್ ಕವರ್.',
    'Artisanal 16x16 inch cushion cover stitched in deep indigo, maroon, and warm cream cotton-silk with Kasuti embroidery.',
    'home-decor', 440, 620,
    '{"material_cost":160,"labour_hours":4,"labour_cost":240,"similar_avg":540,"margin_note":"Includes ₹40 zip hardware","explanation_en":"Loom fabric ₹160 + 4 hrs embroidery & tailoring (₹240) + hardware (₹40). Average ₹540.","explanation_kn":"ಬಟ್ಟೆ ₹160 + 4 ಗಂಟೆ ಕಸೂತಿ ಮತ್ತು ಹೊಲಿಗೆ (₹240). ಸರಾಸರಿ ಬೆಲೆ ₹540."}'::jsonb,
    '["/images/products/cushion-cover.jpg"]'::jsonb, 'published',
    160, 4, 60, 440, 520, 440, 620
  ),
  (
    'prod-wooden-channapatna', 'artisan-mahadev',
    'ಚನ್ನಪಟ್ಟಣ ಮರದ ಗೊಂಬೆಗಳ ಸೆಟ್', 'Channapatna Lacquered Wooden Toy Set',
    'ಮಕ್ಕಳಿಗೆ ಸುರಕ್ಷಿತವಾದ ನೈಸರ್ಗಿಕ ಬಣ್ಣದ ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳ ಸೆಟ್.',
    'Eco-safe hand-turned wooden toy trio featuring a rocking horse, stacking rings, and spinning top in vegetable lacquer.',
    'wooden-craft', 590, 820,
    '{"material_cost":220,"labour_hours":5.5,"labour_cost":330,"similar_avg":720,"margin_note":"Includes ₹60 eco gift box","explanation_en":"Ivory wood & natural lacquer ₹220 + 5.5 hrs turning/polish (₹330) + box (₹60). Average ₹720.","explanation_kn":"ಮರ ಮತ್ತು ನೈಸರ್ಗಿಕ ಬಣ್ಣ ₹220 + 5.5 ಗಂಟೆ ಕೆಲಸ (₹330). ಸರಾಸರಿ ಬೆಲೆ ₹720."}'::jsonb,
    '["/images/products/wooden-toys.jpg"]'::jsonb, 'published',
    220, 5.5, 60, 610, 690, 590, 820
  )
on conflict (id) do update set
  title_kn = excluded.title_kn,
  title_en = excluded.title_en,
  description_kn = excluded.description_kn,
  description_en = excluded.description_en,
  category = excluded.category,
  price_min = excluded.price_min,
  price_max = excluded.price_max,
  price_breakdown = excluded.price_breakdown,
  images = excluded.images,
  status = excluded.status,
  material_cost = excluded.material_cost,
  labour_hours = excluded.labour_hours,
  artisan_hourly_wage = excluded.artisan_hourly_wage,
  artisan_cost_price = excluded.artisan_cost_price,
  artisan_final_price = excluded.artisan_final_price,
  ai_suggested_price_min = excluded.ai_suggested_price_min,
  ai_suggested_price_max = excluded.ai_suggested_price_max;
