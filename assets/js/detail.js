document.addEventListener("DOMContentLoaded", async () => {
  const type = document.body.dataset.detailType === "place" ? "place" : "business";
  const user = await STBP_UI.renderLayout(type === "place" ? "places" : "businesses");
  const container = document.getElementById("detailContainer");
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id") || 1);

  async function loadAll() {
    try {
      const data = type === "place" ? await STBP_API.getPlace(id) : await STBP_API.getBusiness(id);
      const item = type === "place" ? data.place : data.business;
      const reviews = await STBP_API.getReviews({ target_type: type, target_id: id });
      document.title = `${item.name} — Smart Local Tourism Business Portal`;

      const highlights = type === "place" ? (item.highlights || []) : (item.services || []);
      const priceLabel = type === "place"
        ? (item.entry_fee > 0 ? STBP_UI.formatINR(item.entry_fee) : "Free Entry")
        : `${STBP_UI.formatINR(item.price)} <span class="fs-6 fw-normal text-muted">/ ${STBP_UI.esc(item.price_unit.replace(/^per\s+/i, ""))}</span>`;

      const infoTiles = type === "place"
        ? `
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-clock text-success me-1"></i>Visiting Timings</div><div class="fw-bold mt-1">${STBP_UI.esc(item.timings)}</div></div></div>
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-ticket-perforated text-primary me-1"></i>Entry Fee</div><div class="fw-bold mt-1">${STBP_UI.esc(item.fee_note || priceLabel)}</div></div></div>
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-calendar-heart text-success me-1"></i>Best Season</div><div class="fw-bold mt-1">${STBP_UI.esc(item.best_season || "Oct - Mar")}</div></div></div>
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-telephone text-primary me-1"></i>Contact Desk</div><div class="fw-bold mt-1">${STBP_UI.esc(item.contact_phone || "+91 484 235 4400")}</div></div></div>
        `
        : `
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-clock text-success me-1"></i>Opening Hours</div><div class="fw-bold mt-1">${STBP_UI.esc(item.opening_hours)}</div></div></div>
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-telephone text-primary me-1"></i>Phone</div><div class="fw-bold mt-1">${STBP_UI.esc(item.contact_phone)}</div></div></div>
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-envelope text-success me-1"></i>Email</div><div class="fw-bold mt-1 text-break">${STBP_UI.esc(item.contact_email)}</div></div></div>
          <div class="col-sm-6"><div class="info-tile"><div class="small text-muted fw-semibold"><i class="bi bi-geo-alt text-primary me-1"></i>Region</div><div class="fw-bold mt-1">${STBP_UI.esc(item.area)}, Kerala</div></div></div>
        `;

      const nearbyBizHtml = (data.nearby_businesses || []).length
        ? data.nearby_businesses.map(STBP_UI.businessCard).join("")
        : `<p class="text-muted small">No nearby businesses found.</p>`;

      const nearbyPlacesHtml = (data.nearby_places || []).length
        ? data.nearby_places.map(STBP_UI.placeCard).join("")
        : `<p class="text-muted small">No nearby places found.</p>`;

      const reviewsHtml = reviews.length
        ? reviews.map((r) => `
            <div class="col-md-6">
              <div class="review-card">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="d-flex align-items-center gap-2">
                    <span class="avatar-pill">${STBP_UI.esc(r.avatar_initials || "T")}</span>
                    <div>
                      <div class="fw-bold small">${STBP_UI.esc(r.author_name)}</div>
                      <div class="text-muted" style="font-size:0.75rem">${STBP_UI.esc(r.author_city || "Traveler")} · ${STBP_UI.esc((r.created_at || "").slice(0, 10))}</div>
                    </div>
                  </div>
                  <div class="small">${STBP_UI.renderStars(r.rating)}</div>
                </div>
                ${r.title ? `<h6 class="mb-1">${STBP_UI.esc(r.title)}</h6>` : ""}
                <p class="small text-muted mb-0">${STBP_UI.esc(r.comment)}</p>
              </div>
            </div>`).join("")
        : `<div class="col-12"><div class="bg-white rounded-4 border p-4 text-center text-muted small">No reviews yet. Be the first traveler to share your experience!</div></div>`;

      container.innerHTML = `
        <nav aria-label="breadcrumb" class="mb-3">
          <ol class="breadcrumb small">
            <li class="breadcrumb-item"><a href="index.html">Home</a></li>
            <li class="breadcrumb-item"><a href="${type === "place" ? "places.html" : "businesses.html"}">${type === "place" ? "Tourist Places" : "Local Businesses"}</a></li>
            <li class="breadcrumb-item active">${STBP_UI.esc(item.name)}</li>
          </ol>
        </nav>

        <div class="row g-4 align-items-start">
          <div class="col-lg-8">
            <div class="position-relative mb-4">
              <img src="${STBP_UI.esc(item.image_url)}" alt="${STBP_UI.esc(item.name)}" class="detail-hero-img"
                   onerror="this.src='assets/images/hero-banner.jpg'">
              <span class="card-badge-tl fs-6 px-3 py-2">
                <i class="bi ${STBP_UI.categoryIcon(item.category)} me-1 text-success"></i>${STBP_UI.esc(item.category)}
              </span>
            </div>

            <div class="bg-white rounded-4 border shadow-sm p-4 mb-4">
              <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <h1 class="h2 fw-bold mb-1">${STBP_UI.esc(item.name)}</h1>
                  <div class="text-muted small">
                    <i class="bi bi-geo-alt-fill text-primary me-1"></i>${STBP_UI.esc(item.location)}
                  </div>
                </div>
                <div class="text-end">
                  <div class="fs-5">${STBP_UI.renderStars(item.rating)}</div>
                  <div class="small text-muted fw-semibold">${Number(item.rating).toFixed(1)} · ${item.review_count || reviews.length} review(s)</div>
                </div>
              </div>

              <p class="text-secondary mt-3 mb-4">${STBP_UI.esc(item.description)}</p>

              <div class="row g-3 mb-4">${infoTiles}</div>

              ${highlights.length ? `
                <h5 class="mb-3">${type === "place" ? "Key Highlights" : "Services & Amenities"}</h5>
                <div class="d-flex flex-wrap gap-2">
                  ${highlights.map((h) => `<span class="badge rounded-pill bg-success bg-opacity-10 text-success px-3 py-2 fw-semibold"><i class="bi bi-check2-circle me-1"></i>${STBP_UI.esc(h)}</span>`).join("")}
                </div>` : ""}
            </div>

            <!-- Google Maps Embed -->
            <div class="bg-white rounded-4 border shadow-sm p-4 mb-4">
              <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h4 class="mb-0"><i class="bi bi-map-fill text-primary me-2"></i>Location on Google Maps</h4>
                <a href="${STBP_UI.mapsLinkUrl(item.latitude, item.longitude, item.name)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-brand">
                  <i class="bi bi-box-arrow-up-right me-1"></i>Get Directions
                </a>
              </div>
              <div class="map-frame-wrap">
                <iframe title="Location Map" loading="lazy" src="${STBP_UI.mapsEmbedUrl(item.latitude, item.longitude, item.name)}"></iframe>
              </div>
            </div>

            <!-- Reviews & Ratings Section -->
            <div class="bg-white rounded-4 border shadow-sm p-4 mb-4" id="reviewsSection">
              <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h4 class="mb-0"><i class="bi bi-star-fill text-warning me-2"></i>Reviews &amp; Ratings (${reviews.length})</h4>
              </div>
              <div class="row g-3 mb-4">${reviewsHtml}</div>

              <div class="border-top pt-4">
                <h5 class="mb-3">Write a Review</h5>
                ${user ? `
                  <form id="reviewForm">
                    <div class="mb-3">
                      <label class="form-label small fw-bold d-block">Your Rating</label>
                      <div class="rating-picker" id="starPicker">
                        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-val="${n}" class="active" aria-label="Rate ${n} stars"><i class="bi bi-star-fill"></i></button>`).join("")}
                      </div>
                      <input type="hidden" id="reviewRating" value="5">
                    </div>
                    <div class="mb-3">
                      <label class="form-label small fw-bold">Review Headline</label>
                      <input type="text" id="reviewTitle" class="form-control" placeholder="Sum up your experience in a few words" maxlength="140">
                    </div>
                    <div class="mb-3">
                      <label class="form-label small fw-bold">Your Review *</label>
                      <textarea id="reviewComment" class="form-control" rows="3" placeholder="Share helpful tips for fellow travelers..." required minlength="5"></textarea>
                    </div>
                    <button type="submit" class="btn btn-brand">
                      <i class="bi bi-send me-1"></i>Submit Review
                    </button>
                  </form>
                ` : `
                  <div class="alert alert-info rounded-4 d-flex justify-content-between align-items-center flex-wrap gap-2 mb-0">
                    <span><i class="bi bi-person-lock me-2"></i>Please sign in to rate and write a review.</span>
                    <a href="login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}" class="btn btn-brand btn-sm">Sign In</a>
                  </div>
                `}
              </div>
            </div>
          </div>

          <!-- Sticky Booking Sidebar -->
          <div class="col-lg-4">
            <div class="bg-white rounded-4 border shadow-sm p-4 sticky-top" style="top:92px;">
              <div class="small text-muted fw-semibold text-uppercase mb-1">${type === "place" ? "Official Entry / Visit Pass" : "Instant Online Booking"}</div>
              <div class="display-6 fw-bold text-gradient mb-3">${priceLabel}</div>
              <ul class="list-unstyled small text-secondary mb-4">
                <li class="mb-2"><i class="bi bi-shield-check text-success me-2"></i>Verified local partner listing</li>
                <li class="mb-2"><i class="bi bi-lightning-charge text-primary me-2"></i>Instant confirmation receipt</li>
                <li class="mb-2"><i class="bi bi-x-circle text-success me-2"></i>Easy cancellation in My Profile</li>
                <li><i class="bi bi-geo-alt text-primary me-2"></i>Coordinates: ${Number(item.latitude).toFixed(4)}, ${Number(item.longitude).toFixed(4)}</li>
              </ul>
              <a href="booking.html?type=${type}&id=${item.id}" class="btn btn-brand w-100 py-2 mb-2">
                <i class="bi bi-calendar-check me-2"></i>${type === "place" ? "Book Visit Pass" : "Book Now"}
              </a>
              ${item.contact_phone ? `<a href="tel:${STBP_UI.esc(item.contact_phone)}" class="btn btn-outline-brand w-100 py-2 mb-2"><i class="bi bi-telephone me-2"></i>Call Partner</a>` : ""}
              <a href="${STBP_UI.mapsLinkUrl(item.latitude, item.longitude, item.name)}" target="_blank" rel="noopener" class="btn btn-light border rounded-pill w-100 py-2 small fw-semibold">
                <i class="bi bi-compass me-1"></i>Directions in Google Maps
              </a>
            </div>
          </div>
        </div>

        <!-- Nearby Smart Recommendations -->
        <section class="mt-5">
          <div class="d-flex justify-content-between align-items-end mb-3 flex-wrap gap-2">
            <div>
              <span class="section-eyebrow"><i class="bi bi-radar"></i> Smart Nearby Suggestions</span>
              <h3 class="mb-0">${type === "place" ? "Nearby Local Businesses" : "Nearby Tourist Attractions"}</h3>
            </div>
          </div>
          <div class="row g-4">${type === "place" ? nearbyBizHtml : nearbyPlacesHtml}</div>
        </section>

        <section class="mt-5">
          <h4 class="mb-3">${type === "place" ? "More Nearby Destinations" : "Other Nearby Local Services"}</h4>
          <div class="row g-4">${type === "place" ? nearbyPlacesHtml : nearbyBizHtml}</div>
        </section>
      `;

      // Bind interactive star picker & review form
      const picker = document.getElementById("starPicker");
      const ratingInput = document.getElementById("reviewRating");
      if (picker) {
        const btns = picker.querySelectorAll("button");
        btns.forEach((btn) => {
          btn.addEventListener("click", () => {
            const val = Number(btn.dataset.val);
            ratingInput.value = val;
            btns.forEach((b) => b.classList.toggle("active", Number(b.dataset.val) <= val));
          });
        });
      }

      const form = document.getElementById("reviewForm");
      if (form) {
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          try {
            const res = await STBP_API.addReview({
              target_type: type,
              target_id: id,
              rating: Number(ratingInput.value),
              title: document.getElementById("reviewTitle").value.trim(),
              comment: document.getElementById("reviewComment").value.trim(),
            });
            STBP_UI.toast(res.message, "success");
            loadAll();
          } catch (err) {
            STBP_UI.toast(err.message, "error");
          }
        });
      }
    } catch (err) {
      container.innerHTML = `
        <div class="bg-white rounded-4 border p-5 text-center">
          <i class="bi bi-exclamation-circle display-4 text-danger"></i>
          <h4 class="mt-3">Listing Not Found</h4>
          <p class="text-muted">${STBP_UI.esc(err.message)}</p>
          <a href="${type === "place" ? "places.html" : "businesses.html"}" class="btn btn-brand">Back to Listings</a>
        </div>`;
    }
  }

  loadAll();
});
