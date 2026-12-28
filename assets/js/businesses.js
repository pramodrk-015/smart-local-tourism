document.addEventListener("DOMContentLoaded", async () => {
  await STBP_UI.renderLayout("businesses");

  const params = new URLSearchParams(window.location.search);
  const state = {
    q: params.get("q") || "",
    category: params.get("category") || "All",
    area: params.get("area") || "All",
    max_price: params.get("max_price") || "",
    min_rating: params.get("min_rating") || "",
    sort: params.get("sort") || "rating",
  };

  const searchEl = document.getElementById("bizSearch");
  const areaEl = document.getElementById("bizArea");
  const priceEl = document.getElementById("bizMaxPrice");
  const ratingEl = document.getElementById("bizMinRating");
  const sortEl = document.getElementById("bizSort");
  const chips = document.querySelectorAll("#bizCategoryChips .category-chip");

  searchEl.value = state.q;
  areaEl.value = state.area;
  priceEl.value = state.max_price;
  ratingEl.value = state.min_rating;
  sortEl.value = state.sort;
  chips.forEach((c) => c.classList.toggle("active", c.dataset.cat === state.category));

  async function render() {
    try {
      const list = await STBP_API.getBusinesses(state);
      document.getElementById("bizResultCount").textContent =
        `Showing ${list.length} local business${list.length === 1 ? "" : "es"}`;

      const grid = document.getElementById("bizGrid");
      grid.innerHTML = list.length
        ? list.map(STBP_UI.businessCard).join("")
        : `<div class="col-12">
             <div class="bg-white rounded-4 border p-5 text-center">
               <i class="bi bi-shop display-4 text-muted"></i>
               <h5 class="mt-3">No local businesses matched your filters</h5>
               <p class="text-muted small">Try increasing your max price or switching categories.</p>
             </div>
           </div>`;
    } catch (err) {
      STBP_UI.toast(err.message || "Could not load businesses.", "error");
    }
  }

  let debounce;
  searchEl.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { state.q = searchEl.value.trim(); render(); }, 180);
  });
  areaEl.addEventListener("change", () => { state.area = areaEl.value; render(); });
  priceEl.addEventListener("change", () => { state.max_price = priceEl.value; render(); });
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

  document.getElementById("resetBizFilters").addEventListener("click", () => {
    state.q = ""; state.category = "All"; state.area = "All";
    state.max_price = ""; state.min_rating = ""; state.sort = "rating";
    searchEl.value = ""; areaEl.value = "All"; priceEl.value = "";
    ratingEl.value = ""; sortEl.value = "rating";
    chips.forEach((c) => c.classList.toggle("active", c.dataset.cat === "All"));
    render();
  });

  render();
});
