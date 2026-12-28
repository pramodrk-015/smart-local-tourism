document.addEventListener("DOMContentLoaded", async () => {
  await STBP_UI.renderLayout("places");

  const params = new URLSearchParams(window.location.search);
  const state = {
    q: params.get("q") || "",
    category: params.get("category") || "All",
    area: params.get("area") || "All",
    max_fee: params.get("max_fee") || "",
    min_rating: params.get("min_rating") || "",
    sort: params.get("sort") || "rating",
  };

  const searchEl = document.getElementById("placeSearch");
  const areaEl = document.getElementById("placeArea");
  const feeEl = document.getElementById("placeMaxFee");
  const ratingEl = document.getElementById("placeMinRating");
  const sortEl = document.getElementById("placeSort");
  const chips = document.querySelectorAll("#placeCategoryChips .category-chip");

  searchEl.value = state.q;
  areaEl.value = state.area;
  feeEl.value = state.max_fee;
  ratingEl.value = state.min_rating;
  sortEl.value = state.sort;
  chips.forEach((c) => c.classList.toggle("active", c.dataset.cat === state.category));

  async function render() {
    try {
      const places = await STBP_API.getPlaces(state);
      document.getElementById("placesResultCount").textContent =
        `Showing ${places.length} destination${places.length === 1 ? "" : "s"}`;

      const grid = document.getElementById("placesGrid");
      grid.innerHTML = places.length
        ? places.map(STBP_UI.placeCard).join("")
        : `<div class="col-12">
             <div class="bg-white rounded-4 border p-5 text-center">
               <i class="bi bi-compass display-4 text-muted"></i>
               <h5 class="mt-3">No destinations matched your filters</h5>
               <p class="text-muted small">Try clearing your search or choosing a different category or fee range.</p>
             </div>
           </div>`;

      // Map selector buttons
      const mapBtns = document.getElementById("mapQuickBtns");
      const iframe = document.getElementById("placesMapIframe");
      const extLink = document.getElementById("openMapExternal");
      if (places.length) {
        mapBtns.innerHTML = places
          .slice(0, 8)
          .map(
            (p, idx) =>
              `<button type="button" class="category-chip ${idx === 0 ? "active" : ""}" data-lat="${p.latitude}" data-lng="${p.longitude}" data-name="${STBP_UI.esc(p.name)}">
                 <i class="bi bi-pin-map me-1"></i>${STBP_UI.esc(p.name)}
               </button>`
          )
          .join("");
        const first = places[0];
        iframe.src = STBP_UI.mapsEmbedUrl(first.latitude, first.longitude, first.name);
        extLink.href = STBP_UI.mapsLinkUrl(first.latitude, first.longitude, first.name);

        mapBtns.querySelectorAll("button").forEach((btn) => {
          btn.addEventListener("click", () => {
            mapBtns.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            iframe.src = STBP_UI.mapsEmbedUrl(btn.dataset.lat, btn.dataset.lng, btn.dataset.name);
            extLink.href = STBP_UI.mapsLinkUrl(btn.dataset.lat, btn.dataset.lng, btn.dataset.name);
          });
        });
      }
    } catch (err) {
      STBP_UI.toast(err.message || "Could not load tourist places.", "error");
    }
  }

  let debounce;
  searchEl.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      state.q = searchEl.value.trim();
      render();
    }, 180);
  });
  areaEl.addEventListener("change", () => { state.area = areaEl.value; render(); });
  feeEl.addEventListener("change", () => { state.max_fee = feeEl.value; render(); });
  ratingEl.addEventListener("change", () => { state.min_rating = ratingEl.value; render(); });
  sortEl.addEventListener("change", () => { state.sort = sortEl.value; render(); });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.category = chip.dataset.cat;
      render();
    });
  });

  document.getElementById("resetPlaceFilters").addEventListener("click", () => {
    state.q = ""; state.category = "All"; state.area = "All";
    state.max_fee = ""; state.min_rating = ""; state.sort = "rating";
    searchEl.value = ""; areaEl.value = "All"; feeEl.value = "";
    ratingEl.value = ""; sortEl.value = "rating";
    chips.forEach((c) => c.classList.toggle("active", c.dataset.cat === "All"));
    render();
  });

  render();
});
