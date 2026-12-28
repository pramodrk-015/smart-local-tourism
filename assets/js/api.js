// ============================================================
// Smart Local Tourism Business Portal - Dual-Mode API Adapter
// Automatically uses the live PHP + MySQL backend when available.
// Gracefully falls back to Local Demo Mode (localStorage) when
// opened directly in a browser without a PHP/MySQL server.
// ============================================================

(function () {
  const STORAGE_KEYS = {
    db: "stbp_local_db_v1",
    session: "stbp_local_session_v1",
  };

  let backendMode = null; // 'mysql' | 'local'
  let initPromise = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeInitials(name) {
    return (name || "U")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s.charAt(0).toUpperCase())
      .join("") || "U";
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(a))) * 10) / 10;
  }

  function loadLocalDb() {
    const raw = localStorage.getItem(STORAGE_KEYS.db);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        // reset if corrupted
      }
    }
    const seed = clone(window.STBP_SEED);
    localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(seed));
    return seed;
  }

  function saveLocalDb(db) {
    localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(db));
  }

  function sanitizeUser(u) {
    if (!u) return null;
    const copy = clone(u);
    delete copy.password;
    delete copy.password_hash;
    return copy;
  }

  function getLocalCurrentUser(db) {
    const id = Number(localStorage.getItem(STORAGE_KEYS.session) || 0);
    if (!id) return null;
    const u = db.users.find((x) => Number(x.id) === id && x.status === "active");
    return u ? sanitizeUser(u) : null;
  }

  function nextId(arr) {
    return arr.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  }

  function recalcRating(db, targetType, targetId) {
    const revs = db.reviews.filter(
      (r) =>
        r.target_type === targetType &&
        Number(r.target_id) === Number(targetId) &&
        r.status === "published"
    );
    const avg = revs.length
      ? Math.round((revs.reduce((s, r) => s + Number(r.rating), 0) / revs.length) * 100) / 100
      : 0;
    const list = targetType === "place" ? db.places : db.businesses;
    const item = list.find((x) => Number(x.id) === Number(targetId));
    if (item) {
      item.rating = avg;
      item.review_count = revs.length;
    }
  }

  async function detectBackend() {
    if (backendMode) return backendMode;
    if (window.location.protocol === "file:") {
      backendMode = "local";
      return backendMode;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1400);
      const res = await fetch("api/auth.php?action=health", {
        signal: controller.signal,
        credentials: "same-origin",
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json && json.ok && json.mode === "mysql") {
          backendMode = "mysql";
          return backendMode;
        }
      }
    } catch (e) {
      // Fall back to local demo mode
    }
    backendMode = "local";
    return backendMode;
  }

  async function phpFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const data = await res.json();
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || "Request failed. Please try again.");
    }
    return data;
  }

  function qs(params) {
    const sp = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All") sp.set(k, v);
    });
    const s = sp.toString();
    return s ? `?${s}` : "";
  }

  function filterAndSortPlaces(list, filters = {}) {
    let out = clone(list);
    if (filters.q) {
      const q = filters.q.toLowerCase();
      out = out.filter((p) =>
        [p.name, p.category, p.location, p.area, p.short_description]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    if (filters.category && filters.category !== "All") {
      out = out.filter((p) => p.category === filters.category);
    }
    if (filters.area && filters.area !== "All") {
      out = out.filter((p) => p.area === filters.area);
    }
    if (filters.max_fee !== undefined && filters.max_fee !== "") {
      out = out.filter((p) => Number(p.entry_fee) <= Number(filters.max_fee));
    }
    if (filters.min_rating !== undefined && filters.min_rating !== "") {
      out = out.filter((p) => Number(p.rating) >= Number(filters.min_rating));
    }
    if (filters.featured) {
      out = out.filter((p) => p.is_featured);
    }
    const sort = filters.sort || "rating";
    out.sort((a, b) => {
      if (sort === "fee_asc") return Number(a.entry_fee) - Number(b.entry_fee);
      if (sort === "fee_desc") return Number(b.entry_fee) - Number(a.entry_fee);
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(b.rating) - Number(a.rating) || Number(b.review_count) - Number(a.review_count);
    });
    return out;
  }

  function filterAndSortBusinesses(list, filters = {}) {
    let out = clone(list);
    if (filters.q) {
      const q = filters.q.toLowerCase();
      out = out.filter((b) =>
        [b.name, b.category, b.subcategory, b.location, b.area, b.short_description]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    if (filters.category && filters.category !== "All") {
      out = out.filter((b) => b.category === filters.category);
    }
    if (filters.area && filters.area !== "All") {
      out = out.filter((b) => b.area === filters.area);
    }
    if (filters.max_price !== undefined && filters.max_price !== "") {
      out = out.filter((b) => Number(b.price) <= Number(filters.max_price));
    }
    if (filters.min_rating !== undefined && filters.min_rating !== "") {
      out = out.filter((b) => Number(b.rating) >= Number(filters.min_rating));
    }
    if (filters.featured) {
      out = out.filter((b) => b.is_featured);
    }
    const sort = filters.sort || "rating";
    out.sort((a, b) => {
      if (sort === "price_asc") return Number(a.price) - Number(b.price);
      if (sort === "price_desc") return Number(b.price) - Number(a.price);
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(b.rating) - Number(a.rating) || Number(b.review_count) - Number(a.review_count);
    });
    return out;
  }

  const API = {
    haversineKm,

    async init() {
      if (!initPromise) initPromise = detectBackend();
      return initPromise;
    },

    getMode() {
      return backendMode || "local";
    },

    // ---------- AUTH ----------
    async me() {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch("api/auth.php?action=me");
        return res.user;
      }
      const db = loadLocalDb();
      return getLocalCurrentUser(db);
    },

    async register(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/auth.php?action=register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      const email = (payload.email || "").trim().toLowerCase();
      if ((payload.name || "").trim().length < 2) {
        throw new Error("Please enter your full name (minimum 2 characters).");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
      }
      if ((payload.phone || "").replace(/\D/g, "").length < 8) {
        throw new Error("Please enter a valid phone number.");
      }
      if ((payload.password || "").length < 6) {
        throw new Error("Password must be at least 6 characters long.");
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error("An account with this email already exists.");
      }
      const user = {
        id: nextId(db.users),
        name: payload.name.trim(),
        email,
        phone: payload.phone.trim(),
        password: payload.password,
        role: "user",
        city: (payload.city || "").trim(),
        bio: "",
        avatar_initials: makeInitials(payload.name),
        status: "active",
        created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      db.users.push(user);
      saveLocalDb(db);
      localStorage.setItem(STORAGE_KEYS.session, String(user.id));
      return { ok: true, user: sanitizeUser(user), message: "Account created successfully! Welcome aboard." };
    },

    async login(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/auth.php?action=login", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      const email = (payload.email || "").trim().toLowerCase();
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (!user || user.password !== payload.password) {
        throw new Error("Invalid email or password.");
      }
      if (user.status !== "active") {
        throw new Error("This account has been suspended. Please contact support.");
      }
      if (payload.role === "admin" && user.role !== "admin") {
        throw new Error("This account does not have administrator privileges.");
      }
      localStorage.setItem(STORAGE_KEYS.session, String(user.id));
      return { ok: true, user: sanitizeUser(user), message: "Signed in successfully!" };
    },

    async logout() {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/auth.php?action=logout", { method: "POST" });
      }
      localStorage.removeItem(STORAGE_KEYS.session);
      return { ok: true, message: "You have been signed out." };
    },

    async updateProfile(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/auth.php?action=profile", {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      const current = getLocalCurrentUser(db);
      if (!current) throw new Error("Please sign in first.");
      const user = db.users.find((u) => Number(u.id) === Number(current.id));
      if (!payload.name || payload.name.trim().length < 2) {
        throw new Error("Name must be at least 2 characters.");
      }
      user.name = payload.name.trim();
      user.phone = (payload.phone || user.phone).trim();
      user.city = (payload.city || "").trim();
      user.bio = (payload.bio || "").trim();
      user.avatar_initials = makeInitials(user.name);
      if (payload.new_password) {
        if (payload.new_password.length < 6) {
          throw new Error("New password must be at least 6 characters.");
        }
        user.password = payload.new_password;
      }
      saveLocalDb(db);
      return { ok: true, user: sanitizeUser(user), message: "Profile updated successfully!" };
    },

    // ---------- PLACES ----------
    async getPlaces(filters = {}) {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch(`api/places.php${qs(filters)}`);
        return res.places;
      }
      const db = loadLocalDb();
      return filterAndSortPlaces(db.places, filters);
    },

    async getPlace(id) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch(`api/places.php?id=${encodeURIComponent(id)}`);
      }
      const db = loadLocalDb();
      const place = db.places.find((p) => Number(p.id) === Number(id));
      if (!place) throw new Error("Destination not found.");
      const nearby_businesses = db.businesses
        .map((b) => ({ ...clone(b), distance_km: haversineKm(place.latitude, place.longitude, b.latitude, b.longitude) }))
        .sort((a, b) => a.distance_km - b.distance_km)
        .slice(0, 4);
      const nearby_places = db.places
        .filter((p) => Number(p.id) !== Number(id))
        .map((p) => ({ ...clone(p), distance_km: haversineKm(place.latitude, place.longitude, p.latitude, p.longitude) }))
        .sort((a, b) => a.distance_km - b.distance_km)
        .slice(0, 3);
      return { ok: true, place: clone(place), nearby_businesses, nearby_places };
    },

    async savePlace(payload) {
      const mode = await this.init();
      const isEdit = Boolean(payload.id);
      if (mode === "mysql") {
        return phpFetch("api/places.php", {
          method: isEdit ? "PUT" : "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      if (!isEdit) {
        const item = {
          ...payload,
          id: nextId(db.places),
          entry_fee: Number(payload.entry_fee || 0),
          latitude: Number(payload.latitude || 9.9658),
          longitude: Number(payload.longitude || 76.2421),
          rating: 4.5,
          review_count: 0,
          highlights: Array.isArray(payload.highlights) ? payload.highlights : [],
        };
        db.places.unshift(item);
        saveLocalDb(db);
        return { ok: true, place: item, message: "Destination added successfully!" };
      }
      const idx = db.places.findIndex((p) => Number(p.id) === Number(payload.id));
      if (idx === -1) throw new Error("Destination not found.");
      db.places[idx] = {
        ...db.places[idx],
        ...payload,
        entry_fee: Number(payload.entry_fee || 0),
        latitude: Number(payload.latitude || db.places[idx].latitude),
        longitude: Number(payload.longitude || db.places[idx].longitude),
      };
      saveLocalDb(db);
      return { ok: true, place: db.places[idx], message: "Destination updated successfully!" };
    },

    async deletePlace(id) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch(`api/places.php?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      const db = loadLocalDb();
      db.places = db.places.filter((p) => Number(p.id) !== Number(id));
      db.reviews = db.reviews.filter((r) => !(r.target_type === "place" && Number(r.target_id) === Number(id)));
      saveLocalDb(db);
      return { ok: true, message: "Destination deleted successfully." };
    },

    // ---------- BUSINESSES ----------
    async getBusinesses(filters = {}) {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch(`api/businesses.php${qs(filters)}`);
        return res.businesses;
      }
      const db = loadLocalDb();
      return filterAndSortBusinesses(db.businesses, filters);
    },

    async getBusiness(id) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch(`api/businesses.php?id=${encodeURIComponent(id)}`);
      }
      const db = loadLocalDb();
      const business = db.businesses.find((b) => Number(b.id) === Number(id));
      if (!business) throw new Error("Business not found.");
      const nearby_places = db.places
        .map((p) => ({ ...clone(p), distance_km: haversineKm(business.latitude, business.longitude, p.latitude, p.longitude) }))
        .sort((a, b) => a.distance_km - b.distance_km)
        .slice(0, 3);
      const nearby_businesses = db.businesses
        .filter((b) => Number(b.id) !== Number(id))
        .map((b) => ({ ...clone(b), distance_km: haversineKm(business.latitude, business.longitude, b.latitude, b.longitude) }))
        .sort((a, b) => a.distance_km - b.distance_km)
        .slice(0, 3);
      return { ok: true, business: clone(business), nearby_places, nearby_businesses };
    },

    async saveBusiness(payload) {
      const mode = await this.init();
      const isEdit = Boolean(payload.id);
      if (mode === "mysql") {
        return phpFetch("api/businesses.php", {
          method: isEdit ? "PUT" : "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      if (!isEdit) {
        const item = {
          ...payload,
          id: nextId(db.businesses),
          price: Number(payload.price || 0),
          latitude: Number(payload.latitude || 9.9658),
          longitude: Number(payload.longitude || 76.2421),
          rating: 4.5,
          review_count: 0,
          services: Array.isArray(payload.services) ? payload.services : [],
        };
        db.businesses.unshift(item);
        saveLocalDb(db);
        return { ok: true, business: item, message: "Business added successfully!" };
      }
      const idx = db.businesses.findIndex((b) => Number(b.id) === Number(payload.id));
      if (idx === -1) throw new Error("Business not found.");
      db.businesses[idx] = {
        ...db.businesses[idx],
        ...payload,
        price: Number(payload.price || 0),
        latitude: Number(payload.latitude || db.businesses[idx].latitude),
        longitude: Number(payload.longitude || db.businesses[idx].longitude),
      };
      saveLocalDb(db);
      return { ok: true, business: db.businesses[idx], message: "Business updated successfully!" };
    },

    async deleteBusiness(id) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch(`api/businesses.php?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      const db = loadLocalDb();
      db.businesses = db.businesses.filter((b) => Number(b.id) !== Number(id));
      db.reviews = db.reviews.filter((r) => !(r.target_type === "business" && Number(r.target_id) === Number(id)));
      saveLocalDb(db);
      return { ok: true, message: "Business deleted successfully." };
    },

    // ---------- BOOKINGS ----------
    async getBookings(scope = "mine") {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch(`api/bookings.php${scope === "all" ? "?scope=all" : ""}`);
        return res.bookings;
      }
      const db = loadLocalDb();
      const user = getLocalCurrentUser(db);
      if (!user) throw new Error("Please sign in to view bookings.");
      if (scope === "all" && user.role === "admin") {
        return db.bookings
          .map((b) => {
            const owner = db.users.find((u) => Number(u.id) === Number(b.user_id));
            return { ...clone(b), user_name: owner?.name || b.guest_name, user_email: owner?.email || b.guest_email };
          })
          .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      }
      return db.bookings
        .filter((b) => Number(b.user_id) === Number(user.id))
        .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
    },

    async createBooking(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/bookings.php", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      const user = getLocalCurrentUser(db);
      if (!user) throw new Error("Please sign in to complete your booking.");

      const itemType = payload.item_type === "place" ? "place" : "business";
      const itemId = Number(payload.item_id || 0);
      const visitors = Math.max(1, Math.min(30, Number(payload.visitors || 1)));
      const units = Math.max(1, Math.min(30, Number(payload.nights_or_units || 1)));

      let itemName = "";
      let unitPrice = 0;
      let subtotal = 0;
      if (itemType === "place") {
        const p = db.places.find((x) => Number(x.id) === itemId);
        if (!p) throw new Error("Selected destination not found.");
        itemName = p.name;
        unitPrice = Number(p.entry_fee);
        subtotal = unitPrice * visitors;
      } else {
        const b = db.businesses.find((x) => Number(x.id) === itemId);
        if (!b) throw new Error("Selected business/service not found.");
        itemName = b.name;
        unitPrice = Number(b.price);
        const perPerson = /person|seat/i.test(b.price_unit || "");
        subtotal = perPerson ? unitPrice * visitors : unitPrice * units;
      }

      const tax = Math.round(subtotal * 0.12 * 100) / 100;
      const total = Math.round((subtotal + tax) * 100) / 100;
      const ref = `STBP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const booking = {
        id: nextId(db.bookings),
        booking_ref: ref,
        user_id: user.id,
        business_id: itemType === "business" ? itemId : null,
        place_id: itemType === "place" ? itemId : null,
        item_type: itemType,
        item_name: itemName,
        booking_date: payload.booking_date,
        booking_time: payload.booking_time || "10:00",
        visitors,
        nights_or_units: units,
        unit_price: unitPrice,
        subtotal,
        tax_amount: tax,
        total_price: total,
        guest_name: (payload.guest_name || user.name).trim(),
        guest_email: (payload.guest_email || user.email).trim(),
        guest_phone: (payload.guest_phone || user.phone).trim(),
        special_requests: (payload.special_requests || "").trim(),
        status: "Confirmed",
        created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      db.bookings.unshift(booking);
      saveLocalDb(db);
      return { ok: true, booking, message: `Booking confirmed! Ref: ${ref}` };
    },

    async updateBookingStatus(id, status) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/bookings.php", {
          method: "PUT",
          body: JSON.stringify({ id, status }),
        });
      }
      const db = loadLocalDb();
      const user = getLocalCurrentUser(db);
      if (!user) throw new Error("Please sign in first.");
      const b = db.bookings.find((x) => Number(x.id) === Number(id));
      if (!b) throw new Error("Booking not found.");
      if (user.role !== "admin" && (Number(b.user_id) !== Number(user.id) || status !== "Cancelled")) {
        throw new Error("You can only cancel your own bookings.");
      }
      b.status = status;
      saveLocalDb(db);
      return { ok: true, booking: b, message: `Booking status updated to ${status}.` };
    },

    // ---------- REVIEWS ----------
    async getReviews(params = {}) {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch(`api/reviews.php${qs(params)}`);
        return res.reviews;
      }
      const db = loadLocalDb();
      let list = clone(db.reviews);
      if (params.mine) {
        const u = getLocalCurrentUser(db);
        if (!u) return [];
        list = list.filter((r) => Number(r.user_id) === Number(u.id));
      } else if (params.target_type && params.target_id) {
        list = list.filter(
          (r) =>
            r.target_type === params.target_type &&
            Number(r.target_id) === Number(params.target_id) &&
            r.status === "published"
        );
      }
      list.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      return params.limit ? list.slice(0, Number(params.limit)) : list;
    },

    async addReview(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/reviews.php", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      const user = getLocalCurrentUser(db);
      if (!user) throw new Error("Please sign in to submit a review.");
      const targetType = payload.target_type === "place" ? "place" : "business";
      const targetList = targetType === "place" ? db.places : db.businesses;
      const target = targetList.find((x) => Number(x.id) === Number(payload.target_id));
      if (!target) throw new Error("Listing not found.");
      const rating = Number(payload.rating || 0);
      if (rating < 1 || rating > 5 || (payload.comment || "").trim().length < 5) {
        throw new Error("Please select a star rating and write at least 5 characters.");
      }
      const review = {
        id: nextId(db.reviews),
        user_id: user.id,
        author_name: user.name,
        author_city: user.city || "Traveler",
        avatar_initials: user.avatar_initials || makeInitials(user.name),
        target_type: targetType,
        target_id: target.id,
        target_name: target.name,
        rating,
        title: (payload.title || "").trim(),
        comment: payload.comment.trim(),
        status: "published",
        created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
      };
      db.reviews.unshift(review);
      recalcRating(db, targetType, target.id);
      saveLocalDb(db);
      return { ok: true, review, message: "Thank you for sharing your review!" };
    },

    async deleteReview(id) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch(`api/reviews.php?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      const db = loadLocalDb();
      const rev = db.reviews.find((r) => Number(r.id) === Number(id));
      if (!rev) throw new Error("Review not found.");
      db.reviews = db.reviews.filter((r) => Number(r.id) !== Number(id));
      recalcRating(db, rev.target_type, rev.target_id);
      saveLocalDb(db);
      return { ok: true, message: "Review deleted." };
    },

    // ---------- CONTACT ----------
    async sendContact(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/contact.php", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      const db = loadLocalDb();
      if ((payload.name || "").trim().length < 2) throw new Error("Please enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((payload.email || "").trim())) {
        throw new Error("Please enter a valid email address.");
      }
      if ((payload.subject || "").trim().length < 3) throw new Error("Please enter a subject.");
      if ((payload.message || "").trim().length < 10) {
        throw new Error("Please write a message of at least 10 characters.");
      }
      db.contact_messages.unshift({
        id: nextId(db.contact_messages),
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: (payload.phone || "").trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        status: "new",
        created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
      });
      saveLocalDb(db);
      return { ok: true, message: "Thank you for contacting us! Our tourism desk will reply within 24 hours." };
    },

    async getMessages() {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch("api/contact.php");
        return res.messages;
      }
      const db = loadLocalDb();
      return clone(db.contact_messages);
    },

    async updateMessageStatus(id, status) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/contact.php", { method: "PUT", body: JSON.stringify({ id, status }) });
      }
      const db = loadLocalDb();
      const msg = db.contact_messages.find((m) => Number(m.id) === Number(id));
      if (msg) msg.status = status;
      saveLocalDb(db);
      return { ok: true, message: `Message marked as ${status}.` };
    },

    // ---------- ADMIN ----------
    async getAdminStats() {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch("api/admin.php?action=stats");
        return res.stats;
      }
      const db = loadLocalDb();
      const revenue = db.bookings
        .filter((b) => b.status !== "Cancelled")
        .reduce((s, b) => s + Number(b.total_price || 0), 0);
      const published = db.reviews.filter((r) => r.status === "published");
      const avg_rating = published.length
        ? Math.round((published.reduce((s, r) => s + Number(r.rating), 0) / published.length) * 100) / 100
        : 0;
      const catCounts = {};
      db.businesses.forEach((b) => {
        catCounts[b.category] = (catCounts[b.category] || 0) + 1;
      });
      const statusCounts = {};
      db.bookings.forEach((b) => {
        statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
      });
      return {
        users: db.users.length,
        places: db.places.length,
        businesses: db.businesses.length,
        bookings: db.bookings.length,
        reviews: db.reviews.length,
        revenue,
        avg_rating,
        unread_messages: db.contact_messages.filter((m) => m.status === "new").length,
        business_by_cat: Object.entries(catCounts).map(([category, count]) => ({ category, count })),
        bookings_by_status: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
      };
    },

    async getAdminUsers() {
      const mode = await this.init();
      if (mode === "mysql") {
        const res = await phpFetch("api/admin.php?action=users");
        return res.users;
      }
      const db = loadLocalDb();
      return db.users.map(sanitizeUser);
    },

    async updateAdminUser(payload) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch("api/admin.php?action=users", { method: "PUT", body: JSON.stringify(payload) });
      }
      const db = loadLocalDb();
      const u = db.users.find((x) => Number(x.id) === Number(payload.id));
      if (!u) throw new Error("User not found.");
      if (payload.status) u.status = payload.status;
      if (payload.role) u.role = payload.role;
      saveLocalDb(db);
      return { ok: true, message: "User account updated." };
    },

    async deleteAdminUser(id) {
      const mode = await this.init();
      if (mode === "mysql") {
        return phpFetch(`api/admin.php?action=users&id=${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      const db = loadLocalDb();
      const current = getLocalCurrentUser(db);
      if (current && Number(current.id) === Number(id)) {
        throw new Error("You cannot delete your own active admin account.");
      }
      db.users = db.users.filter((u) => Number(u.id) !== Number(id));
      saveLocalDb(db);
      return { ok: true, message: "User deleted successfully." };
    },
  };

  window.STBP_API = API;
})();
