document.addEventListener("DOMContentLoaded", async () => {
  const page = document.body.dataset.authPage;
  const user = await STBP_UI.renderLayout(page === "profile" ? "profile" : "");
  const params = new URLSearchParams(window.location.search);
  const nextUrl = params.get("next") || "";

  // ---------------- LOGIN PAGE ----------------
  if (page === "login") {
    let selectedRole = params.get("role") === "admin" ? "admin" : "user";
    const tabs = document.querySelectorAll("#loginRoleTabs button");
    const heading = document.getElementById("loginHeading");
    const errBox = document.getElementById("loginError");
    const emailEl = document.getElementById("loginEmail");
    const pwdEl = document.getElementById("loginPassword");

    function setRole(role) {
      selectedRole = role;
      tabs.forEach((b) => b.classList.toggle("active", b.dataset.role === role));
      heading.textContent = role === "admin" ? "Administrator Sign In" : "Sign in to your account";
    }
    setRole(selectedRole);
    tabs.forEach((b) => b.addEventListener("click", () => setRole(b.dataset.role)));

    document.getElementById("toggleLoginPwd").addEventListener("click", (e) => {
      const isPwd = pwdEl.type === "password";
      pwdEl.type = isPwd ? "text" : "password";
      e.currentTarget.innerHTML = isPwd ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
    });

    document.getElementById("fillUserDemo").addEventListener("click", () => {
      setRole("user");
      emailEl.value = "aarav@example.com";
      pwdEl.value = "password";
    });
    document.getElementById("fillAdminDemo").addEventListener("click", () => {
      setRole("admin");
      emailEl.value = "admin@smarttourism.in";
      pwdEl.value = "password";
    });

    document.getElementById("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.classList.add("d-none");
      try {
        const res = await STBP_API.login({
          email: emailEl.value.trim(),
          password: pwdEl.value,
          role: selectedRole,
        });
        STBP_UI.toast(res.message, "success");
        const dest = nextUrl
          ? nextUrl
          : res.user.role === "admin"
          ? "admin.html"
          : "profile.html";
        setTimeout(() => (window.location.href = dest), 450);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("d-none");
      }
    });
  }

  // ---------------- REGISTER PAGE ----------------
  if (page === "register") {
    const errBox = document.getElementById("registerError");
    document.getElementById("registerForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.classList.add("d-none");
      const pwd = document.getElementById("regPassword").value;
      const confirm = document.getElementById("regConfirm").value;
      if (pwd !== confirm) {
        errBox.textContent = "Passwords do not match.";
        errBox.classList.remove("d-none");
        return;
      }
      try {
        const res = await STBP_API.register({
          name: document.getElementById("regName").value.trim(),
          email: document.getElementById("regEmail").value.trim(),
          phone: document.getElementById("regPhone").value.trim(),
          city: document.getElementById("regCity").value.trim(),
          password: pwd,
        });
        STBP_UI.toast(res.message, "success");
        setTimeout(() => (window.location.href = "profile.html"), 500);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("d-none");
      }
    });
  }

  // ---------------- PROFILE PAGE ----------------
  if (page === "profile") {
    const container = document.getElementById("profileContainer");
    if (!user) {
      container.innerHTML = `
        <div class="bg-white rounded-4 border shadow-sm p-5 text-center mx-auto" style="max-width:520px;">
          <i class="bi bi-person-lock display-4 text-primary"></i>
          <h4 class="mt-3">Sign in to view your profile</h4>
          <p class="text-muted small mb-4">Access your booking history, cancel reservations, and manage your traveler profile.</p>
          <div class="d-flex justify-content-center gap-2">
            <a href="login.html?next=profile.html" class="btn btn-brand">Login</a>
            <a href="register.html" class="btn btn-outline-brand">Register</a>
          </div>
        </div>`;
      return;
    }

    async function renderProfile() {
      const [bookings, reviews, freshUser] = await Promise.all([
        STBP_API.getBookings("mine"),
        STBP_API.getReviews({ mine: true }),
        STBP_API.me(),
      ]);

      const activeCount = bookings.filter((b) => b.status === "Confirmed" || b.status === "Pending").length;
      const totalSpent = bookings
        .filter((b) => b.status !== "Cancelled")
        .reduce((s, b) => s + Number(b.total_price || 0), 0);

      container.innerHTML = `
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="bg-white rounded-4 border shadow-sm p-4 text-center mb-4">
              <div class="avatar-pill mx-auto mb-3" style="width:76px;height:76px;font-size:1.75rem;">
                ${STBP_UI.esc(freshUser.avatar_initials || "U")}
              </div>
              <h5 class="fw-bold mb-1">${STBP_UI.esc(freshUser.name)}</h5>
              <div class="small text-muted mb-2">${STBP_UI.esc(freshUser.email)}</div>
              <span class="badge rounded-pill bg-success bg-opacity-10 text-success px-3 py-1 text-uppercase small fw-bold">
                ${STBP_UI.esc(freshUser.role)} Account
              </span>
              <div class="row g-2 mt-4 pt-3 border-top text-center">
                <div class="col-4">
                  <div class="fw-bold fs-5 text-primary">${bookings.length}</div>
                  <div class="small text-muted">Bookings</div>
                </div>
                <div class="col-4">
                  <div class="fw-bold fs-5 text-success">${activeCount}</div>
                  <div class="small text-muted">Active</div>
                </div>
                <div class="col-4">
                  <div class="fw-bold fs-5 text-warning">${reviews.length}</div>
                  <div class="small text-muted">Reviews</div>
                </div>
              </div>
              <div class="mt-3 pt-3 border-top small text-muted">
                Total Bookings Value: <strong class="text-dark">${STBP_UI.formatINRStrict(totalSpent)}</strong>
              </div>
              ${freshUser.role === "admin" ? '<a href="admin.html" class="btn btn-brand w-100 mt-3"><i class="bi bi-speedometer2 me-2"></i>Open Admin Dashboard</a>' : ""}
            </div>

            <div class="bg-white rounded-4 border shadow-sm p-4">
              <h6 class="fw-bold mb-3"><i class="bi bi-person-gear text-success me-2"></i>Edit Profile</h6>
              <form id="profileUpdateForm">
                <div class="mb-2">
                  <label class="form-label small fw-bold">Full Name</label>
                  <input type="text" id="profName" class="form-control form-control-sm" value="${STBP_UI.esc(freshUser.name)}" required>
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-bold">Phone Number</label>
                  <input type="tel" id="profPhone" class="form-control form-control-sm" value="${STBP_UI.esc(freshUser.phone)}">
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-bold">City</label>
                  <input type="text" id="profCity" class="form-control form-control-sm" value="${STBP_UI.esc(freshUser.city || "")}">
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-bold">Short Bio</label>
                  <textarea id="profBio" class="form-control form-control-sm" rows="2">${STBP_UI.esc(freshUser.bio || "")}</textarea>
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">New Password (Optional)</label>
                  <input type="password" id="profNewPwd" class="form-control form-control-sm" placeholder="Leave blank to keep current">
                </div>
                <button type="submit" class="btn btn-brand btn-sm w-100">Save Changes</button>
              </form>
            </div>
          </div>

          <div class="col-lg-8">
            <div class="bg-white rounded-4 border shadow-sm p-4 mb-4" id="bookings">
              <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h5 class="mb-0"><i class="bi bi-calendar-check text-primary me-2"></i>Booking History (${bookings.length})</h5>
                <a href="booking.html" class="btn btn-brand btn-sm">+ New Booking</a>
              </div>
              ${bookings.length ? `
                <div class="table-responsive">
                  <table class="table align-middle table-hover small mb-0">
                    <thead class="table-light">
                      <tr>
                        <th>Ref &amp; Listing</th>
                        <th>Date &amp; Time</th>
                        <th>Guests</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th class="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${bookings.map((b) => `
                        <tr>
                          <td>
                            <div class="fw-bold">${STBP_UI.esc(b.item_name)}</div>
                            <div class="text-muted" style="font-size:0.75rem">${STBP_UI.esc(b.booking_ref)}</div>
                          </td>
                          <td>${STBP_UI.esc(b.booking_date)}<br><span class="text-muted">${STBP_UI.esc(b.booking_time)}</span></td>
                          <td>${b.visitors}</td>
                          <td class="fw-bold text-success">${STBP_UI.formatINRStrict(b.total_price)}</td>
                          <td><span class="status-badge status-${STBP_UI.esc(b.status)}">${STBP_UI.esc(b.status)}</span></td>
                          <td class="text-end">
                            ${(b.status === "Confirmed" || b.status === "Pending")
                              ? `<button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3 cancel-booking-btn" data-id="${b.id}">Cancel</button>`
                              : `<span class="text-muted">—</span>`}
                          </td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>` : `
                <div class="text-center py-4 text-muted small">
                  You haven’t made any bookings yet. <a href="businesses.html" class="fw-bold">Explore local services</a> to book your first trip!
                </div>`}
            </div>

            <div class="bg-white rounded-4 border shadow-sm p-4">
              <h5 class="mb-3"><i class="bi bi-star-fill text-warning me-2"></i>My Reviews (${reviews.length})</h5>
              ${reviews.length ? reviews.map((r) => `
                <div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <div class="small mb-1">
                      <a href="${r.target_type === "place" ? "place-detail.html" : "business-detail.html"}?id=${r.target_id}" class="fw-bold">${STBP_UI.esc(r.target_name)}</a>
                      <span class="ms-2">${STBP_UI.renderStars(r.rating)}</span>
                    </div>
                    ${r.title ? `<div class="fw-semibold small">${STBP_UI.esc(r.title)}</div>` : ""}
                    <p class="small text-muted mb-0">${STBP_UI.esc(r.comment)}</p>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline-danger rounded-circle delete-review-btn" data-id="${r.id}" title="Delete review">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>`).join("") : `<p class="text-muted small mb-0">You haven’t written any reviews yet. Visit a destination or business page to leave feedback!</p>`}
            </div>
          </div>
        </div>`;

      document.getElementById("profileUpdateForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const res = await STBP_API.updateProfile({
            name: document.getElementById("profName").value.trim(),
            phone: document.getElementById("profPhone").value.trim(),
            city: document.getElementById("profCity").value.trim(),
            bio: document.getElementById("profBio").value.trim(),
            new_password: document.getElementById("profNewPwd").value,
          });
          STBP_UI.toast(res.message, "success");
          await STBP_UI.renderLayout("profile");
          renderProfile();
        } catch (err) {
          STBP_UI.toast(err.message, "error");
        }
      });

      container.querySelectorAll(".cancel-booking-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Are you sure you want to cancel this booking?")) return;
          try {
            const res = await STBP_API.updateBookingStatus(Number(btn.dataset.id), "Cancelled");
            STBP_UI.toast(res.message, "info");
            renderProfile();
          } catch (err) {
            STBP_UI.toast(err.message, "error");
          }
        });
      });

      container.querySelectorAll(".delete-review-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Delete this review?")) return;
          try {
            const res = await STBP_API.deleteReview(Number(btn.dataset.id));
            STBP_UI.toast(res.message, "info");
            renderProfile();
          } catch (err) {
            STBP_UI.toast(err.message, "error");
          }
        });
      });
    }

    renderProfile();
  }
});
