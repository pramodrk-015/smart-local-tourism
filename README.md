# Smart Local Tourism Business Portal

A modern, responsive, full-stack **Smart Local Tourism Business Portal** connecting tourists with verified destinations, hotels & resorts, restaurants & cafes, travel agencies, local tour guides, transportation services, and handicraft & souvenir shops across **Kochi, Munnar, Alleppey, and Athirappilly (Kerala, India)**.

Designed with a fresh **green, blue, and white** tourism theme, rounded cards, smooth animations, high-resolution local photography, interactive **Google Maps** integration, **Chart.js** analytics, and a dual-mode backend architecture.

---

## Features Implemented

1. **Home Page (`index.html`)** — Full-width tourism hero banner, navigation bar with logo, floating smart search bar (destinations / all 6 business categories / region), featured tourist places, top-rated local businesses, live KPI strip, traveler reviews, interactive regional Google Map, and CTAs (`Explore Now`, `Book Now`).
2. **User Registration, Login & Profile (`register.html`, `login.html`, `profile.html`)** — Registration with name, email, phone, city & password validation; Tourist & Admin login tabs; password visibility toggle; secure logout; profile editor; complete Booking History with cancellation; and personal review management.
3. **Tourist Places (`places.html`, `place-detail.html`)** — 10 realistic destinations with images, full descriptions, timings, entry fees, contact details, best season, highlights, interactive Google Maps embed + directions link, search, and multi-filter (category, region, entry fee, rating, sort).
4. **Local Business Directory (`businesses.html`, `business-detail.html`)** — 16 local businesses across **all 6 required categories**:
   - Hotels & Resorts
   - Restaurants & Cafes
   - Travel Agencies
   - Local Tour Guides
   - Transportation Services
   - Handicraft & Souvenir Shops
   Each includes images, descriptions, pricing, opening hours, contact details, amenities/services, ratings, reviews, and embedded map.
5. **Online Booking System (`booking.html`)** — Book any business/service or destination visit pass with date, time slot, visitor count, nights/days/units, live subtotal + 12% tax + total calculation, guest validation, instant booking confirmation receipt modal, booking history, and cancellation option.
6. **Smart Search & Recommendations** — Instant keyword search, filters by price/fee, location/region, category & rating, plus automatic **nearby businesses & nearby tourist attractions** ranked by real **Haversine distance (km)** from GPS coordinates.
7. **Reviews & Ratings** — Interactive 1–5 star rating picker, review headline & comment submission, dynamic recalculation of average ratings & review counts, and deletion for owners/admins.
8. **Admin Dashboard (`admin.html`)** — Role-protected admin panel with KPI cards & **Chart.js** charts, CRUD for Tourist Places, CRUD for Local Businesses, Booking status management (`Confirmed`, `Pending`, `Completed`, `Cancelled`), User management (block/activate/delete), Review moderation, and Contact Message inbox.
9. **Contact Us (`contact.html`)** — Validated contact form, email/phone/office cards, embedded Google Map of Marine Drive Kochi, and interactive FAQ accordion.

---

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+), Bootstrap 5.3, Bootstrap Icons, Chart.js 4.4
- **Backend:** PHP 8+ (PDO with prepared statements, `password_hash` / `password_verify` bcrypt, HTTP-only session auth)
- **Database:** MySQL 8.0+ / MariaDB 10.4+ (`database/schema.sql`, `database/seed.sql`)
- **Maps:** Embedded Google Maps (works out of the box with zero API key!) + optional `config/google_maps.example.js` template for Google Maps JavaScript API

---

## Default Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@smarttourism.in` | `password` |
| **Tourist** | `aarav@example.com` | `password` |
| **Tourist** | `meera@example.com` | `password` |
| **Tourist** | `rohan@example.com` | `password` |

*(Change default passwords before deploying to a public server.)*

---

## How to Run

### Option A — Full PHP + MySQL Stack (Recommended for Production / Demo Submission)
1. Install **XAMPP**, **WAMP**, or **Laragon** (includes Apache, PHP 8+, and MySQL).
2. Copy this project folder into your web root (e.g. `C:\xampp\htdocs\smart-tourism-portal\`).
3. Open **phpMyAdmin** (`http://localhost/phpmyadmin`) and import:
   - `database/schema.sql`
   - `database/seed.sql`
4. Verify database credentials in `api/config.php` (defaults to host `127.0.0.1`, DB `smart_tourism_portal`, user `root`, empty password).
5. Open `http://localhost/smart-tourism-portal/` in your browser. The footer badge automatically displays **Connected: PHP + MySQL**.

### Option B — Instant Browser Preview (Local Demo Mode)
Open `index.html` directly in Chrome/Edge/Firefox — no server installation required. When PHP/MySQL is not detected, the dual-mode adapter (`assets/js/api.js`) seamlessly runs against browser `localStorage` pre-seeded with the exact same destinations, businesses, users, bookings, reviews, and messages so every single feature works immediately. The footer transparently displays **Local Demo Mode (Browser Storage)**.

---

## Project Structure

```text
├── index.html                  # Home landing page
├── places.html                 # Tourist places directory + filters + map
├── place-detail.html           # Destination details, map, nearby businesses & reviews
├── businesses.html             # Local business directory (6 categories)
├── business-detail.html        # Business profile, map, nearby places & reviews
├── booking.html                # Online booking system + receipt modal
├── login.html                  # Tourist & Admin login
├── register.html               # New user registration
├── profile.html                # Profile editor, booking history & my reviews
├── admin.html                  # Admin dashboard, CRUD & Chart.js analytics
├── contact.html                # Contact form, office map & FAQs
├── api/                        # PHP 8+ PDO REST API endpoints
│   ├── config.php              # Database & session config
│   ├── helpers.php             # Auth guards, JSON & Haversine helpers
│   ├── auth.php                # register, login, logout, me, profile
│   ├── places.php              # Places CRUD + filters + nearby
│   ├── businesses.php          # Businesses CRUD + filters + nearby
│   ├── bookings.php            # Booking creation, history & status updates
│   ├── reviews.php             # Reviews CRUD + rating recalculation
│   ├── contact.php             # Contact form submission & inbox
│   └── admin.php               # Stats, analytics & user management
├── database/
│   ├── schema.sql              # Normalized MySQL DDL
│   └── seed.sql                # Realistic tourism sample dataset
├── config/
│   └── google_maps.example.js  # Optional Google Maps JS API config
└── assets/
    ├── css/style.css           # Green/Blue/White modern theme
    ├── js/                     # Modular frontend JavaScript
    └── images/                 # Local high-resolution tourism photos
```
