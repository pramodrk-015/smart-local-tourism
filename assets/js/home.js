document.addEventListener("DOMContentLoaded", async () => {
  await STBP_UI.renderLayout("home");

  // Search form redirect
  const form = document.getElementById("homeSearchForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("homeSearchQuery").value.trim();
      const scope = document.getElementById("homeSearchScope").value;
      const area = document.getElementById("homeSearchArea").value;
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (area && area !== "All") params.set("area", area);

      if (scope === "places") {
        window.location.href = `places.html?${params.toString()}`;
      } else {
        params.set("category", scope);
        window.location.href = `businesses.html?${params.toString()}`;
      }
    });
  }

  try {
    const [places, businesses, reviews] = await Promise.all([
      STBP_API.getPlaces({}),
      STBP_API.getBusinesses({}),
      STBP_API.getReviews({ limit: 3 }),
    ]);

    // Stats strip
    const avg = reviews.length
      ? (reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length).toFixed(1)
      : "4.8";
    document.getElementById("statPlaces").textContent = `${places.length}+`;
    document.getElementById("statBusinesses").textContent = `${businesses.length}+`;
    document.getElementById("statRating").textContent = `${avg} ★`;

    // Featured destinations (top 6)
    const featuredPlaces = places.filter((p) => p.is_featured).slice(0, 6);
    const pGrid = document.getElementById("featuredPlacesGrid");
    pGrid.innerHTML = featuredPlaces.length
      ? featuredPlaces.map(STBP_UI.placeCard).join("")
      : `<div class="col-12 text-center text-muted py-4">No featured destinations available.</div>`;

    // Popular businesses (top 6)
    const popularBiz = businesses.filter((b) => b.is_popular).slice(0, 6);
    const bGrid = document.getElementById("popularBusinessesGrid");
    bGrid.innerHTML = popularBiz.length
      ? popularBiz.map(STBP_UI.businessCard).join("")
      : `<div class="col-12 text-center text-muted py-4">No businesses found.</div>`;

    // Reviews
    const rGrid = document.getElementById("homeReviewsGrid");
    rGrid.innerHTML = reviews
      .map(
        (r) => `
      <div class="col-md-4">
        <div class="review-card d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div class="d-flex align-items-center gap-2">
              <span class="avatar-pill">${STBP_UI.esc(r.avatar_initials || "T")}</span>
              <div>
                <div class="fw-bold small">${STBP_UI.esc(r.author_name)}</div>
                <div class="text-muted" style="font-size:0.75rem">${STBP_UI.esc(r.author_city || "Traveler")}</div>
              </div>
            </div>
            <div class="small">${STBP_UI.renderStars(r.rating)}</div>
          </div>
          ${r.title ? `<h6 class="mb-1">${STBP_UI.esc(r.title)}</h6>` : ""}
          <p class="small text-muted flex-grow-1 mb-3">"${STBP_UI.esc(r.comment)}"</p>
          <a href="${r.target_type === "place" ? "place-detail.html" : "business-detail.html"}?id=${r.target_id}"
             class="small fw-semibold text-success">
            <i class="bi bi-geo-alt me-1"></i>${STBP_UI.esc(r.target_name)}
          </a>
        </div>
      </div>`
      )
      .join("");
  } catch (err) {
    STBP_UI.toast(err.message || "Failed to load portal listings.", "error");
  }
});
