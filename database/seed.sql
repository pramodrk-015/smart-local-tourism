-- ============================================================
-- Smart Local Tourism Business Portal - Realistic Seed Data
-- Region: Kochi, Munnar, Alleppey & Athirappilly (Kerala, India)
--
-- Default Demo Accounts (bcrypt hash for literal: password)
--   Admin   : admin@smarttourism.in  | Password: password
--   Tourist : aarav@example.com      | Password: password
--   Tourist : meera@example.com      | Password: password
--   Tourist : rohan@example.com      | Password: password
-- ============================================================

USE `smart_tourism_portal`;

-- 1. Users
INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password_hash`, `role`, `bio`, `city`, `avatar_initials`, `status`) VALUES
(1, 'Portal Administrator', 'admin@smarttourism.in', '+91 98470 00100', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'Managing Smart Local Tourism Business Portal operations and partner listings.', 'Kochi', 'PA', 'active'),
(2, 'Aarav Nair', 'aarav@example.com', '+91 98451 23456', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'Nature photographer and weekend road-tripper.', 'Bengaluru', 'AN', 'active'),
(3, 'Meera Menon', 'meera@example.com', '+91 97440 56789', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'Foodie, heritage explorer, and solo traveler.', 'Chennai', 'MM', 'active'),
(4, 'Rohan Verma', 'rohan@example.com', '+91 98201 44556', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'Family traveler looking for eco-resorts and safe local tours.', 'Mumbai', 'RV', 'active');

-- 2. Tourist Places (10 Destinations)
INSERT INTO `places` (`id`, `name`, `slug`, `category`, `location`, `area`, `short_description`, `description`, `timings`, `entry_fee`, `fee_note`, `contact_phone`, `contact_email`, `best_season`, `latitude`, `longitude`, `image_url`, `rating`, `review_count`, `is_featured`, `is_popular`, `highlights`) VALUES
(1, 'Munnar Emerald Tea Hills', 'munnar-emerald-tea-hills', 'Hill Station', 'Kannan Devan Hills, Munnar, Kerala', 'Munnar',
 'Sweeping manicured tea estates, cool misty valleys, and panoramic sunrise viewpoints at 1,600 meters.',
 'Munnar Emerald Tea Hills offers one of the most iconic highland landscapes in South India. Walk along winding estate trails, breathe in the crisp eucalyptus and tea-leaf air, visit century-old tea factories to observe orthodox leaf processing, and take in sweeping sunrise vistas across the Western Ghats. Ideal for photographers, families, and eco-travelers seeking serene mountain views.',
 '6:00 AM - 6:00 PM', 50.00, '₹50 per adult · Children under 12 free', '+91 4865 230 340', 'info@munnarhills.in', 'Sep - Mar',
 10.0889000, 77.0595000, 'assets/images/place-munnar.jpg', 4.90, 2, 1, 1,
 JSON_ARRAY('Guided tea-picking walks', 'Tea museum & tasting room', 'Sunrise viewpoint deck', 'Scenic photo spots')),

(2, 'Alleppey Backwater Lagoons', 'alleppey-backwater-lagoons', 'Backwaters', 'Punnamada Finishing Point, Alappuzha, Kerala', 'Alleppey',
 'Peaceful palm-fringed canals explored aboard traditional wooden Kettuvallam houseboats.',
 'Glide across a tranquil labyrinth of sapphire lagoons, emerald paddy fields, and narrow village canals in Alleppey. Watch fishermen cast nets, pass historic waterside churches, and sample freshly prepared Karimeen fish curry on board. Sunset cruises and overnight houseboat stays make this the crowning jewel of local coastal tourism.',
 '6:30 AM - 7:30 PM', 0.00, 'Free shoreline access · Boat rides from ₹600', '+91 477 225 1796', 'backwaters@alleppeytourism.in', 'Oct - Feb',
 9.4981000, 76.3388000, 'assets/images/place-alleppey.jpg', 4.90, 1, 1, 1,
 JSON_ARRAY('Houseboat boarding jetty', 'Village canoe tours', 'Sunset lagoon photography', 'Coir weaving hamlets')),

(3, 'Fort Kochi Heritage Promenade', 'fort-kochi-heritage-promenade', 'Heritage', 'Princess Street & Vasco da Gama Square, Kochi', 'Kochi',
 'Historic waterfront featuring iconic Chinese fishing nets, colonial lanes, art cafes, and spice depots.',
 'Fort Kochi blends centuries of maritime history with a vibrant contemporary arts scene. Begin with a morning stroll past the iconic cantilevered Chinese fishing nets, explore St. Francis Church and pastel-colored Dutch bungalows, browse boutique galleries, and watch cargo ships glide past golden sunsets along the Arabian Sea.',
 'Open 24 Hours (Museums 10 AM - 5 PM)', 0.00, 'Free public promenade · Heritage museum ₹40', '+91 484 221 7050', 'heritage@kochitours.in', 'Oct - Mar',
 9.9658000, 76.2421000, 'assets/images/place-kochi.jpg', 4.70, 1, 1, 1,
 JSON_ARRAY('Chinese fishing nets', 'Colonial architecture walk', 'Street art & biennale murals', 'Fresh seafood stalls')),

(4, 'Athirappilly Rainforest Falls', 'athirappilly-rainforest-falls', 'Waterfall', 'Chalakudy River Basin, Thrissur District', 'Athirappilly',
 'Kerala’s largest cascading waterfall plunging 80 feet amidst dense emerald rainforest.',
 'Often called the Niagara of South India, Athirappilly Falls thunders across the Chalakudy River surrounded by biodiversity-rich Sholayar forests. Well-maintained walking trails lead from the upper deck down to the misty base viewpoint, where visitors frequently spot Great Hornbills and lush tropical flora.',
 '8:00 AM - 5:00 PM', 50.00, '₹50 Indian adults · ₹200 foreign nationals', '+91 480 276 9123', 'falls@athirappillyeco.in', 'Jun - Jan',
 10.2851000, 76.5698000, 'assets/images/place-waterfall.jpg', 4.80, 1, 1, 1,
 JSON_ARRAY('Lower & upper viewing decks', 'Rainforest trekking path', 'Birdwatching zone', 'Eco-guides available')),

(5, 'Mattupetty Mountain Lake', 'mattupetty-mountain-lake', 'Lake', 'Mattupetty Dam Road, 13 km from Munnar', 'Munnar',
 'Serene high-altitude reservoir reflecting misty green hills with pedal boating and lakeside picnics.',
 'Nestled between rolling shola forests and grassy peaks, Mattupetty Lake is a peaceful retreat for couples and families. Rent a paddle boat or speed boat operated by the District Tourism Promotion Council, enjoy sweeping reflections of the surrounding tea valleys, and spot elephants along the distant ridge at dawn.',
 '9:30 AM - 5:00 PM', 20.00, '₹20 entry · Boating ₹350 - ₹800', '+91 4865 242 200', 'lake@munnarhills.in', 'Sep - Mar',
 10.1066000, 77.1243000, 'assets/images/hero-banner.jpg', 4.60, 1, 1, 0,
 JSON_ARRAY('Paddle & motor boating', 'Dam bridge panorama', 'Lakeside snack kiosks', 'Dairy farm viewpoint')),

(6, 'Marari Turquoise Beach', 'marari-turquoise-beach', 'Beach', 'Mararikulam North, Alappuzha Coast', 'Alleppey',
 'Quiet golden-sand shoreline fringed by coconut groves, ideal for swimming and serene sunsets.',
 'Just 15 minutes from Alleppey town, Marari Beach offers an unspoiled alternative to busy commercial beaches. Relax under swaying palms, enjoy gentle Arabian Sea waves, try morning beach yoga sessions, or stroll through neighboring fishing villages known for traditional catamaran launches.',
 '5:30 AM - 7:30 PM', 0.00, 'Free public beach · Loungers optional', '+91 477 286 2440', 'coast@mararishores.in', 'Nov - Mar',
 9.6001000, 76.2981000, 'assets/images/place-beach.jpg', 4.70, 0, 1, 1,
 JSON_ARRAY('Clean sandy coastline', 'Sunrise yoga spot', 'Beachfront cafes', 'Lifeguard patrolled zone')),

(7, 'Jew Town & Spice Quarter', 'jew-town-spice-quarter', 'Heritage', 'Mattancherry, Kochi, Kerala', 'Kochi',
 'Fragrant historic lanes lined with antique emporiums, cardamom warehouses, and handwoven textiles.',
 'Step back into Kochi’s centuries-old spice trade along the cobblestone streets of Jew Town. Visit the Paradesi Synagogue, discover rare brass lamps and rosewood carvings in charming antique galleries, and sample organic cardamom, vanilla, cinnamon, and black pepper sourced straight from high-range farms.',
 '10:00 AM - 6:00 PM', 10.00, '₹10 synagogue ticket · Market entry free', '+91 484 222 4328', 'mattancherry@kochitours.in', 'Oct - Apr',
 9.9574000, 76.2594000, 'assets/images/place-kochi.jpg', 4.60, 0, 0, 1,
 JSON_ARRAY('Paradesi Synagogue', 'Organic spice auctions', 'Antique shops', 'Courtyard cafes')),

(8, 'Eravikulam Eco Sanctuary', 'eravikulam-eco-sanctuary', 'Wildlife & Nature', 'Rajamalai, Munnar Highlands', 'Munnar',
 'Protected rolling grasslands famous for the endangered Nilgiri Tahr and cloud-swept Anamudi views.',
 'Eravikulam Eco Sanctuary safeguards South India’s highest peak region and rare shola-grassland habitat. Eco-friendly park shuttles ferry visitors up winding mountain roads to paved trails where you can observe Nilgiri Tahr grazing up close and admire dramatic vistas over the Western Ghats.',
 '7:30 AM - 4:00 PM', 200.00, '₹200 Indian adults · ₹500 foreign nationals', '+91 4865 231 587', 'sanctuary@munnarwildlife.in', 'Sep - Nov, Jan - Apr',
 10.1945000, 77.0598000, 'assets/images/place-munnar.jpg', 4.80, 0, 0, 1,
 JSON_ARRAY('Nilgiri Tahr sighting', 'Eco shuttle transfer', 'Cloud forest views', 'Guided nature walks')),

(9, 'Vazhachal Emerald Cascades', 'vazhachal-emerald-cascades', 'Waterfall', 'Sholayar Forest Range, 5 km from Athirappilly', 'Athirappilly',
 'Broad rocky river cascades shaded by towering rainforest canopy and misty stone bridges.',
 'Located just upstream from Athirappilly, Vazhachal offers a calmer, deeply green woodland setting. Listen to rushing mountain water over smooth granite terraces while strolling through botanical gardens packed with rare medicinal plants and orchids.',
 '8:00 AM - 5:00 PM', 50.00, 'Combined entry pass with Athirappilly', '+91 480 276 9123', 'falls@athirappillyeco.in', 'Jun - Feb',
 10.2994000, 76.5973000, 'assets/images/place-waterfall.jpg', 4.50, 0, 0, 0,
 JSON_ARRAY('Orchid & herb trail', 'Forest picnic decks', 'Scenic stone bridge', 'Family-friendly paths')),

(10, 'Kumbalangi Model Eco-Village', 'kumbalangi-model-eco-village', 'Backwaters', 'Kumbalangi Island, Kochi, Kerala', 'Kochi',
 'India’s first model tourism village showcasing sustainable crab farming, mangroves, and night bioluminescence.',
 'Surrounded by peaceful backwaters south of Kochi, Kumbalangi celebrates community-led eco-tourism. Experience mangrove kayaking, learn traditional coir-rope spinning, join local fishing families for a home-cooked meal, and witness shimmering blue bioluminescent waves on select moonless evenings.',
 '7:00 AM - 8:30 PM', 100.00, '₹100 village trail · Kayaking ₹450', '+91 484 224 0822', 'hello@kumbalangieco.in', 'Nov - Apr',
 9.8691000, 76.2837000, 'assets/images/place-beach.jpg', 4.70, 0, 0, 0,
 JSON_ARRAY('Mangrove kayaking', 'Home-cooked local lunch', 'Bio-luminescent bay', 'Coir craft demos'));

-- 3. Local Businesses (16 Businesses covering ALL 6 required categories)
INSERT INTO `businesses` (`id`, `name`, `slug`, `category`, `subcategory`, `location`, `area`, `short_description`, `description`, `price`, `price_unit`, `opening_hours`, `contact_phone`, `contact_email`, `website`, `latitude`, `longitude`, `image_url`, `rating`, `review_count`, `is_featured`, `is_popular`, `services_json`) VALUES
(1, 'Verdant Mist Eco Resort', 'verdant-mist-eco-resort', 'Hotels & Resorts', 'Boutique Hill Resort', 'Bison Valley Road, Munnar', 'Munnar',
 'Infinity-pool hillside sanctuary surrounded by cardamom gardens and panoramic valley views.',
 'Perched gently on a private tea-estate ridge, Verdant Mist Eco Resort blends sustainable timber architecture with warm hospitality. Every balcony room overlooks sweeping emerald hills, and guests enjoy complimentary organic breakfast, guided morning plantation walks, Ayurveda wellness therapies, and heated infinity pool access.',
 5400.00, 'per night', 'Check-in 2:00 PM · 24/7 Front Desk', '+91 4865 234 900', 'stay@verdantmist.in', 'https://verdantmist.in',
 10.0725000, 77.0532000, 'assets/images/place-munnar.jpg', 4.90, 2, 1, 1,
 JSON_ARRAY('Infinity Valley Pool', 'Complimentary Breakfast', 'Estate Walking Trail', 'Ayurveda Spa', 'Free Wi-Fi & Parking')),

(2, 'Blue Lagoon Water Villas', 'blue-lagoon-water-villas', 'Hotels & Resorts', 'Lakeside Cottages', 'Punnamada Shore, Alleppey', 'Alleppey',
 'Serene waterfront wooden cottages with private decks right beside the sapphire backwaters.',
 'Wake up to gentle ripples and birdsong at Blue Lagoon Water Villas. Our handcrafted eco-cottages sit right along the Alleppey lagoon edge with private sit-outs, sunset kayak rentals, houseboat boarding access directly from the jetty, and fresh catch dinners under lantern-lit palms.',
 6200.00, 'per night', 'Check-in 1:00 PM · 24/7 Concierge', '+91 477 225 8810', 'reservations@bluelagoonvillas.in', 'https://bluelagoonvillas.in',
 9.5034000, 76.3422000, 'assets/images/place-alleppey.jpg', 4.80, 1, 1, 1,
 JSON_ARRAY('Private Lake Deck', 'Free Kayak Access', 'Sunset Houseboat Pier', 'Garden Restaurant', 'Airport Transfer')),

(3, 'Harbor Breeze Heritage Inn', 'harbor-breeze-heritage-inn', 'Hotels & Resorts', 'Boutique Hotel', 'K.B. Jacob Road, Fort Kochi', 'Kochi',
 'Restored courtyard mansion steps from Chinese fishing nets, cafés, and galleries.',
 'Experience old-world Kochi charm combined with modern comfort. Harbor Breeze Heritage Inn features airy teal-and-white rooms around a tropical courtyard pool, bicycle rentals for coastal exploration, and curated heritage walk maps.',
 3800.00, 'per night', '24/7 Reception', '+91 484 221 9044', 'hello@harborbreezeinn.in', 'https://harborbreezeinn.in',
 9.9632000, 76.2454000, 'assets/images/place-munnar.jpg', 4.70, 0, 0, 1,
 JSON_ARRAY('Courtyard Pool', 'Free Bicycles', 'Local Breakfast', 'Airport Pickup', 'Fast Wi-Fi')),

(4, 'Malabar Garden Kitchen', 'malabar-garden-kitchen', 'Restaurants & Cafes', 'Traditional Restaurant', 'Bastion Street, Fort Kochi', 'Kochi',
 'Open-air coastal restaurant famed for banana-leaf Sadya, tiger prawns, and Malabar curries.',
 'Dine beneath blooming bougainvillea and swaying coconut trees at Malabar Garden Kitchen. Using daily catches from Fort Kochi fishermen and heirloom spices from Wayanad, our chefs craft unforgettable vegetarian Sadya platters, appam with vegetable stew, and fragrant coconut seafood curries.',
 850.00, 'per person', '11:30 AM - 10:30 PM', '+91 484 221 5520', 'dine@malabargarden.in', 'https://malabargarden.in',
 9.9665000, 76.2449000, 'assets/images/place-kochi.jpg', 4.80, 1, 1, 1,
 JSON_ARRAY('Banana-leaf Sadya', 'Fresh Coastal Seafood', 'Vegan & GF Options', 'Garden Courtyard', 'Live Acoustic Evenings')),

(5, 'CloudNine Terrace Cafe', 'cloudnine-terrace-cafe', 'Restaurants & Cafes', 'Hillside Cafe & Roastery', 'Top Station Road, Munnar', 'Munnar',
 'Glass-walled mountain cafe serving single-origin pour-over coffee, artisanal teas, and fresh bakes.',
 'Warm up after a misty morning trek at CloudNine Terrace Cafe. Sample estate-roasted espresso, cardamom masala chai, honey-glazed banana pancakes, and grilled herb sandwiches while watching low clouds drift across the green tea valleys.',
 450.00, 'per person', '8:00 AM - 8:00 PM', '+91 4865 231 122', 'brew@cloudninecafe.in', 'https://cloudninecafe.in',
 10.0897000, 77.0642000, 'assets/images/hero-banner.jpg', 4.70, 1, 1, 1,
 JSON_ARRAY('Single-origin Coffee', 'Artisan Tea Flights', 'Valley View Deck', 'Free High-Speed Wi-Fi', 'Fresh Bakery')),

(6, 'Kayal Spice Diner', 'kayal-spice-diner', 'Restaurants & Cafes', 'Backwater Dining', 'Boat Jetty Road, Alleppey', 'Alleppey',
 'Family-run waterside eatery celebrating authentic Kuttanad duck roast, Karimeen pollichathu, and fresh juices.',
 'Located a two-minute stroll from the Alleppey boat jetty, Kayal Spice Diner brings home-style backwater recipes to travelers. Enjoy warm hospitality, generous sharing platters, and shaded canal-view seating.',
 650.00, 'per person', '11:00 AM - 10:00 PM', '+91 477 226 3010', 'tables@kayalspice.in', 'https://kayalspice.in',
 9.5002000, 76.3371000, 'assets/images/place-kochi.jpg', 4.60, 0, 0, 0,
 JSON_ARRAY('Karimeen Pollichathu', 'Family Combos', 'Canal-Side Tables', 'Takeaway Tiffins')),

(7, 'Emerald Routes Travel Co.', 'emerald-routes-travel-co', 'Travel Agencies', 'Custom Tour Operator', 'M.G. Road, Ernakulam, Kochi', 'Kochi',
 'Licensed local travel agency designing seamless multi-day Kerala itineraries, eco-stays, and houseboat bookings.',
 'Emerald Routes Travel Co. crafts tailor-made holiday packages for solo travelers, honeymooners, and families. With transparent pricing, verified local hotel partnerships, 24/7 WhatsApp trip support, and sustainable tourism certification, planning your entire itinerary is effortless.',
 4500.00, 'per package', '9:00 AM - 7:30 PM', '+91 484 236 7788', 'trips@emeraldroutes.in', 'https://emeraldroutes.in',
 9.9798000, 76.2834000, 'assets/images/hero-banner.jpg', 4.90, 1, 1, 1,
 JSON_ARRAY('Custom Itineraries', 'Houseboat & Hotel Bundles', 'Group Tours', '24/7 Support', 'Eco-certified Partners')),

(8, 'Backwater Horizons Tours', 'backwater-horizons-tours', 'Travel Agencies', 'Houseboat & Cruise Desk', 'Finishing Point, Alleppey', 'Alleppey',
 'Trusted agency specializing in deluxe private houseboats, shikhara sunset rides, and village canoe tours.',
 'Compare inspected houseboat fleets across deluxe, premium, and luxury tiers with zero hidden charges. Backwater Horizons Tours guarantees punctual boarding, onboard safety equipment, and authentic Kuttanad cuisine.',
 3200.00, 'per tour', '7:30 AM - 8:00 PM', '+91 477 224 9102', 'book@backwaterhorizons.in', 'https://backwaterhorizons.in',
 9.4995000, 76.3408000, 'assets/images/hero-banner.jpg', 4.80, 0, 0, 1,
 JSON_ARRAY('Day Cruises', 'Overnight Houseboats', 'Sunset Shikhara Rides', 'Village Canoeing')),

(9, 'Arjun Nair — Certified Trail Guide', 'arjun-nair-certified-trail-guide', 'Local Tour Guides', 'Eco & Trekking Guide', 'Munnar Town Center, Munnar', 'Munnar',
 'DTPC-certified naturalist leading sunrise tea treks, Eravikulam wildlife walks, and secret viewpoint tours.',
 'Born and raised in the Kannan Devan hills, Arjun brings ten years of botanical knowledge, birding expertise, and local folklore to every walk. Tours are paced comfortably for beginners and photographers, with bilingual commentary in English, Hindi, and Malayalam.',
 1600.00, 'per session', '5:30 AM - 6:30 PM', '+91 98460 11223', 'arjun.guide@munnartrails.in', 'https://munnartrails.in',
 10.0882000, 77.0611000, 'assets/images/place-munnar.jpg', 4.90, 1, 1, 1,
 JSON_ARRAY('Sunrise Ridge Treks', 'Birding & Wildlife', 'Photography Pacing', 'English / Hindi / Malayalam')),

(10, 'Maya Joseph — Heritage Walk Guide', 'maya-joseph-heritage-walk-guide', 'Local Tour Guides', 'Cultural & Food Guide', 'Vasco da Gama Square, Fort Kochi', 'Kochi',
 'Passionate historian curating storytelling walks through Fort Kochi churches, spice lanes, and street food gems.',
 'Discover the stories behind Fort Kochi’s maritime trade, Portuguese forts, synagogue tiles, and bustling fish markets. Maya’s small-group walking tours combine crisp history with two tasting stops at iconic family-run bakeries and tea stalls.',
 1200.00, 'per session', '7:30 AM - 7:00 PM', '+91 98952 33445', 'maya.walks@kochistories.in', 'https://kochistories.in',
 9.9652000, 76.2435000, 'assets/images/place-munnar.jpg', 4.80, 0, 0, 1,
 JSON_ARRAY('Colonial History Walks', 'Local Food Tastings', 'Art Gallery Insights', 'Small Private Groups')),

(11, 'GreenWay Tourist Cabs & SUVs', 'greenway-tourist-cabs', 'Transportation Services', 'Airport Transfers & Rentals', 'Airport Road, Aluva / Kochi', 'Kochi',
 'Clean AC sedans, Innova Crysta SUVs, and Tempo Travellers with courteous English-speaking chauffeurs.',
 'Travel safely across Kochi, Munnar, Athirappilly, and Alleppey with transparent per-day or point-to-point fares. Every GreenWay vehicle is GPS-tracked, sanitized daily, and driven by experienced hill-route professionals.',
 2400.00, 'per day', '24/7 Service', '+91 98471 77880', 'rides@greenwaycabs.in', 'https://greenwaycabs.in',
 10.0251000, 76.3125000, 'assets/images/place-beach.jpg', 4.80, 1, 1, 1,
 JSON_ARRAY('Airport Pickup & Drop', 'Hill Station SUVs', 'Multi-day Chauffeur', 'GPS Tracked Fleet', 'Transparent Pricing')),

(12, 'HighRange Bike & Tempo Rentals', 'highrange-bike-tempo-rentals', 'Transportation Services', 'Self-Drive & Transfers', 'Old Munnar Bazaar, Munnar', 'Munnar',
 'Well-maintained scooters, Royal Enfield cruisers, and sightseeing minibuses for flexible local travel.',
 'Explore tea gardens and hidden lakes at your own pace with helmets, roadside assistance, and curated offline route maps included. Also offers Athirappilly waterfall day-transfer vans.',
 900.00, 'per day', '7:00 AM - 8:30 PM', '+91 94472 55667', 'rent@highrangerides.in', 'https://highrangerides.in',
 10.0846000, 77.0659000, 'assets/images/place-beach.jpg', 4.60, 0, 0, 0,
 JSON_ARRAY('Touring Bikes & Scooters', 'Sightseeing Vans', 'Helmets Included', 'Roadside Assistance')),

(13, 'Coastal Looms & Handicrafts', 'coastal-looms-handicrafts', 'Handicraft & Souvenir Shops', 'Artisan Cooperative', 'Jew Town Road, Mattancherry, Kochi', 'Kochi',
 'Curated fair-trade emporium showcasing rosewood carvings, Kasavu handlooms, brass oil lamps, and organic spices.',
 'Directly supporting over 60 local artisan families, Coastal Looms & Handicrafts is the ideal stop for authentic souvenirs. Browse hand-carved Kathakali masks, handwoven Kasavu sarees, coconut-shell homeware, and vacuum-packed high-range spices ready for travel.',
 750.00, 'avg. gift box', '10:00 AM - 8:30 PM', '+91 484 222 8910', 'shop@coastallooms.in', 'https://coastallooms.in',
 9.9581000, 76.2598000, 'assets/images/place-kochi.jpg', 4.90, 1, 1, 1,
 JSON_ARRAY('Fair-trade Artisans', 'Kasavu Handloom', 'Rosewood Crafts', 'Travel-packed Spices', 'Worldwide Shipping')),

(14, 'Munnar Spice & Tea Collective', 'munnar-spice-tea-collective', 'Handicraft & Souvenir Shops', 'Tea & Spice Boutique', 'Market Road, Munnar', 'Munnar',
 'Single-estate white teas, green cardamom, cinnamon bark, natural eucalyptus oil, and bamboo crafts.',
 'Sample fresh-brewed orthodox and masala teas before picking your gift tins. Everything on our shelves is traceable to small hillside cooperatives with zero artificial colors or preservatives.',
 500.00, 'avg. gift box', '9:00 AM - 8:00 PM', '+91 4865 230 912', 'hello@munnarcollective.in', 'https://munnarcollective.in',
 10.0871000, 77.0604000, 'assets/images/place-kochi.jpg', 4.70, 0, 0, 1,
 JSON_ARRAY('Free Tea Tasting', 'Organic Cardamom', 'Essential Oils', 'Bamboo Souvenirs')),

(15, 'Athirappilly Jungle Canopy Stay', 'athirappilly-jungle-canopy-stay', 'Hotels & Resorts', 'Rainforest Eco-Lodge', 'Chalakudy River View, Athirappilly', 'Athirappilly',
 'Riverfront eco-cabins within walking distance of Athirappilly Falls with soothing forest acoustics.',
 'Unplug beneath giant rainforest trees in spacious glass-fronted river villas. Wake to waterfall mist, enjoy guided birding walks at sunrise, and savor freshly cooked Kerala homestyle meals on the river deck.',
 4900.00, 'per night', 'Check-in 1:30 PM · 24/7 Host', '+91 480 276 9444', 'stay@junglecanopy.in', 'https://junglecanopy.in',
 10.2832000, 76.5641000, 'assets/images/place-alleppey.jpg', 4.80, 0, 1, 1,
 JSON_ARRAY('River View Decks', 'Near Waterfall Entry', 'Homestyle Dining', 'Guided Forest Walks')),

(16, 'Sholayar Rapids Shuttle & Guides', 'sholayar-rapids-shuttle', 'Transportation Services', 'Day-Trip Shuttles', 'Vazhachal Approach Road, Athirappilly', 'Athirappilly',
 'Convenient AC return transfers connecting Kochi city/airport with Athirappilly & Vazhachal waterfalls.',
 'Skip the stress of mountain driving with punctual daily shuttle departures, photo stops at Charpa Falls, and optional rainforest guide pairing.',
 1100.00, 'per seat', '6:30 AM - 7:30 PM', '+91 94460 88221', 'shuttle@sholayarrapids.in', 'https://sholayarrapids.in',
 10.2898000, 76.5784000, 'assets/images/place-beach.jpg', 4.50, 0, 0, 0,
 JSON_ARRAY('AC Return Transfers', 'Charpa Falls Stop', 'Guide Add-on Option', 'Luggage Friendly'));

-- 4. Sample Bookings
INSERT INTO `bookings` (`booking_ref`, `user_id`, `business_id`, `place_id`, `item_type`, `item_name`, `booking_date`, `booking_time`, `visitors`, `nights_or_units`, `unit_price`, `subtotal`, `tax_amount`, `total_price`, `guest_name`, `guest_email`, `guest_phone`, `special_requests`, `status`) VALUES
('STBP-2026-1001', 2, 1, NULL, 'business', 'Verdant Mist Eco Resort', '2027-01-12', '14:00', 2, 2, 5400.00, 10800.00, 1296.00, 12096.00, 'Aarav Nair', 'aarav@example.com', '+91 98451 23456', 'Valley-facing room on upper floor if available.', 'Confirmed'),
('STBP-2026-1002', 2, 9, NULL, 'business', 'Arjun Nair — Certified Trail Guide', '2027-01-13', '06:00', 2, 1, 1600.00, 1600.00, 192.00, 1792.00, 'Aarav Nair', 'aarav@example.com', '+91 98451 23456', 'Sunrise photography pace walk.', 'Confirmed'),
('STBP-2026-1003', 3, 2, NULL, 'business', 'Blue Lagoon Water Villas', '2027-01-20', '13:00', 2, 1, 6200.00, 6200.00, 744.00, 6944.00, 'Meera Menon', 'meera@example.com', '+91 97440 56789', 'Vegetarian Kerala breakfast preferred.', 'Confirmed'),
('STBP-2026-1004', 4, 11, NULL, 'business', 'GreenWay Tourist Cabs & SUVs', '2026-12-10', '09:00', 4, 3, 2400.00, 7200.00, 864.00, 8064.00, 'Rohan Verma', 'rohan@example.com', '+91 98201 44556', 'Innova Crysta with child seat.', 'Completed'),
('STBP-2026-1005', 3, 4, NULL, 'business', 'Malabar Garden Kitchen', '2026-12-18', '19:30', 3, 3, 850.00, 2550.00, 306.00, 2856.00, 'Meera Menon', 'meera@example.com', '+91 97440 56789', 'Garden table under lantern lights.', 'Pending'),
('STBP-2026-1006', 4, 1, NULL, 'business', 'Verdant Mist Eco Resort', '2026-11-22', '14:00', 2, 1, 5400.00, 5400.00, 648.00, 6048.00, 'Rohan Verma', 'rohan@example.com', '+91 98201 44556', 'Early check-in request.', 'Cancelled');

-- 5. Sample Reviews
INSERT INTO `reviews` (`user_id`, `target_type`, `target_id`, `target_name`, `rating`, `title`, `comment`, `status`) VALUES
(2, 'place', 1, 'Munnar Emerald Tea Hills', 5, 'Unreal sunrise over the tea gardens', 'Arrived at 6:15 AM and the golden mist floating across the emerald slopes was breathtaking. Very clean trails and polite local staff.', 'published'),
(3, 'place', 1, 'Munnar Emerald Tea Hills', 5, 'So peaceful and refreshing', 'Loved the tea factory walkthrough and tasting fresh orthodox tea overlooking the valley. Easily a 10/10 morning!', 'published'),
(2, 'place', 2, 'Alleppey Backwater Lagoons', 5, 'Pure serenity on the water', 'Watching palm reflections drift by during our sunset boat ride was the highlight of our entire trip.', 'published'),
(3, 'place', 3, 'Fort Kochi Heritage Promenade', 5, 'Rich history & charming cafes', 'The Chinese fishing nets at golden hour are magical. Combine it with a quick walk through Jew Town.', 'published'),
(4, 'place', 4, 'Athirappilly Rainforest Falls', 5, 'Powerful and well maintained', 'Walking down to the lower viewing deck with waterfall mist on your face is unforgettable. Great for families.', 'published'),
(2, 'place', 5, 'Mattupetty Mountain Lake', 4, 'Calm boating experience', 'Clean surroundings and affordable pedal boats. Gets a little busy around noon so visit before 10 AM.', 'published'),
(2, 'business', 1, 'Verdant Mist Eco Resort', 5, 'Best eco-resort stay in Munnar', 'Infinity pool view right into the clouds, super friendly hosts, and delicious local breakfast spread.', 'published'),
(4, 'business', 1, 'Verdant Mist Eco Resort', 5, 'Family loved every minute', 'Spacious rooms, spotless cleanliness, and the complimentary estate walk was super informative.', 'published'),
(3, 'business', 2, 'Blue Lagoon Water Villas', 5, 'Woke up right beside the lagoon', 'Private deck, complimentary kayaking, and candlelit Karimeen dinner made our stay unforgettable.', 'published'),
(3, 'business', 4, 'Malabar Garden Kitchen', 5, 'Authentic coastal flavors', 'Hands down the freshest prawn moilee and banana-leaf Sadya we tried in Kochi. Lovely garden ambience!', 'published'),
(2, 'business', 5, 'CloudNine Terrace Cafe', 5, 'Great pour-over with valley views', 'Cozy glass deck and warm staff. Their cardamom chai after a chilly hike was heaven.', 'published'),
(4, 'business', 7, 'Emerald Routes Travel Co.', 5, 'Zero-stress trip planning', 'They stitched together Kochi, Munnar, and Alleppey seamlessly with verified stays and punctual drivers.', 'published'),
(2, 'business', 9, 'Arjun Nair — Certified Trail Guide', 5, 'Knowledgeable & patient naturalist', 'Arjun knew every bird call and hidden photo angle along the ridge. Highly recommend booking him!', 'published'),
(4, 'business', 11, 'GreenWay Tourist Cabs & SUVs', 5, 'Safe mountain driving', 'Spotless Innova Crysta, on-time airport pickup, and our driver doubled as a wonderful local advisor.', 'published'),
(3, 'business', 13, 'Coastal Looms & Handicrafts', 5, 'Authentic fair-trade souvenirs', 'Picked up handwoven Kasavu stoles and gift-packed cardamom straight from local cooperatives.', 'published');

-- 6. Sample Contact Messages
INSERT INTO `contact_messages` (`name`, `email`, `phone`, `subject`, `message`, `status`) VALUES
('Divya Krishnan', 'divya.k@example.com', '+91 98450 99881', 'Listing my homestay in Wayanad', 'Hello! We operate a 6-room eco homestay and would love to be listed in the Local Business Directory.', 'new'),
('Kabir Sharma', 'kabir.s@example.com', '+91 99100 12345', 'Group booking discount for 12 guests', 'Planning a college reunion trip to Munnar and Alleppey next month. Can your travel agency desk assist?', 'read');
