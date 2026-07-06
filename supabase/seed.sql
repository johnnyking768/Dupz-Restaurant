insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'customer@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Amara King","phone":"+2348121638903","role":"customer"}', now(), now()),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Dara Dupz","phone":"+2348121638903","role":"admin"}', now(), now()),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kitchen@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Chef Mateo","phone":"+2348121638903","role":"kitchen"}', now(), now()),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'staff@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nia Roberts","phone":"+2348121638903","role":"manager"}', now(), now()),
  ('00000000-0000-4000-8000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'andre@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Andre Bell","phone":"+2348121638903","role":"staff"}', now(), now()),
  ('00000000-0000-4000-8000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'lola@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Lola Greene","phone":"+2348121638903","role":"staff"}', now(), now()),
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'miles@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Miles Chen","phone":"+2348121638903","role":"customer"}', now(), now()),
  ('00000000-0000-4000-8000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'priya@dupz.test', crypt('password123', gen_salt('bf')), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Priya N.","phone":"+2348121638903","role":"customer"}', now(), now())
on conflict (id) do update
set
  email = excluded.email,
  encrypted_password = excluded.encrypted_password,
  email_confirmed_at = excluded.email_confirmed_at,
  raw_user_meta_data = excluded.raw_user_meta_data,
  updated_at = now();

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  users.id,
  users.id::text,
  jsonb_build_object('sub', users.id::text, 'email', users.email),
  'email',
  now(),
  now(),
  now()
from auth.users
where email in (
  'customer@dupz.test',
  'admin@dupz.test',
  'kitchen@dupz.test',
  'staff@dupz.test',
  'andre@dupz.test',
  'lola@dupz.test',
  'miles@dupz.test',
  'priya@dupz.test'
)
on conflict do nothing;

insert into public.profiles (id, email, full_name, phone, avatar_url, role, loyalty_points, tier, notification_prefs)
values
  ('00000000-0000-4000-8000-000000000001', 'customer@dupz.test', 'Amara King', '+2348121638903', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80', 'customer', 1840, 'Gold', '{"orderUpdates": true, "promos": true, "reservationReminders": true}'),
  ('00000000-0000-4000-8000-000000000002', 'admin@dupz.test', 'Dara Dupz', '+2348121638903', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', 'admin', 0, 'Platinum', '{"orderUpdates": true, "promos": false, "reservationReminders": true}'),
  ('00000000-0000-4000-8000-000000000003', 'kitchen@dupz.test', 'Chef Mateo', '+2348121638903', 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=400&q=80', 'kitchen', 0, 'Bronze', '{"orderUpdates": true, "promos": false, "reservationReminders": false}'),
  ('00000000-0000-4000-8000-000000000004', 'staff@dupz.test', 'Nia Roberts', '+2348121638903', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', 'manager', 0, 'Silver', '{"orderUpdates": true, "promos": false, "reservationReminders": true}'),
  ('00000000-0000-4000-8000-000000000005', 'andre@dupz.test', 'Andre Bell', '+2348121638903', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', 'staff', 0, 'Bronze', '{"orderUpdates": true, "promos": false, "reservationReminders": true}'),
  ('00000000-0000-4000-8000-000000000006', 'lola@dupz.test', 'Lola Greene', '+2348121638903', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80', 'staff', 0, 'Bronze', '{"orderUpdates": true, "promos": false, "reservationReminders": true}'),
  ('00000000-0000-4000-8000-000000000007', 'miles@dupz.test', 'Miles Chen', '+2348121638903', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80', 'customer', 420, 'Bronze', '{"orderUpdates": true, "promos": true, "reservationReminders": true}'),
  ('00000000-0000-4000-8000-000000000008', 'priya@dupz.test', 'Priya N.', '+2348121638903', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', 'customer', 980, 'Silver', '{"orderUpdates": true, "promos": true, "reservationReminders": true}')
on conflict (id) do update
set
  email = excluded.email,
  full_name = excluded.full_name,
  phone = excluded.phone,
  avatar_url = excluded.avatar_url,
  role = excluded.role,
  loyalty_points = excluded.loyalty_points,
  tier = excluded.tier,
  notification_prefs = excluded.notification_prefs;

insert into public.addresses (id, user_id, label, line1, city, state, postal_code, is_default)
values
  ('40000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Home', '412 Maple Avenue', 'Washington', 'DC', '20001', true),
  ('40000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Studio', '88 Market Street', 'Washington', 'DC', '20003', false),
  ('40000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000007', 'Apartment', '601 Logan Circle NW', 'Washington', 'DC', '20005', true),
  ('40000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000008', 'Office', '1200 K Street NW', 'Washington', 'DC', '20005', true)
on conflict (id) do update
set label = excluded.label, line1 = excluded.line1, city = excluded.city, state = excluded.state, postal_code = excluded.postal_code, is_default = excluded.is_default;

insert into public.categories (id, name, slug, sort_order)
values
  ('01000000-0000-4000-8000-000000000001', 'Starters', 'starters', 1),
  ('01000000-0000-4000-8000-000000000002', 'Mains', 'mains', 2),
  ('01000000-0000-4000-8000-000000000003', 'Bowls', 'bowls', 3),
  ('01000000-0000-4000-8000-000000000004', 'Desserts', 'desserts', 4),
  ('01000000-0000-4000-8000-000000000005', 'Drinks', 'drinks', 5)
on conflict (id) do update
set name = excluded.name, slug = excluded.slug, sort_order = excluded.sort_order;

insert into public.menu_items (
  id,
  category_id,
  name,
  slug,
  description,
  long_description,
  price,
  rating,
  review_count,
  image_url,
  ingredients,
  dietary,
  calories,
  spice_level,
  prep_minutes,
  popular,
  featured,
  is_new,
  available
)
values
  ('10000000-0000-4000-8000-000000000001', '01000000-0000-4000-8000-000000000001', 'Smoked Jollof Arancini', 'smoked-jollof-arancini', 'Crisp jollof rice croquettes with pepper aioli and basil dust.', 'Day-smoked tomato rice, mozzarella core, crunchy panko shell, and bright pepper aioli.', 12000, 4.9, 184, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=82', array['jollof rice','mozzarella','tomato','pepper aioli'], array['vegetarian','popular'], 410, 1, 12, true, true, false, true),
  ('10000000-0000-4000-8000-000000000002', '01000000-0000-4000-8000-000000000001', 'Charred Suya Skewers', 'charred-suya-skewers', 'Prime beef skewers, yaji spice, pickled onions, cucumber ribbons.', 'Grilled beef brushed with warm peanut spice and finished with a citrus herb salad.', 16000, 4.8, 221, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=1400&q=82', array['beef','peanut','yaji','onion','cucumber'], array['spicy','popular'], 520, 3, 14, true, false, false, true),
  ('10000000-0000-4000-8000-000000000003', '01000000-0000-4000-8000-000000000001', 'Roasted Pepper Hummus', 'roasted-pepper-hummus', 'Silky chickpea dip, smoked paprika oil, warm flatbread.', 'Lemony hummus with roasted peppers, toasted seeds, herbs, and fresh flatbread.', 11000, 4.7, 96, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1400&q=82', array['chickpeas','tahini','pepper','flatbread'], array['vegan','gluten-free'], 380, 1, 8, false, false, false, true),
  ('10000000-0000-4000-8000-000000000004', '01000000-0000-4000-8000-000000000001', 'Lobster Pepper Soup', 'lobster-pepper-soup', 'Aromatic seafood broth with lobster, scent leaf, and lime.', 'Fragrant calabash spice broth layered with lobster tail, herbs, and citrus.', 19000, 4.8, 112, 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=1400&q=82', array['lobster','seafood stock','scent leaf','lime'], array['spicy','new'], 330, 2, 16, false, false, true, true),
  ('10000000-0000-4000-8000-000000000005', '01000000-0000-4000-8000-000000000001', 'Crispy Plantain Cups', 'crispy-plantain-cups', 'Sweet plantain baskets with avocado, tomato relish, and lime.', 'Golden plantain cups with avocado cream, charred tomato relish, and crunchy shallots.', 10000, 4.7, 75, 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=1400&q=82', array['plantain','avocado','tomato','lime'], array['vegan','gluten-free'], 360, 1, 10, false, false, false, true),
  ('10000000-0000-4000-8000-000000000006', '01000000-0000-4000-8000-000000000001', 'Butter Garlic Prawns', 'butter-garlic-prawns', 'Seared prawns, lemon butter, toasted sourdough, parsley.', 'Juicy prawns finished in lemon garlic butter with herbs and grilled sourdough.', 18000, 4.9, 143, 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1400&q=82', array['prawns','garlic','butter','lemon','sourdough'], array['popular'], 470, 0, 13, true, false, false, true),
  ('10000000-0000-4000-8000-000000000007', '01000000-0000-4000-8000-000000000002', 'Truffle Egusi Ravioli', 'truffle-egusi-ravioli', 'Handmade pasta filled with egusi cream, truffle, sage butter.', 'Delicate ravioli stuffed with egusi and finished with sage butter and parmesan.', 28000, 4.9, 203, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1400&q=82', array['pasta','egusi','truffle','sage','parmesan'], array['vegetarian','featured'], 760, 0, 22, true, true, false, true),
  ('10000000-0000-4000-8000-000000000008', '01000000-0000-4000-8000-000000000002', 'Short Rib Ofada', 'short-rib-ofada', 'Braised short rib, ofada rice, fermented pepper jus, greens.', 'Slow-braised beef short rib over fragrant ofada rice with pepper jus and greens.', 32000, 4.9, 256, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=82', array['short rib','ofada rice','pepper','greens'], array['popular','spicy'], 920, 2, 26, true, true, false, true),
  ('10000000-0000-4000-8000-000000000009', '01000000-0000-4000-8000-000000000002', 'Coal-Fired Chicken Supreme', 'coal-fired-chicken-supreme', 'Free-range chicken, citrus glaze, smoked yam puree.', 'Charred chicken supreme glazed with citrus suya butter and smoked yam puree.', 27000, 4.8, 171, 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1400&q=82', array['chicken','yam','citrus','suya butter'], array['gluten-free'], 790, 1, 24, false, false, false, true),
  ('10000000-0000-4000-8000-000000000010', '01000000-0000-4000-8000-000000000002', 'Seared Salmon Moqueca', 'seared-salmon-moqueca', 'Crisp salmon, coconut tomato stew, herbs, jasmine rice.', 'Seared salmon in coconut tomato stew with coriander, lime, and jasmine rice.', 30000, 4.8, 149, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1400&q=82', array['salmon','coconut','tomato','jasmine rice'], array['gluten-free','popular'], 840, 1, 23, true, false, false, true),
  ('10000000-0000-4000-8000-000000000011', '01000000-0000-4000-8000-000000000002', 'Wood-Roasted Cauliflower Steak', 'wood-roasted-cauliflower-steak', 'Cauliflower, cashew romesco, herb salad, pomegranate.', 'Charred cauliflower with cashew romesco, fresh herbs, and pomegranate.', 24000, 4.7, 88, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1400&q=82', array['cauliflower','cashew','herbs','pomegranate'], array['vegan','gluten-free'], 610, 1, 20, false, false, false, true),
  ('10000000-0000-4000-8000-000000000012', '01000000-0000-4000-8000-000000000002', 'Duck Confit Fried Rice', 'duck-confit-fried-rice', 'Crispy duck, wok rice, egg, scallion, chili crisp.', 'Long-cooked duck leg folded through smoky wok rice with egg and chili crisp.', 29000, 4.8, 132, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=1400&q=82', array['duck','rice','egg','scallion','chili crisp'], array['spicy','new'], 880, 2, 21, false, false, true, true),
  ('10000000-0000-4000-8000-000000000013', '01000000-0000-4000-8000-000000000002', 'Heritage Beef Burger', 'heritage-beef-burger', 'Dry-aged beef, smoked cheddar, onion jam, brioche.', 'Dry-aged beef, smoked cheddar, onion jam, pickles, and pepper mayo.', 22000, 4.8, 311, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1400&q=82', array['beef','cheddar','onion jam','brioche'], array['popular'], 970, 0, 18, true, false, false, true),
  ('10000000-0000-4000-8000-000000000014', '01000000-0000-4000-8000-000000000002', 'Spicy Rigatoni Arrabbiata', 'spicy-rigatoni-arrabbiata', 'Rigatoni, slow tomato sugo, chili, basil, pecorino.', 'Rigatoni tossed in tomato sugo with chili, basil oil, and pecorino.', 21000, 4.7, 118, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1400&q=82', array['rigatoni','tomato','chili','pecorino'], array['vegetarian','spicy'], 730, 2, 18, false, false, false, true),
  ('10000000-0000-4000-8000-000000000015', '01000000-0000-4000-8000-000000000002', 'Fire-Grilled Lamb Chops', 'fire-grilled-lamb-chops', 'Rosemary lamb chops, mint chimichurri, charred lemon.', 'Premium lamb chops seared over fire and finished with mint chimichurri.', 36000, 4.9, 165, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1400&q=82', array['lamb','rosemary','mint','lemon'], array['gluten-free','featured'], 850, 0, 25, false, true, false, true),
  ('10000000-0000-4000-8000-000000000016', '01000000-0000-4000-8000-000000000003', 'Golden Harvest Grain Bowl', 'golden-harvest-grain-bowl', 'Farro, roasted squash, chickpeas, kale, tahini citrus.', 'Farro, roasted vegetables, greens, chickpeas, and tahini citrus dressing.', 17000, 4.7, 94, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1400&q=82', array['farro','squash','chickpeas','kale','tahini'], array['vegan'], 620, 0, 12, false, false, false, true),
  ('10000000-0000-4000-8000-000000000017', '01000000-0000-4000-8000-000000000003', 'Blackened Shrimp Rice Bowl', 'blackened-shrimp-rice-bowl', 'Shrimp, coconut rice, mango salsa, avocado, lime crema.', 'Blackened shrimp, coconut rice, mango salsa, avocado, and lime crema.', 20000, 4.8, 127, 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=1400&q=82', array['shrimp','coconut rice','mango','avocado'], array['gluten-free','popular'], 740, 1, 15, true, false, false, true),
  ('10000000-0000-4000-8000-000000000018', '01000000-0000-4000-8000-000000000003', 'Vegan Peanut Stew Bowl', 'vegan-peanut-stew-bowl', 'Groundnut stew, sweet potato, greens, red rice, herbs.', 'Peanut stew over red rice with sweet potato, greens, herbs, and toasted peanuts.', 18000, 4.7, 81, 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1400&q=82', array['peanut','sweet potato','greens','red rice'], array['vegan','gluten-free','spicy'], 700, 2, 15, false, false, false, true),
  ('10000000-0000-4000-8000-000000000019', '01000000-0000-4000-8000-000000000003', 'Chicken Caesar Power Bowl', 'chicken-caesar-power-bowl', 'Grilled chicken, romaine, grains, parmesan, crispy capers.', 'Charred chicken, romaine, ancient grains, parmesan, capers, and lemon dressing.', 19000, 4.6, 74, 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=1400&q=82', array['chicken','romaine','grains','parmesan'], array[]::text[], 690, 0, 13, false, false, false, true),
  ('10000000-0000-4000-8000-000000000020', '01000000-0000-4000-8000-000000000003', 'Tuna Poke Market Bowl', 'tuna-poke-market-bowl', 'Ahi tuna, sushi rice, edamame, cucumber, sesame soy.', 'Ahi tuna over sushi rice with edamame, cucumber, radish, and sesame soy.', 23000, 4.8, 129, 'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=1400&q=82', array['ahi tuna','rice','edamame','sesame'], array['new'], 650, 0, 11, false, false, true, true),
  ('10000000-0000-4000-8000-000000000021', '01000000-0000-4000-8000-000000000004', 'Basque Burnt Cheesecake', 'basque-burnt-cheesecake', 'Creamy caramelized cheesecake with berry compote.', 'Caramelized cheesecake with a custard center, berry compote, and vanilla cream.', 12000, 4.9, 188, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1400&q=82', array['cream cheese','vanilla','berries'], array['vegetarian','popular'], 540, 0, 5, true, true, false, true),
  ('10000000-0000-4000-8000-000000000022', '01000000-0000-4000-8000-000000000004', 'Chocolate Fondant', 'chocolate-fondant', 'Warm molten chocolate cake, malt cream, cocoa nibs.', 'Baked-to-order molten chocolate fondant with malted cream and sea salt.', 13000, 4.8, 137, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1400&q=82', array['dark chocolate','butter','cream','cocoa'], array['vegetarian'], 620, 0, 12, false, false, false, true),
  ('10000000-0000-4000-8000-000000000023', '01000000-0000-4000-8000-000000000004', 'Mango Coconut Panna Cotta', 'mango-coconut-panna-cotta', 'Silky coconut custard, mango gel, toasted coconut.', 'Coconut panna cotta with mango gel, toasted coconut, and lime zest.', 11000, 4.7, 82, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1400&q=82', array['coconut','mango','lime'], array['gluten-free'], 390, 0, 5, false, false, false, true),
  ('10000000-0000-4000-8000-000000000024', '01000000-0000-4000-8000-000000000004', 'Plantain Waffle Sundae', 'plantain-waffle-sundae', 'Plantain waffle, vanilla gelato, caramel, candied pecans.', 'Warm plantain waffle topped with vanilla gelato, caramel sauce, and candied pecans.', 14000, 4.8, 109, 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1400&q=82', array['plantain','gelato','caramel','pecan'], array['vegetarian','new'], 710, 0, 9, false, false, true, true),
  ('10000000-0000-4000-8000-000000000025', '01000000-0000-4000-8000-000000000004', 'Citrus Olive Oil Cake', 'citrus-olive-oil-cake', 'Moist olive oil cake, orange curd, pistachio crumble.', 'Olive oil cake with orange curd, whipped mascarpone, and pistachio crumble.', 11000, 4.6, 67, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1400&q=82', array['olive oil','orange','pistachio','mascarpone'], array['vegetarian'], 480, 0, 5, false, false, false, true),
  ('10000000-0000-4000-8000-000000000026', '01000000-0000-4000-8000-000000000005', 'Hibiscus Ginger Spritz', 'hibiscus-ginger-spritz', 'House hibiscus, ginger, lime, sparkling water.', 'Tart floral spritz with hibiscus, fresh ginger, lime, and sparkling water.', 8000, 4.8, 91, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1400&q=82', array['hibiscus','ginger','lime','sparkling water'], array['vegan','gluten-free','popular'], 120, 0, 4, true, false, false, true),
  ('10000000-0000-4000-8000-000000000027', '01000000-0000-4000-8000-000000000005', 'Cold Brew Tonic', 'cold-brew-tonic', 'Slow-steeped coffee, tonic, orange peel, rosemary.', 'Velvety cold brew, tonic water, orange peel, and rosemary aroma.', 7000, 4.6, 64, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1400&q=82', array['coffee','tonic','orange','rosemary'], array['vegan','gluten-free'], 80, 0, 3, false, false, false, true),
  ('10000000-0000-4000-8000-000000000028', '01000000-0000-4000-8000-000000000005', 'Mango Turmeric Smoothie', 'mango-turmeric-smoothie', 'Mango, turmeric, coconut yogurt, banana, lime.', 'Creamy mango smoothie with turmeric, coconut yogurt, banana, lime, and coconut.', 9000, 4.7, 72, 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=1400&q=82', array['mango','turmeric','coconut yogurt','banana'], array['vegan','gluten-free'], 260, 0, 5, false, false, false, true),
  ('10000000-0000-4000-8000-000000000029', '01000000-0000-4000-8000-000000000005', 'Smoked Pineapple Margarita', 'smoked-pineapple-margarita', 'Pineapple, lime, agave, smoked salt rim.', 'Zero-proof or tequila-ready margarita blend with smoked pineapple, lime, and agave.', 10000, 4.8, 118, 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1400&q=82', array['pineapple','lime','agave','smoked salt'], array['vegan','gluten-free','new'], 190, 0, 5, false, false, true, true),
  ('10000000-0000-4000-8000-000000000030', '01000000-0000-4000-8000-000000000005', 'Sparkling Citrus Iced Tea', 'sparkling-citrus-iced-tea', 'Black tea, orange, lemon, mint, light fizz.', 'Crisp iced tea with citrus, mint, light carbonation, and a clean finish.', 6000, 4.6, 58, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=82', array['black tea','orange','lemon','mint'], array['vegan','gluten-free'], 95, 0, 3, false, false, false, true)
on conflict (id) do update
set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  long_description = excluded.long_description,
  price = excluded.price,
  rating = excluded.rating,
  review_count = excluded.review_count,
  image_url = excluded.image_url,
  ingredients = excluded.ingredients,
  dietary = excluded.dietary,
  calories = excluded.calories,
  spice_level = excluded.spice_level,
  prep_minutes = excluded.prep_minutes,
  popular = excluded.popular,
  featured = excluded.featured,
  is_new = excluded.is_new,
  available = excluded.available;

insert into public.gallery_images (id, bucket_id, storage_path, image_url, alt, category, caption, sort_order, active)
values
  ('85000000-0000-4000-8000-000000000001', 'gallery-images', 'dishes/smoked-jollof-arancini.webp', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=82', 'Smoked jollof arancini plated with pepper aioli', 'dish', 'Smoked jollof arancini with a mozzarella center.', 1, true),
  ('85000000-0000-4000-8000-000000000002', 'gallery-images', 'dishes/charred-suya-skewers.webp', 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=1400&q=82', 'Charred beef skewers with herbs and onions', 'dish', 'Prime beef suya skewers with yaji spice.', 2, true),
  ('85000000-0000-4000-8000-000000000003', 'gallery-images', 'dishes/short-rib-ofada.webp', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=82', 'Braised short rib over rice and greens', 'dish', 'Short rib ofada, one of the signature mains.', 3, true),
  ('85000000-0000-4000-8000-000000000004', 'gallery-images', 'dishes/basque-cheesecake.webp', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1400&q=82', 'Creamy cheesecake with berry garnish', 'dish', 'Basque burnt cheesecake from the dessert station.', 4, true),
  ('85000000-0000-4000-8000-000000000005', 'gallery-images', 'dishes/hibiscus-ginger-spritz.webp', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1400&q=82', 'Hibiscus ginger spritz with citrus garnish', 'bar', 'House hibiscus spritz before dinner service.', 5, true),
  ('85000000-0000-4000-8000-000000000006', 'gallery-images', 'dining/dining-room-service.webp', 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1400&q=82', 'Guests dining inside a warm restaurant', 'dining_room', 'Dinner service in the DUPZ dining room.', 6, true),
  ('85000000-0000-4000-8000-000000000007', 'gallery-images', 'dining/private-table.webp', 'https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=1400&q=82', 'Shared plates arranged for a private table', 'event', 'Private dining table with chef-selected plates.', 7, true),
  ('85000000-0000-4000-8000-000000000008', 'gallery-images', 'dishes/fire-grilled-lamb.webp', 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1400&q=82', 'Fire-grilled lamb chops with herbs', 'dish', 'Lamb chops finished over the fire line.', 8, true),
  ('85000000-0000-4000-8000-000000000009', 'gallery-images', 'dishes/butter-garlic-prawns.webp', 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1400&q=82', 'Prawns cooked in garlic butter', 'dish', 'Butter garlic prawns ready for the pass.', 9, true),
  ('85000000-0000-4000-8000-000000000010', 'gallery-images', 'bar/cold-brew-tonic.webp', 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1400&q=82', 'Cold brew tonic on a bar counter', 'bar', 'Cold brew tonic from the zero-proof bar.', 10, true),
  ('85000000-0000-4000-8000-000000000011', 'gallery-images', 'team/chef-plating.webp', 'https://images.unsplash.com/photo-1566554273541-37a9ca77b91f?auto=format&fit=crop&w=1400&q=82', 'Chef plating a finished dish', 'team', 'Chef team plating before the dinner rush.', 11, true),
  ('85000000-0000-4000-8000-000000000012', 'gallery-images', 'dishes/salmon-moqueca.webp', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1400&q=82', 'Seared salmon with sauce and herbs', 'dish', 'Seared salmon moqueca with coconut tomato stew.', 12, true)
on conflict (id) do update
set
  bucket_id = excluded.bucket_id,
  storage_path = excluded.storage_path,
  image_url = excluded.image_url,
  alt = excluded.alt,
  category = excluded.category,
  caption = excluded.caption,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.coupons (id, code, type, value, expires_at, usage_limit, used, min_order_value, active)
values
  ('30000000-0000-4000-8000-000000000001', 'DUPZ10', 'percent', 10, '2027-01-31 23:59:59+00', 500, 132, 35000, true),
  ('30000000-0000-4000-8000-000000000002', 'DATE15', 'flat', 15000, '2026-12-31 23:59:59+00', 250, 48, 75000, true),
  ('30000000-0000-4000-8000-000000000003', 'LUNCH5', 'flat', 5000, '2026-09-30 23:59:59+00', 1000, 407, 20000, true)
on conflict (id) do update
set code = excluded.code, type = excluded.type, value = excluded.value, expires_at = excluded.expires_at, usage_limit = excluded.usage_limit, used = excluded.used, min_order_value = excluded.min_order_value, active = excluded.active;

insert into public.restaurant_tables (id, name, capacity, zone, active)
values
  ('20000000-0000-4000-8000-000000000001', 'W1', 2, 'Window', true),
  ('20000000-0000-4000-8000-000000000002', 'W2', 2, 'Window', true),
  ('20000000-0000-4000-8000-000000000003', 'P1', 4, 'Patio', true),
  ('20000000-0000-4000-8000-000000000004', 'P2', 6, 'Patio', true),
  ('20000000-0000-4000-8000-000000000005', 'C1', 2, 'Chef Counter', true),
  ('20000000-0000-4000-8000-000000000006', 'D1', 4, 'Dining Room', true),
  ('20000000-0000-4000-8000-000000000007', 'D2', 8, 'Dining Room', true),
  ('20000000-0000-4000-8000-000000000008', 'PR', 10, 'Private', true)
on conflict (id) do update
set name = excluded.name, capacity = excluded.capacity, zone = excluded.zone, active = excluded.active;

insert into public.delivery_zones (id, name, fee, eta_minutes, minimum_order, active)
values
  ('90000000-0000-4000-8000-000000000001', 'Downtown', 4000, 25, 20000, true),
  ('90000000-0000-4000-8000-000000000002', 'Capitol Hill', 5000, 32, 25000, true),
  ('90000000-0000-4000-8000-000000000003', 'Georgetown', 6000, 38, 35000, true)
on conflict (id) do update
set name = excluded.name, fee = excluded.fee, eta_minutes = excluded.eta_minutes, minimum_order = excluded.minimum_order, active = excluded.active;

insert into public.orders (
  id,
  user_id,
  customer_name,
  customer_email,
  address_id,
  type,
  status,
  subtotal,
  tax,
  delivery_fee,
  tip,
  discount,
  total,
  coupon_id,
  scheduled_for,
  eta_minutes,
  payment_status,
  payment_provider,
  delivery_latitude,
  delivery_longitude,
  driver_name,
  created_at,
  updated_at
)
values
  ('DUPZ-1048', '00000000-0000-4000-8000-000000000001', 'Amara King', 'customer@dupz.test', '40000000-0000-4000-8000-000000000001', 'delivery', 'preparing', 48000, 4800, 4000, 7000, 5000, 58800, '30000000-0000-4000-8000-000000000001', now() + interval '15 minutes', 22, 'paid', 'demo', 38.9072, -77.0369, 'Andre', now() - interval '14 minutes', now() - interval '3 minutes'),
  ('DUPZ-1049', '00000000-0000-4000-8000-000000000001', 'Amara King', 'customer@dupz.test', null, 'pickup', 'confirmed', 44000, 4400, 0, 5000, 0, 53400, null, now() + interval '35 minutes', 18, 'paid', 'demo', null, null, null, now() - interval '8 minutes', now() - interval '4 minutes'),
  ('DUPZ-1042', '00000000-0000-4000-8000-000000000001', 'Amara King', 'customer@dupz.test', '40000000-0000-4000-8000-000000000001', 'delivery', 'completed', 28000, 2800, 4000, 6000, 0, 40800, null, now() - interval '5 days', 0, 'paid', 'demo', null, null, null, now() - interval '5 days', now() - interval '4 days 23 hours 22 minutes'),
  ('DUPZ-1050', '00000000-0000-4000-8000-000000000007', 'Miles Chen', 'miles@dupz.test', '40000000-0000-4000-8000-000000000003', 'delivery', 'out_for_delivery', 67000, 6700, 5000, 9000, 15000, 72700, '30000000-0000-4000-8000-000000000002', now() + interval '5 minutes', 12, 'paid', 'demo', 38.9101, -77.0442, 'Lola', now() - interval '31 minutes', now() - interval '2 minutes'),
  ('DUPZ-1051', '00000000-0000-4000-8000-000000000008', 'Priya N.', 'priya@dupz.test', null, 'dine_in', 'placed', 49000, 4900, 0, 8000, 0, 61900, null, now() + interval '1 hour', 20, 'paid', 'demo', null, null, null, now() - interval '2 minutes', now() - interval '2 minutes')
on conflict (id) do update
set status = excluded.status, updated_at = excluded.updated_at;

insert into public.order_items (id, order_id, menu_item_id, name, quantity, price, image_url, customizations)
values
  ('60000000-0000-4000-8000-000000000001', 'DUPZ-1048', '10000000-0000-4000-8000-000000000008', 'Short Rib Ofada', 1, 32000, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":["Extra greens"],"spiceLevel":"Medium"}'),
  ('60000000-0000-4000-8000-000000000002', 'DUPZ-1048', '10000000-0000-4000-8000-000000000026', 'Hibiscus Ginger Spritz', 2, 8000, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"None"}'),
  ('60000000-0000-4000-8000-000000000003', 'DUPZ-1049', '10000000-0000-4000-8000-000000000013', 'Heritage Beef Burger', 2, 22000, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":["Smoked cheddar"],"spiceLevel":"None"}'),
  ('60000000-0000-4000-8000-000000000004', 'DUPZ-1042', '10000000-0000-4000-8000-000000000007', 'Truffle Egusi Ravioli', 1, 28000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"None"}'),
  ('60000000-0000-4000-8000-000000000005', 'DUPZ-1050', '10000000-0000-4000-8000-000000000015', 'Fire-Grilled Lamb Chops', 1, 36000, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"None"}'),
  ('60000000-0000-4000-8000-000000000006', 'DUPZ-1050', '10000000-0000-4000-8000-000000000021', 'Basque Burnt Cheesecake', 1, 12000, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"None"}'),
  ('60000000-0000-4000-8000-000000000007', 'DUPZ-1050', '10000000-0000-4000-8000-000000000026', 'Hibiscus Ginger Spritz', 2, 8000, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"None"}'),
  ('60000000-0000-4000-8000-000000000008', 'DUPZ-1051', '10000000-0000-4000-8000-000000000002', 'Charred Suya Skewers', 1, 16000, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"Hot"}'),
  ('60000000-0000-4000-8000-000000000009', 'DUPZ-1051', '10000000-0000-4000-8000-000000000010', 'Seared Salmon Moqueca', 1, 30000, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"Mild"}'),
  ('60000000-0000-4000-8000-000000000010', 'DUPZ-1051', '10000000-0000-4000-8000-000000000030', 'Sparkling Citrus Iced Tea', 1, 6000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=82', '{"size":"Regular","extras":[],"spiceLevel":"None"}')
on conflict (id) do nothing;

insert into public.order_status_events (id, order_id, status, note, actor_id, actor_role, created_at)
values
  ('86000000-0000-4000-8000-000000000001', 'DUPZ-1048', 'placed', 'Order received from Amara through web checkout.', '00000000-0000-4000-8000-000000000001', 'customer', now() - interval '14 minutes'),
  ('86000000-0000-4000-8000-000000000002', 'DUPZ-1048', 'confirmed', 'Floor lead confirmed payment and sent ticket to kitchen.', '00000000-0000-4000-8000-000000000004', 'manager', now() - interval '11 minutes'),
  ('86000000-0000-4000-8000-000000000003', 'DUPZ-1048', 'preparing', 'Expo started short rib and drinks ticket.', '00000000-0000-4000-8000-000000000003', 'kitchen', now() - interval '3 minutes'),
  ('86000000-0000-4000-8000-000000000004', 'DUPZ-1049', 'placed', 'Pickup order created from saved customer profile.', '00000000-0000-4000-8000-000000000001', 'customer', now() - interval '8 minutes'),
  ('86000000-0000-4000-8000-000000000005', 'DUPZ-1049', 'confirmed', 'Pickup ticket confirmed for counter handoff.', '00000000-0000-4000-8000-000000000004', 'manager', now() - interval '4 minutes'),
  ('86000000-0000-4000-8000-000000000006', 'DUPZ-1042', 'placed', 'Completed historical order imported for loyalty ledger.', '00000000-0000-4000-8000-000000000001', 'customer', now() - interval '5 days'),
  ('86000000-0000-4000-8000-000000000007', 'DUPZ-1042', 'completed', 'Delivered and closed after guest confirmation.', '00000000-0000-4000-8000-000000000005', 'staff', now() - interval '4 days 23 hours'),
  ('86000000-0000-4000-8000-000000000008', 'DUPZ-1050', 'placed', 'Miles placed delivery order with dessert add-on.', '00000000-0000-4000-8000-000000000007', 'customer', now() - interval '31 minutes'),
  ('86000000-0000-4000-8000-000000000009', 'DUPZ-1050', 'preparing', 'Kitchen completed lamb chops and dessert packing.', '00000000-0000-4000-8000-000000000003', 'kitchen', now() - interval '14 minutes'),
  ('86000000-0000-4000-8000-000000000010', 'DUPZ-1050', 'out_for_delivery', 'Lola picked up the delivery bag.', '00000000-0000-4000-8000-000000000006', 'staff', now() - interval '2 minutes'),
  ('86000000-0000-4000-8000-000000000011', 'DUPZ-1051', 'placed', 'Priya created dine-in order ahead of chef counter seating.', '00000000-0000-4000-8000-000000000008', 'customer', now() - interval '2 minutes')
on conflict (id) do update
set
  status = excluded.status,
  note = excluded.note,
  actor_id = excluded.actor_id,
  actor_role = excluded.actor_role,
  created_at = excluded.created_at;

insert into public.reservations (id, user_id, customer_name, email, phone, table_id, date, time, party_size, status, requests, created_at)
values
  ('RSV-2201', '00000000-0000-4000-8000-000000000001', 'Amara King', 'customer@dupz.test', '+2348121638903', '20000000-0000-4000-8000-000000000003', current_date + 2, '19:30', 4, 'confirmed', 'Window if possible, birthday dinner.', now() - interval '1 day'),
  ('RSV-2202', '00000000-0000-4000-8000-000000000001', 'Amara King', 'customer@dupz.test', '+2348121638903', '20000000-0000-4000-8000-000000000001', current_date - 10, '20:00', 2, 'completed', null, now() - interval '18 days'),
  ('RSV-2203', '00000000-0000-4000-8000-000000000007', 'Miles Chen', 'miles@dupz.test', '+2348121638903', '20000000-0000-4000-8000-000000000008', current_date + 4, '18:30', 8, 'pending', 'Private room for investor dinner.', now() - interval '3 hours'),
  ('RSV-2204', '00000000-0000-4000-8000-000000000008', 'Priya N.', 'priya@dupz.test', '+2348121638903', '20000000-0000-4000-8000-000000000005', current_date + 1, '20:15', 2, 'confirmed', 'Chef counter if available.', now() - interval '5 hours')
on conflict (id) do update
set status = excluded.status, requests = excluded.requests;

insert into public.loyalty_transactions (id, user_id, points, description, order_id, created_at)
values
  ('81000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 408, 'Points earned on DUPZ-1042', 'DUPZ-1042', now() - interval '5 days'),
  ('81000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 588, 'Points pending for DUPZ-1048', 'DUPZ-1048', now() - interval '14 minutes'),
  ('81000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000007', 727, 'Points pending for DUPZ-1050', 'DUPZ-1050', now() - interval '31 minutes')
on conflict (id) do nothing;

insert into public.reviews (id, user_id, menu_item_id, customer_name, rating, title, body, status, response, created_at)
values
  ('82000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000008', 'Amara King', 5, 'The rare delivery meal that feels plated.', 'Everything arrived hot, beautiful, and carefully packed. The short rib is unreal.', 'published', 'Thank you, Amara. The kitchen loved reading this.', '2026-06-10 19:24:00+00'),
  ('82000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000007', null, 'Miles Chen', 5, 'Reservation flow was smoother than most apps.', 'Booked a patio table in seconds and staff already knew our occasion when we arrived.', 'published', null, '2026-06-14 15:12:00+00'),
  ('82000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000001', 'Priya N.', 4, 'Gorgeous menu, fast pickup.', 'The arancini and hibiscus spritz were standouts. I want a little more heat next time.', 'published', null, '2026-06-16 21:30:00+00')
on conflict (id) do update
set status = excluded.status, response = excluded.response;

insert into public.chat_sessions (id, user_id, customer_name, email, status, assigned_agent, created_at, updated_at)
values
  ('70000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Amara King', 'customer@dupz.test', 'open', 'Nia Roberts', now() - interval '5 minutes', now() - interval '2 minutes'),
  ('70000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000007', 'Miles Chen', 'miles@dupz.test', 'waiting', null, now() - interval '1 minute', now() - interval '1 minute')
on conflict (id) do update
set status = excluded.status, assigned_agent = excluded.assigned_agent, updated_at = excluded.updated_at;

insert into public.chat_messages (id, session_id, sender, sender_name, body, created_at)
values
  ('71000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000001', 'customer', 'Amara King', 'Can I make my order a little less spicy?', now() - interval '5 minutes'),
  ('71000000-0000-4000-8000-000000000002', '70000000-0000-4000-8000-000000000001', 'agent', 'Nia Roberts', 'Absolutely. I added a note for the kitchen to keep the pepper sauce on the side.', now() - interval '3 minutes'),
  ('71000000-0000-4000-8000-000000000003', '70000000-0000-4000-8000-000000000002', 'customer', 'Miles Chen', 'Can I add one more dessert to DUPZ-1050?', now() - interval '1 minute'),
  ('71000000-0000-4000-8000-000000000004', '70000000-0000-4000-8000-000000000002', 'bot', 'DUPZ Concierge', 'Thanks for reaching DUPZ. A live agent can reply from the dashboard shortly.', now() - interval '45 seconds')
on conflict (id) do nothing;

insert into public.staff_profiles (id, user_id, title, phone, activity, active)
values
  ('83000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'Expo chef', '+2348121638903', 'Expo line', true),
  ('83000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', 'Floor lead', '+2348121638903', 'Floor lead', true),
  ('83000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000005', 'Delivery lead', '+2348121638903', 'Delivery', true),
  ('83000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000006', 'Host', '+2348121638903', 'Host stand', true)
on conflict (id) do update
set title = excluded.title, phone = excluded.phone, activity = excluded.activity, active = excluded.active;

insert into public.staff_shifts (id, user_id, starts_at, ends_at, station, notes)
values
  ('84000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', current_date + time '15:00', current_date + time '23:00', 'Expo line', 'Primary kitchen dashboard owner'),
  ('84000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', current_date + time '12:00', current_date + time '21:00', 'Dining room', 'Manager on duty'),
  ('84000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000005', current_date + time '17:00', current_date + interval '1 day', 'Delivery', 'Peak dinner delivery'),
  ('84000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000006', current_date + time '10:00', current_date + time '18:00', 'Host stand', 'Reservation confirmations')
on conflict (id) do update
set starts_at = excluded.starts_at, ends_at = excluded.ends_at, station = excluded.station, notes = excluded.notes;

insert into public.newsletter_subscriptions (id, email, source, status, created_at, updated_at)
values
  ('87000000-0000-4000-8000-000000000001', 'amara.king@example.com', 'home', 'subscribed', now() - interval '38 days', now() - interval '38 days'),
  ('87000000-0000-4000-8000-000000000002', 'miles.chen@example.com', 'reservation-flow', 'subscribed', now() - interval '21 days', now() - interval '21 days'),
  ('87000000-0000-4000-8000-000000000003', 'priya.n@example.com', 'footer', 'subscribed', now() - interval '14 days', now() - interval '14 days'),
  ('87000000-0000-4000-8000-000000000004', 'private.events@example.com', 'private-dining', 'subscribed', now() - interval '6 days', now() - interval '6 days'),
  ('87000000-0000-4000-8000-000000000005', 'lunchclub@example.com', 'menu', 'unsubscribed', now() - interval '45 days', now() - interval '3 days')
on conflict (email) do update
set
  source = excluded.source,
  status = excluded.status,
  updated_at = excluded.updated_at;

insert into public.restaurant_settings (id, name, phone, email, address, hours, tax_rate, delivery_radius_miles, map_embed)
values (
  'settings',
  'DUPZ RESTAURANT',
  '+2348121638903',
  'hello@dupzrestaurant.com',
  '128 Ember Lane, Washington, DC 20001',
  '{"Monday":"11:00 AM - 10:00 PM","Tuesday":"11:00 AM - 10:00 PM","Wednesday":"11:00 AM - 10:00 PM","Thursday":"11:00 AM - 11:00 PM","Friday":"11:00 AM - 12:00 AM","Saturday":"10:00 AM - 12:00 AM","Sunday":"10:00 AM - 9:00 PM"}',
  0.1,
  8,
  'https://maps.google.com/maps?q=Washington%20DC&t=&z=13&ie=UTF8&iwloc=&output=embed'
)
on conflict (id) do update
set
  name = excluded.name,
  phone = excluded.phone,
  email = excluded.email,
  address = excluded.address,
  hours = excluded.hours,
  tax_rate = excluded.tax_rate,
  delivery_radius_miles = excluded.delivery_radius_miles,
  map_embed = excluded.map_embed;
