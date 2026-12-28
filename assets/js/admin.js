document.addEventListener("DOMContentLoaded", async () => {
  const user = await STBP_UI.renderLayout("admin");
  const root = document.getElementById("adminRoot");

  if (!user || user.role !== "admin") {
    root.innerHTML = `
      <div class="bg-white rounded-4 border shadow-sm p-5 text-center mx-auto" style="max-width:540px;">
        <div class="stat-icon mx-auto mb-3 bg-primary bg-opacity-10 text-primary" style="width:68px;height:68px;font-size:2rem;">
          <i class="bi bi-shield-lock-fill"></i>
        </div>
        <h4 class="fw-bold">Administrator Access Required</h4>
        <p class="text-muted small mb-3">Sign in with an administrator account to manage destinations, businesses, users, bookings, and website statistics.</p>
        <div class="bg-soft-gradient border rounded-3 p-3 small mb-4">
          <strong>Demo Admin:</strong> <code>admin@smarttourism.in</code> / <code>password</code>
        </div>
        <a href="login.html?role=admin&next=admin.html" class="btn btn-brand px-4">Sign In as Admin</a>
      </div>`;
    return;
  }

  let activeTab = "overview";
  let charts = [];
  const placeModal = new bootstrap.Modal(document.getElementById("placeModal"));
  const bizModal = new bootstrap.Modal(document.getElementById("bizModal"));
  let cachedPlaces = [];
  let cachedBiz = [];

  function destroyCharts() {
    charts.forEach((c) => c.destroy());
    charts = [];
  }

  async function renderShell() {
    root.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-3">
          <aside class="admin-sidebar sticky-top" style="top:88px;">
            <div class="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom border-white border-opacity-25">
              <span class="avatar-pill bg-white text-success">${STBP_UI.esc(user.avatar_initials || "PA")}</span>
              <div>
                <div class="fw-bold small">${STBP_UI.esc(user.name)}</div>
                <div class="opacity-75" style="font-size:0.75rem">Portal Administrator</div>
              </div>
            </div>
            <button class="admin-nav-btn active" data-tab="overview"><i class="bi bi-speedometer2"></i>Overview &amp; Stats</button>
            <button class="admin-nav-btn" data-tab="places"><i class="bi bi-geo-alt"></i>Tourist Places</button>
            <button class="admin-nav-btn" data-tab="businesses"><i class="bi bi-shop"></i>Local Businesses</button>
            <button class="admin-nav-btn" data-tab="bookings"><i class="bi bi-calendar2-check"></i>Manage Bookings</button>
            <button class="admin-nav-btn" data-tab="users"><i class="bi bi-people"></i>Registered Users</button>
            <button class="admin-nav-btn" data-tab="reviews"><i class="bi bi-star"></i>Customer Reviews</button>
            <button class="admin-nav-btn" data-tab="messages"><i class="bi bi-envelope"></i>Contact Messages</button>
          </aside>
        </div>
        <div class="col-lg-9">
          <div id="adminTabContent"></div>
        </div>
      </div>`;

    root.querySelectorAll(".admin-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        root.querySelectorAll(".admin-nav-btn").forEach((b) => b.classList.toggle("active", b === btn));
        loadTab();
      });
    });

    loadTab();
  }

  async function loadTab() {
    destroyCharts();
    const content = document.getElementById("adminTabContent");
    content.innerHTML = `<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>`;

    try {
      if (activeTab === "overview") {
        const stats = await STBP_API.getAdminStats();
        content.innerHTML = `
          <div class="row g-3 mb-4">
            <div class="col-6 col-xl-3"><div class="kpi-card"><div class="d-flex justify-content-between align-items-center"><div><div class="small text-muted">Total Users</div><h3 class="mb-0 fw-bold">${stats.users}</h3></div><div class="kpi-icon bg-primary bg-opacity-10 text-primary"><i class="bi bi-people-fill"></i></div></div></div></div>
            <div class="col-6 col-xl-3"><div class="kpi-card"><div class="d-flex justify-content-between align-items-center"><div><div class="small text-muted">Places &amp; Biz</div><h3 class="mb-0 fw-bold">${stats.places + stats.businesses}</h3></div><div class="kpi-icon bg-success bg-opacity-10 text-success"><i class="bi bi-geo-alt-fill"></i></div></div></div></div>
            <div class="col-6 col-xl-3"><div class="kpi-card"><div class="d-flex justify-content-between align-items-center"><div><div class="small text-muted">Total Bookings</div><h3 class="mb-0 fw-bold">${stats.bookings}</h3></div><div class="kpi-icon bg-info bg-opacity-10 text-info"><i class="bi bi-calendar-check-fill"></i></div></div></div></div>
            <div class="col-6 col-xl-3"><div class="kpi-card"><div class="d-flex justify-content-between align-items-center"><div><div class="small text-muted">Revenue</div><h3 class="mb-0 fw-bold text-success fs-5">${STBP_UI.formatINR(stats.revenue)}</h3></div><div class="kpi-icon bg-success bg-opacity-10 text-success"><i class="bi bi-currency-rupee"></i></div></div></div></div>
          </div>

          <div class="row g-3 mb-4">
            <div class="col-md-4"><div class="kpi-card"><div class="small text-muted">Avg. Review Rating</div><div class="fs-4 fw-bold text-warning">${stats.avg_rating} ★ <span class="small text-muted fw-normal">(${stats.reviews} reviews)</span></div></div></div>
            <div class="col-md-4"><div class="kpi-card"><div class="small text-muted">Active Destinations</div><div class="fs-4 fw-bold text-success">${stats.places} places</div></div></div>
            <div class="col-md-4"><div class="kpi-card"><div class="small text-muted">Unread Inquiries</div><div class="fs-4 fw-bold text-primary">${stats.unread_messages} new</div></div></div>
          </div>

          <div class="row g-4">
            <div class="col-md-6">
              <div class="bg-white rounded-4 border shadow-sm p-4 h-100">
                <h6 class="fw-bold mb-3">Local Businesses by Category</h6>
                <canvas id="bizCatChart" height="230"></canvas>
              </div>
            </div>
            <div class="col-md-6">
              <div class="bg-white rounded-4 border shadow-sm p-4 h-100">
                <h6 class="fw-bold mb-3">Bookings by Status</h6>
                <canvas id="bookingStatusChart" height="230"></canvas>
              </div>
            </div>
          </div>`;

        if (window.Chart) {
          charts.push(
            new Chart(document.getElementById("bizCatChart"), {
              type: "doughnut",
              data: {
                labels: stats.business_by_cat.map((x) => x.category),
                datasets: [{
                  data: stats.business_by_cat.map((x) => x.count),
                  backgroundColor: ["#059669", "#0284c7", "#10b981", "#0ea5e9", "#0d9488", "#38bdf8"],
                  borderWidth: 2,
                  borderColor: "#ffffff",
                }],
              },
              options: { plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } } },
            })
          );
          charts.push(
            new Chart(document.getElementById("bookingStatusChart"), {
              type: "bar",
              data: {
                labels: stats.bookings_by_status.map((x) => x.status),
                datasets: [{
                  label: "Bookings",
                  data: stats.bookings_by_status.map((x) => x.count),
                  backgroundColor: ["#059669", "#f59e0b", "#0284c7", "#e11d48"],
                  borderRadius: 8,
                }],
              },
              options: {
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
              },
            })
          );
        }
      }

      // ---------- PLACES CRUD ----------
      else if (activeTab === "places") {
        cachedPlaces = await STBP_API.getPlaces({});
        content.innerHTML = `
          <div class="bg-white rounded-4 border shadow-sm p-4">
            <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h5 class="mb-0">Manage Tourist Destinations (${cachedPlaces.length})</h5>
              <button class="btn btn-brand btn-sm" id="addPlaceBtn"><i class="bi bi-plus-circle me-1"></i>Add Destination</button>
            </div>
            <div class="table-responsive">
              <table class="table align-middle table-hover small mb-0">
                <thead class="table-light"><tr><th>Destination</th><th>Category</th><th>Region</th><th>Fee</th><th>Rating</th><th class="text-end">Actions</th></tr></thead>
                <tbody>
                  ${cachedPlaces.map((p) => `
                    <tr>
                      <td><div class="d-flex align-items-center gap-2"><img src="${STBP_UI.esc(p.image_url)}" width="48" height="36" class="rounded-2 object-fit-cover"><div><div class="fw-bold">${STBP_UI.esc(p.name)}</div>${p.is_featured ? '<span class="badge bg-success bg-opacity-10 text-success">Featured</span>' : ""}</div></div></td>
                      <td>${STBP_UI.esc(p.category)}</td>
                      <td>${STBP_UI.esc(p.area)}</td>
                      <td>${STBP_UI.formatINR(p.entry_fee)}</td>
                      <td><i class="bi bi-star-fill star-gold me-1"></i>${Number(p.rating).toFixed(1)}</td>
                      <td class="text-end text-nowrap">
                        <button class="btn btn-sm btn-outline-primary rounded-circle edit-place-btn" data-id="${p.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-outline-danger rounded-circle del-place-btn" data-id="${p.id}" title="Delete"><i class="bi bi-trash"></i></button>
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>`;

        document.getElementById("addPlaceBtn").addEventListener("click", () => {
          document.getElementById("placeModalTitle").textContent = "Add Tourist Destination";
          document.getElementById("placeForm").reset();
          document.getElementById("pId").value = "";
          placeModal.show();
        });
        content.querySelectorAll(".edit-place-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const p = cachedPlaces.find((x) => Number(x.id) === Number(btn.dataset.id));
            if (!p) return;
            document.getElementById("placeModalTitle").textContent = "Edit Tourist Destination";
            document.getElementById("pId").value = p.id;
            document.getElementById("pName").value = p.name;
            document.getElementById("pCategory").value = p.category;
            document.getElementById("pLocation").value = p.location;
            document.getElementById("pArea").value = p.area;
            document.getElementById("pFee").value = p.entry_fee;
            document.getElementById("pTimings").value = p.timings;
            document.getElementById("pPhone").value = p.contact_phone || "";
            document.getElementById("pLat").value = p.latitude;
            document.getElementById("pLng").value = p.longitude;
            document.getElementById("pImage").value = p.image_url;
            document.getElementById("pShort").value = p.short_description;
            document.getElementById("pDesc").value = p.description;
            document.getElementById("pHighlights").value = (p.highlights || []).join(", ");
            document.getElementById("pFeatured").checked = Boolean(p.is_featured);
            document.getElementById("pPopular").checked = Boolean(p.is_popular);
            placeModal.show();
          });
        });
        content.querySelectorAll(".del-place-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            if (!confirm("Delete this tourist destination permanently?")) return;
            const res = await STBP_API.deletePlace(Number(btn.dataset.id));
            STBP_UI.toast(res.message, "info");
            loadTab();
          });
        });
      }

      // ---------- BUSINESSES CRUD ----------
      else if (activeTab === "businesses") {
        cachedBiz = await STBP_API.getBusinesses({});
        content.innerHTML = `
          <div class="bg-white rounded-4 border shadow-sm p-4">
            <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h5 class="mb-0">Manage Local Businesses (${cachedBiz.length})</h5>
              <button class="btn btn-brand btn-sm" id="addBizBtn"><i class="bi bi-plus-circle me-1"></i>Add Business</button>
            </div>
            <div class="table-responsive">
              <table class="table align-middle table-hover small mb-0">
                <thead class="table-light"><tr><th>Business</th><th>Category</th><th>Region</th><th>Price</th><th>Rating</th><th class="text-end">Actions</th></tr></thead>
                <tbody>
                  ${cachedBiz.map((b) => `
                    <tr>
                      <td><div class="d-flex align-items-center gap-2"><img src="${STBP_UI.esc(b.image_url)}" width="48" height="36" class="rounded-2 object-fit-cover"><div><div class="fw-bold">${STBP_UI.esc(b.name)}</div><div class="text-muted" style="font-size:0.75rem">${STBP_UI.esc(b.subcategory || "")}</div></div></div></td>
                      <td>${STBP_UI.esc(b.category)}</td>
                      <td>${STBP_UI.esc(b.area)}</td>
                      <td>${STBP_UI.formatINR(b.price)} <span class="text-muted">/ ${STBP_UI.esc((b.price_unit || "").replace(/^per\s+/i, ""))}</span></td>
                      <td><i class="bi bi-star-fill star-gold me-1"></i>${Number(b.rating).toFixed(1)}</td>
                      <td class="text-end text-nowrap">
                        <button class="btn btn-sm btn-outline-primary rounded-circle edit-biz-btn" data-id="${b.id}"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-outline-danger rounded-circle del-biz-btn" data-id="${b.id}"><i class="bi bi-trash"></i></button>
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>`;

        document.getElementById("addBizBtn").addEventListener("click", () => {
          document.getElementById("bizModalTitle").textContent = "Add Local Business";
          document.getElementById("bizForm").reset();
          document.getElementById("bId").value = "";
          bizModal.show();
        });
        content.querySelectorAll(".edit-biz-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const b = cachedBiz.find((x) => Number(x.id) === Number(btn.dataset.id));
            if (!b) return;
            document.getElementById("bizModalTitle").textContent = "Edit Local Business";
            document.getElementById("bId").value = b.id;
            document.getElementById("bName").value = b.name;
            document.getElementById("bCategory").value = b.category;
            document.getElementById("bSub").value = b.subcategory || "";
            document.getElementById("bArea").value = b.area;
            document.getElementById("bLocation").value = b.location;
            document.getElementById("bPrice").value = b.price;
            document.getElementById("bUnit").value = b.price_unit;
            document.getElementById("bHours").value = b.opening_hours;
            document.getElementById("bPhone").value = b.contact_phone;
            document.getElementById("bEmail").value = b.contact_email;
            document.getElementById("bLat").value = b.latitude;
            document.getElementById("bLng").value = b.longitude;
            document.getElementById("bImage").value = b.image_url;
            document.getElementById("bShort").value = b.short_description;
            document.getElementById("bDesc").value = b.description;
            document.getElementById("bServices").value = (b.services || []).join(", ");
            document.getElementById("bFeatured").checked = Boolean(b.is_featured);
            document.getElementById("bPopular").checked = Boolean(b.is_popular);
            bizModal.show();
          });
        });
        content.querySelectorAll(".del-biz-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            if (!confirm("Delete this local business listing?")) return;
            const res = await STBP_API.deleteBusiness(Number(btn.dataset.id));
            STBP_UI.toast(res.message, "info");
            loadTab();
          });
        });
      }

      // ---------- BOOKINGS ----------
      else if (activeTab === "bookings") {
        const bookings = await STBP_API.getBookings("all");
        content.innerHTML = `
          <div class="bg-white rounded-4 border shadow-sm p-4">
            <h5 class="mb-3">Manage Online Bookings (${bookings.length})</h5>
            <div class="table-responsive">
              <table class="table align-middle table-hover small mb-0">
                <thead class="table-light"><tr><th>Ref &amp; Guest</th><th>Service / Place</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  ${bookings.map((b) => `
                    <tr>
                      <td><div class="fw-bold">${STBP_UI.esc(b.booking_ref)}</div><div class="text-muted">${STBP_UI.esc(b.guest_name)}</div></td>
                      <td>${STBP_UI.esc(b.item_name)}<br><span class="text-muted">${b.visitors} guest(s)</span></td>
                      <td>${STBP_UI.esc(b.booking_date)}<br><span class="text-muted">${STBP_UI.esc(b.booking_time)}</span></td>
                      <td class="fw-bold text-success">${STBP_UI.formatINRStrict(b.total_price)}</td>
                      <td>
                        <select class="form-select form-select-sm booking-status-sel" data-id="${b.id}" style="min-width:126px;">
                          ${["Confirmed", "Pending", "Completed", "Cancelled"].map((st) => `<option value="${st}" ${b.status === st ? "selected" : ""}>${st}</option>`).join("")}
                        </select>
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>`;
        content.querySelectorAll(".booking-status-sel").forEach((sel) => {
          sel.addEventListener("change", async () => {
            const res = await STBP_API.updateBookingStatus(Number(sel.dataset.id), sel.value);
            STBP_UI.toast(res.message, "success");
          });
        });
      }

      // ---------- USERS ----------
      else if (activeTab === "users") {
        const users = await STBP_API.getAdminUsers();
        content.innerHTML = `
          <div class="bg-white rounded-4 border shadow-sm p-4">
            <h5 class="mb-3">Registered Users (${users.length})</h5>
            <div class="table-responsive">
              <table class="table align-middle table-hover small mb-0">
                <thead class="table-light"><tr><th>User</th><th>Contact</th><th>Role</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
                <tbody>
                  ${users.map((u) => `
                    <tr>
                      <td><div class="d-flex align-items-center gap-2"><span class="avatar-pill">${STBP_UI.esc(u.avatar_initials || "U")}</span><div><div class="fw-bold">${STBP_UI.esc(u.name)}</div><div class="text-muted">${STBP_UI.esc(u.city || "—")}</div></div></div></td>
                      <td>${STBP_UI.esc(u.email)}<br><span class="text-muted">${STBP_UI.esc(u.phone)}</span></td>
                      <td><span class="badge rounded-pill ${u.role === "admin" ? "bg-primary" : "bg-light text-dark border"} text-uppercase">${STBP_UI.esc(u.role)}</span></td>
                      <td><span class="status-badge status-${STBP_UI.esc(u.status)}">${STBP_UI.esc(u.status)}</span></td>
                      <td class="text-end text-nowrap">
                        ${Number(u.id) !== Number(user.id) ? `
                          <button class="btn btn-sm btn-outline-secondary rounded-pill toggle-user-btn" data-id="${u.id}" data-status="${u.status === "active" ? "blocked" : "active"}">
                            ${u.status === "active" ? "Block" : "Activate"}
                          </button>
                          <button class="btn btn-sm btn-outline-danger rounded-circle del-user-btn ms-1" data-id="${u.id}"><i class="bi bi-trash"></i></button>
                        ` : '<span class="text-muted small">Current</span>'}
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>`;

        content.querySelectorAll(".toggle-user-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const res = await STBP_API.updateAdminUser({ id: Number(btn.dataset.id), status: btn.dataset.status });
            STBP_UI.toast(res.message, "info");
            loadTab();
          });
        });
        content.querySelectorAll(".del-user-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            if (!confirm("Delete this user account?")) return;
            const res = await STBP_API.deleteAdminUser(Number(btn.dataset.id));
            STBP_UI.toast(res.message, "info");
            loadTab();
          });
        });
      }

      // ---------- REVIEWS ----------
      else if (activeTab === "reviews") {
        const reviews = await STBP_API.getReviews({ limit: 50 });
        content.innerHTML = `
          <div class="bg-white rounded-4 border shadow-sm p-4">
            <h5 class="mb-3">Customer Reviews &amp; Feedback (${reviews.length})</h5>
            ${reviews.map((r) => `
              <div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-start gap-3">
                <div>
                  <div class="small mb-1"><strong>${STBP_UI.esc(r.author_name)}</strong> rated <span class="text-success fw-semibold">${STBP_UI.esc(r.target_name)}</span> <span class="ms-2">${STBP_UI.renderStars(r.rating)}</span></div>
                  ${r.title ? `<div class="fw-semibold small">${STBP_UI.esc(r.title)}</div>` : ""}
                  <p class="small text-muted mb-0">${STBP_UI.esc(r.comment)}</p>
                </div>
                <button class="btn btn-sm btn-outline-danger rounded-circle del-rev-btn" data-id="${r.id}" title="Remove review"><i class="bi bi-trash"></i></button>
              </div>`).join("")}
          </div>`;
        content.querySelectorAll(".del-rev-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            if (!confirm("Remove this review?")) return;
            const res = await STBP_API.deleteReview(Number(btn.dataset.id));
            STBP_UI.toast(res.message, "info");
            loadTab();
          });
        });
      }

      // ---------- CONTACT MESSAGES ----------
      else if (activeTab === "messages") {
        const msgs = await STBP_API.getMessages();
        content.innerHTML = `
          <div class="bg-white rounded-4 border shadow-sm p-4">
            <h5 class="mb-3">Contact Form Messages (${msgs.length})</h5>
            ${msgs.length ? msgs.map((m) => `
              <div class="border rounded-3 p-3 mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
                  <div><strong>${STBP_UI.esc(m.name)}</strong> · <span class="small text-muted">${STBP_UI.esc(m.email)} ${m.phone ? "· " + STBP_UI.esc(m.phone) : ""}</span></div>
                  <span class="status-badge status-${STBP_UI.esc(m.status)}">${STBP_UI.esc(m.status)}</span>
                </div>
                <div class="small fw-semibold text-primary mb-1">${STBP_UI.esc(m.subject)}</div>
                <p class="small text-muted mb-2">${STBP_UI.esc(m.message)}</p>
                <div class="d-flex gap-2">
                  <button class="btn btn-sm btn-outline-secondary rounded-pill msg-status-btn" data-id="${m.id}" data-status="read">Mark Read</button>
                  <button class="btn btn-sm btn-outline-success rounded-pill msg-status-btn" data-id="${m.id}" data-status="replied">Mark Replied</button>
                </div>
              </div>`).join("") : `<p class="text-muted small mb-0">No messages received yet.</p>`}
          </div>`;
        content.querySelectorAll(".msg-status-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const res = await STBP_API.updateMessageStatus(Number(btn.dataset.id), btn.dataset.status);
            STBP_UI.toast(res.message, "success");
            loadTab();
          });
        });
      }
    } catch (err) {
      content.innerHTML = `<div class="alert alert-danger rounded-4">${STBP_UI.esc(err.message)}</div>`;
    }
  }

  // Place Save Form
  document.getElementById("placeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      id: document.getElementById("pId").value ? Number(document.getElementById("pId").value) : undefined,
      name: document.getElementById("pName").value.trim(),
      category: document.getElementById("pCategory").value,
      location: document.getElementById("pLocation").value.trim(),
      area: document.getElementById("pArea").value,
      entry_fee: Number(document.getElementById("pFee").value || 0),
      fee_note: Number(document.getElementById("pFee").value || 0) > 0 ? `₹${document.getElementById("pFee").value} per adult` : "Free entry",
      timings: document.getElementById("pTimings").value.trim(),
      contact_phone: document.getElementById("pPhone").value.trim(),
      latitude: Number(document.getElementById("pLat").value || 9.9658),
      longitude: Number(document.getElementById("pLng").value || 76.2421),
      image_url: document.getElementById("pImage").value,
      short_description: document.getElementById("pShort").value.trim(),
      description: document.getElementById("pDesc").value.trim(),
      highlights: document.getElementById("pHighlights").value.split(",").map((s) => s.trim()).filter(Boolean),
      is_featured: document.getElementById("pFeatured").checked,
      is_popular: document.getElementById("pPopular").checked,
    };
    try {
      const res = await STBP_API.savePlace(payload);
      STBP_UI.toast(res.message, "success");
      placeModal.hide();
      loadTab();
    } catch (err) {
      STBP_UI.toast(err.message, "error");
    }
  });

  // Business Save Form
  document.getElementById("bizForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      id: document.getElementById("bId").value ? Number(document.getElementById("bId").value) : undefined,
      name: document.getElementById("bName").value.trim(),
      category: document.getElementById("bCategory").value,
      subcategory: document.getElementById("bSub").value.trim(),
      area: document.getElementById("bArea").value,
      location: document.getElementById("bLocation").value.trim(),
      price: Number(document.getElementById("bPrice").value || 0),
      price_unit: document.getElementById("bUnit").value.trim() || "per visit",
      opening_hours: document.getElementById("bHours").value.trim(),
      contact_phone: document.getElementById("bPhone").value.trim(),
      contact_email: document.getElementById("bEmail").value.trim(),
      latitude: Number(document.getElementById("bLat").value || 9.9658),
      longitude: Number(document.getElementById("bLng").value || 76.2421),
      image_url: document.getElementById("bImage").value,
      short_description: document.getElementById("bShort").value.trim(),
      description: document.getElementById("bDesc").value.trim(),
      services: document.getElementById("bServices").value.split(",").map((s) => s.trim()).filter(Boolean),
      is_featured: document.getElementById("bFeatured").checked,
      is_popular: document.getElementById("bPopular").checked,
    };
    try {
      const res = await STBP_API.saveBusiness(payload);
      STBP_UI.toast(res.message, "success");
      bizModal.hide();
      loadTab();
    } catch (err) {
      STBP_UI.toast(err.message, "error");
    }
  });

  renderShell();
});
