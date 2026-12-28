// ============================================================
// Smart Local Tourism Business Portal - Shared UI Utilities
// Navbar, Footer, Auth State, Toasts, Star Ratings, Maps & Cards
// ============================================================

(function () {
  const UI = {
    esc(value) {
      return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    formatINR(amount) {
      const num = Number(amount || 0);
      if (num === 0) return "Free";
      return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
    },

    formatINRStrict(amount) {
      const num = Number(amount || 0);
      return "₹" + num.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    },

    renderStars(rating) {
      const val = Number(rating || 0);
      let html = "";
      for (let i = 1; i <= 5; i++) {
        if (val >= i - 0.25) html += '<i class="bi bi-star-fill star-gold"></i>';
        else if (val >= i - 0.75) html += '<i class="bi bi-star-half star-gold"></i>';
        else html += '<i class="bi bi-star star-muted"></i>';
      }
      return html;
    },

    toast(message, type = "success") {
      let wrap = document.getElementById("stbpToastContainer");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "stbpToastContainer";
        wrap.className = "toast-container-custom";
        document.body.appendChild(wrap);
      }
      const el = document.createElement("div");
      el.className = `portal-toast ${type}`;
      const icon =
        type === "success" ? "bi-check-circle-fill" :
        type === "error" ? "bi-exclamation-triangle-fill" :
        "bi-info-circle-fill";
      el.innerHTML = `<i class="bi ${icon} fs-5"></i><span>${UI.esc(message)}</span>`;
      wrap.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transform = "translateX(30px)";
        el.style.transition = "all 0.25s ease";
        setTimeout(() => el.remove(), 260);
      }, 3600);
    },

    mapsEmbedUrl(lat, lng, label) {
      const q = encodeURIComponent(`${lat},${lng}`);
      return `https://maps.google.com/maps?q=${q}&z=13&output=embed`;
    },

    mapsLinkUrl(lat, lng, label) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
    },

    categoryIcon(cat) {
      const map = {
        "Hotels & Resorts": "bi-building-check",
        "Restaurants & Cafes": "bi-cup-hot",
        "Travel Agencies": "bi-compass",
        "Local Tour Guides": "bi-person-badge",
        "Transportation Services": "bi-car-front",
        "Handicraft & Souvenir Shops": "bi-bag-heart",
        "Hill Station": "bi-tree",
        "Backwaters": "bi-water",
        "Heritage": "bi-bank",
        "Waterfall": "bi-droplet",
        "Beach": "bi-sun",
        "Lake": "bi-tsunami",
        "Wildlife & Nature": "bi-binoculars",
      };
      return map[cat] || "bi-geo-alt";
    },

    placeCard(p) {
      const distBadge = p.distance_km !== undefined
        ? `<span class="card-badge-bl"><i class="bi bi-signpost-2 me-1"></i>${p.distance_km} km away</span>`
        : "";
      return `
        <div class="col-md-6 col-lg-4">
          <article class="tourism-card">
            <a href="place-detail.html?id=${p.id}" class="card-img-wrap d-block">
              <img src="${UI.esc(p.image_url)}" alt="${UI.esc(p.name)}" loading="lazy"
                   onerror="this.src='assets/images/hero-banner.jpg'">
              <span class="card-badge-tl"><i class="bi ${UI.categoryIcon(p.category)} me-1 text-success"></i>${UI.esc(p.category)}</span>
              <span class="card-badge-tr"><i class="bi bi-star-fill star-gold"></i>${Number(p.rating).toFixed(1)}</span>
              ${distBadge}
            </a>
            <div class="card-body-custom">
              <div class="d-flex align-items-center text-muted small mb-1">
                <i class="bi bi-geo-alt-fill text-primary me-1"></i>
                <span class="text-truncate">${UI.esc(p.location)}</span>
              </div>
              <h5 class="mb-2">
                <a href="place-detail.html?id=${p.id}" class="text-dark">${UI.esc(p.name)}</a>
              </h5>
              <p class="text-muted small mb-3 flex-grow-1">${UI.esc(p.short_description)}</p>
              <div class="d-flex justify-content-between align-items-center pt-2 border-top mb-3 small text-muted">
                <span><i class="bi bi-clock me-1 text-success"></i>${UI.esc(p.timings.split("(")[0].trim())}</span>
                <span class="price-tag fs-6">${p.entry_fee > 0 ? UI.formatINR(p.entry_fee) : "Free Entry"}</span>
              </div>
              <div class="d-flex gap-2">
                <a href="place-detail.html?id=${p.id}" class="btn btn-outline-brand btn-sm flex-fill">Explore Now</a>
                <a href="booking.html?type=place&id=${p.id}" class="btn btn-brand btn-sm flex-fill">Book Pass</a>
              </div>
            </div>
          </article>
        </div>`;
    },

    businessCard(b) {
      const distBadge = b.distance_km !== undefined
        ? `<span class="card-badge-bl"><i class="bi bi-signpost-2 me-1"></i>${b.distance_km} km away</span>`
        : "";
      return `
        <div class="col-md-6 col-lg-4">
          <article class="tourism-card">
            <a href="business-detail.html?id=${b.id}" class="card-img-wrap d-block">
              <img src="${UI.esc(b.image_url)}" alt="${UI.esc(b.name)}" loading="lazy"
                   onerror="this.src='assets/images/place-alleppey.jpg'">
              <span class="card-badge-tl"><i class="bi ${UI.categoryIcon(b.category)} me-1 text-primary"></i>${UI.esc(b.subcategory || b.category)}</span>
              <span class="card-badge-tr"><i class="bi bi-star-fill star-gold"></i>${Number(b.rating).toFixed(1)}</span>
              ${distBadge}
            </a>
            <div class="card-body-custom">
              <div class="small fw-semibold text-success mb-1">${UI.esc(b.category)}</div>
              <h5 class="mb-1">
                <a href="business-detail.html?id=${b.id}" class="text-dark">${UI.esc(b.name)}</a>
              </h5>
              <div class="text-muted small mb-2 text-truncate">
                <i class="bi bi-geo-alt-fill text-primary me-1"></i>${UI.esc(b.location)}
              </div>
              <p class="text-muted small mb-3 flex-grow-1">${UI.esc(b.short_description)}</p>
              <div class="d-flex justify-content-between align-items-center pt-2 border-top mb-3">
                <div>
                  <span class="price-tag">${UI.formatINR(b.price)}</span>
                  <span class="price-unit">/ ${UI.esc(b.price_unit.replace(/^per\s+/i, ""))}</span>
                </div>
                <div class="small text-muted">${UI.renderStars(b.rating)} <span class="ms-1">(${b.review_count || 0})</span></div>
              </div>
              <div class="d-flex gap-2">
                <a href="business-detail.html?id=${b.id}" class="btn btn-outline-brand btn-sm flex-fill">View Details</a>
                <a href="booking.html?type=business&id=${b.id}" class="btn btn-brand btn-sm flex-fill">Book Now</a>
              </div>
            </div>
          </article>
        </div>`;
    },

    async renderLayout(activePage) {
      const user = await window.STBP_API.me();
      const mode = window.STBP_API.getMode();
      window.STBP_USER = user;

      const navEl = document.getElementById("portalNavbar");
      if (navEl) {
        const navLink = (href, key, label, icon) =>
          `<li class="nav-item">
             <a class="nav-link ${activePage === key ? "active" : ""}" href="${href}">
               <i class="bi ${icon} me-1 d-lg-none"></i>${label}
             </a>
           </li>`;

        const authHtml = user
          ? `<div class="dropdown">
               <button class="btn btn-light border rounded-pill dropdown-toggle d-flex align-items-center gap-2 py-1 ps-1 pe-3"
                       type="button" data-bs-toggle="dropdown">
                 <span class="avatar-pill">${UI.esc(user.avatar_initials || "U")}</span>
                 <span class="fw-semibold small text-dark">${UI.esc(user.name.split(" ")[0])}</span>
               </button>
               <ul class="dropdown-menu dropdown-menu-end shadow border-0 rounded-4 mt-2 p-2">
                 <li class="px-3 py-2 border-bottom mb-1">
                   <div class="fw-bold small">${UI.esc(user.name)}</div>
                   <div class="text-muted" style="font-size:0.76rem">${UI.esc(user.email)}</div>
                 </li>
                 <li><a class="dropdown-item rounded-3" href="profile.html"><i class="bi bi-person-circle me-2 text-primary"></i>My Profile & Bookings</a></li>
                 ${user.role === "admin" ? '<li><a class="dropdown-item rounded-3" href="admin.html"><i class="bi bi-speedometer2 me-2 text-success"></i>Admin Dashboard</a></li>' : ""}
                 <li><hr class="dropdown-divider"></li>
                 <li><button class="dropdown-item rounded-3 text-danger" id="globalLogoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Sign Out</button></li>
               </ul>
             </div>`
          : `<div class="d-flex gap-2 align-items-center">
               <a href="login.html" class="btn btn-outline-brand btn-sm px-3">Login</a>
               <a href="register.html" class="btn btn-brand btn-sm px-3">Register</a>
             </div>`;

        navEl.innerHTML = `
          <nav class="navbar navbar-expand-lg portal-navbar sticky-top">
            <div class="container">
              <a class="navbar-brand d-flex align-items-center gap-2" href="index.html">
                <span class="brand-mark"><i class="bi bi-compass"></i></span>
                <span class="d-flex flex-column">
                  <span class="brand-text-top">Smart Tourism</span>
                  <span class="brand-text-sub">LOCAL BUSINESS PORTAL</span>
                </span>
              </a>
              <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavCollapse">
                <span class="navbar-toggler-icon"></span>
              </button>
              <div class="collapse navbar-collapse" id="mainNavCollapse">
                <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
                  ${navLink("index.html", "home", "Home", "bi-house")}
                  ${navLink("places.html", "places", "Tourist Places", "bi-geo-alt")}
                  ${navLink("businesses.html", "businesses", "Businesses", "bi-shop")}
                  ${navLink("booking.html", "booking", "Book Now", "bi-calendar-check")}
                  ${navLink("contact.html", "contact", "Contact", "bi-envelope")}
                  ${user && user.role === "admin" ? navLink("admin.html", "admin", "Admin", "bi-shield-check") : ""}
                </ul>
                <div class="mt-2 mt-lg-0">${authHtml}</div>
              </div>
            </div>
          </nav>`;

        const logoutBtn = document.getElementById("globalLogoutBtn");
        if (logoutBtn) {
          logoutBtn.addEventListener("click", async () => {
            await window.STBP_API.logout();
            UI.toast("Signed out successfully.", "info");
            setTimeout(() => (window.location.href = "index.html"), 450);
          });
        }
      }

      const footerEl = document.getElementById("portalFooter");
      if (footerEl) {
        const modePill =
          mode === "mysql"
            ? `<span class="badge rounded-pill bg-success bg-opacity-75"><i class="bi bi-database-check me-1"></i>Connected: PHP + MySQL</span>`
            : `<span class="badge rounded-pill bg-info bg-opacity-75 text-dark"><i class="bi bi-laptop me-1"></i>Local Demo Mode (Browser Storage)</span>`;

        footerEl.innerHTML = `
          <footer class="portal-footer">
            <div class="container">
              <div class="row g-4">
                <div class="col-lg-4">
                  <div class="d-flex align-items-center gap-2 mb-3">
                    <span class="brand-mark"><i class="bi bi-compass"></i></span>
                    <div>
                      <div class="fw-bold fs-5 text-white">Smart Local Tourism</div>
                      <div class="small text-info">Business Portal</div>
                    </div>
                  </div>
                  <p class="small opacity-75 mb-3">
                    Connecting travelers with curated attractions, eco-resorts, restaurants, guides, transport partners, and local artisan shops across Kochi, Munnar, Alleppey, and Athirappilly.
                  </p>
                  <div class="mb-3">${modePill}</div>
                  <div class="d-flex gap-3 fs-5">
                    <a href="contact.html" aria-label="Email"><i class="bi bi-envelope-fill"></i></a>
                    <a href="places.html" aria-label="Destinations"><i class="bi bi-globe-americas"></i></a>
                    <a href="businesses.html" aria-label="Businesses"><i class="bi bi-shop"></i></a>
                    <a href="admin.html" aria-label="Admin Portal"><i class="bi bi-shield-lock"></i></a>
                  </div>
                </div>
                <div class="col-6 col-lg-2">
                  <h6>Explore</h6>
                  <ul class="list-unstyled small">
                    <li><a href="index.html">Home</a></li>
                    <li><a href="places.html">Tourist Places</a></li>
                    <li><a href="businesses.html">Local Businesses</a></li>
                    <li><a href="booking.html">Online Booking</a></li>
                    <li><a href="contact.html">Contact & FAQs</a></li>
                  </ul>
                </div>
                <div class="col-6 col-lg-3">
                  <h6>Business Categories</h6>
                  <ul class="list-unstyled small">
                    <li><a href="businesses.html?category=Hotels%20%26%20Resorts">Hotels & Resorts</a></li>
                    <li><a href="businesses.html?category=Restaurants%20%26%20Cafes">Restaurants & Cafes</a></li>
                    <li><a href="businesses.html?category=Travel%20Agencies">Travel Agencies</a></li>
                    <li><a href="businesses.html?category=Local%20Tour%20Guides">Local Tour Guides</a></li>
                    <li><a href="businesses.html?category=Transportation%20Services">Transportation Services</a></li>
                    <li><a href="businesses.html?category=Handicraft%20%26%20Souvenir%20Shops">Handicraft & Souvenir Shops</a></li>
                  </ul>
                </div>
                <div class="col-lg-3">
                  <h6>Support Desk</h6>
                  <ul class="list-unstyled small opacity-75">
                    <li class="mb-2"><i class="bi bi-geo-alt-fill text-info me-2"></i>Marine Drive Tourism Hub, Kochi, Kerala 682031</li>
                    <li class="mb-2"><i class="bi bi-telephone-fill text-info me-2"></i>+91 484 235 4400</li>
                    <li class="mb-2"><i class="bi bi-envelope-fill text-info me-2"></i>support@smarttourism.in</li>
                    <li><i class="bi bi-clock-fill text-info me-2"></i>Mon – Sun: 8:00 AM – 9:00 PM</li>
                  </ul>
                </div>
              </div>
              <hr class="footer-divider my-4">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center small opacity-75 gap-2">
                <span>© ${new Date().getFullYear()} Smart Local Tourism Business Portal. Built with HTML5, CSS3, Bootstrap 5, JavaScript, PHP & MySQL.</span>
                <span><a href="admin.html" class="mb-0">Admin Login</a> · <a href="profile.html" class="mb-0">My Bookings</a></span>
              </div>
            </div>
          </footer>`;
      }

      return user;
    },
  };

  window.STBP_UI = UI;
})();
