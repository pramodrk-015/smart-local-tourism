document.addEventListener("DOMContentLoaded", async () => {
  const user = await STBP_UI.renderLayout("booking");
  const params = new URLSearchParams(window.location.search);

  const authAlert = document.getElementById("bookingAuthAlert");
  if (!user) {
    authAlert.innerHTML = `
      <div class="alert alert-info rounded-4 d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 shadow-sm">
        <div><i class="bi bi-info-circle-fill me-2"></i><strong>Tip:</strong> Sign in first so your booking is linked directly to your Booking History (demo: <code>aarav@example.com</code> / <code>password</code>).</div>
        <a href="login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}" class="btn btn-brand btn-sm">Login / Register</a>
      </div>`;
  } else {
    document.getElementById("guestName").value = user.name || "";
    document.getElementById("guestEmail").value = user.email || "";
    document.getElementById("guestPhone").value = user.phone || "";
  }

  // Default booking date = tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateInput = document.getElementById("bookingDate");
  dateInput.min = new Date().toISOString().slice(0, 10);
  dateInput.value = tomorrow.toISOString().slice(0, 10);

  const [places, businesses] = await Promise.all([
    STBP_API.getPlaces({}),
    STBP_API.getBusinesses({}),
  ]);

  const typeSel = document.getElementById("bookingType");
  const itemSel = document.getElementById("bookingItem");
  const visitorsEl = document.getElementById("bookingVisitors");
  const unitsEl = document.getElementById("bookingUnits");
  const unitsWrap = document.getElementById("unitsFieldWrap");
  const unitsLabel = document.getElementById("unitsLabel");

  const initType = params.get("type") === "place" ? "place" : "business";
  const initId = Number(params.get("id") || 0);
  typeSel.value = initType;

  function populateItems(selectedId = 0) {
    const isPlace = typeSel.value === "place";
    const list = isPlace ? places : businesses;
    itemSel.innerHTML = list
      .map((x) => {
        const priceTxt = isPlace ? (x.entry_fee > 0 ? `₹${x.entry_fee}` : "Free") : `₹${x.price}`;
        return `<option value="${x.id}" ${Number(x.id) === selectedId ? "selected" : ""}>${STBP_UI.esc(x.name)} (${priceTxt})</option>`;
      })
      .join("");
    updateSummary();
  }

  function updateSummary() {
    const isPlace = typeSel.value === "place";
    const list = isPlace ? places : businesses;
    const item = list.find((x) => Number(x.id) === Number(itemSel.value)) || list[0];
    if (!item) return;

    const visitors = Math.max(1, Number(visitorsEl.value || 1));
    const units = Math.max(1, Number(unitsEl.value || 1));
    const unitPrice = isPlace ? Number(item.entry_fee) : Number(item.price);
    const priceUnit = isPlace ? "per visitor" : (item.price_unit || "per unit");
    const isPerPerson = isPlace || /person|seat/i.test(priceUnit);

    unitsWrap.style.display = isPerPerson ? "none" : "block";
    if (!isPerPerson) {
      unitsLabel.textContent = /night/i.test(priceUnit)
        ? "Number of Nights *"
        : /day/i.test(priceUnit)
        ? "Number of Days *"
        : "Packages / Sessions *";
    }

    const subtotal = isPerPerson ? unitPrice * visitors : unitPrice * units;
    const tax = Math.round(subtotal * 0.12 * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;

    document.getElementById("summaryImg").src = item.image_url;
    document.getElementById("summaryCategory").textContent = item.category;
    document.getElementById("summaryName").textContent = item.name;
    document.getElementById("summaryLocation").innerHTML = `<i class="bi bi-geo-alt-fill text-primary me-1"></i>${STBP_UI.esc(item.location)}`;
    document.getElementById("summaryRate").textContent = unitPrice > 0 ? `${STBP_UI.formatINR(unitPrice)} (${priceUnit})` : "Free Entry";
    document.getElementById("summaryCalcLabel").textContent = isPerPerson
      ? `Subtotal (${visitors} visitor${visitors > 1 ? "s" : ""})`
      : `Subtotal (${units} × ${priceUnit.replace(/^per\s+/i, "")})`;
    document.getElementById("summarySubtotal").textContent = STBP_UI.formatINRStrict(subtotal);
    document.getElementById("summaryTax").textContent = STBP_UI.formatINRStrict(tax);
    document.getElementById("summaryTotal").textContent = STBP_UI.formatINRStrict(total);
  }

  typeSel.addEventListener("change", () => populateItems(0));
  itemSel.addEventListener("change", updateSummary);
  visitorsEl.addEventListener("input", updateSummary);
  unitsEl.addEventListener("input", updateSummary);

  populateItems(initId);

  document.getElementById("bookingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!user) {
      STBP_UI.toast("Please sign in first to confirm your booking.", "info");
      setTimeout(() => {
        window.location.href = `login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }, 650);
      return;
    }

    const payload = {
      item_type: typeSel.value,
      item_id: Number(itemSel.value),
      booking_date: dateInput.value,
      booking_time: document.getElementById("bookingTime").value,
      visitors: Number(visitorsEl.value),
      nights_or_units: Number(unitsEl.value),
      guest_name: document.getElementById("guestName").value.trim(),
      guest_email: document.getElementById("guestEmail").value.trim(),
      guest_phone: document.getElementById("guestPhone").value.trim(),
      special_requests: document.getElementById("specialRequests").value.trim(),
    };

    if (!payload.booking_date || !payload.guest_name || !payload.guest_email || !payload.guest_phone) {
      STBP_UI.toast("Please fill in all required booking fields.", "error");
      return;
    }

    const btn = document.getElementById("confirmBookingBtn");
    btn.disabled = true;
    try {
      const res = await STBP_API.createBooking(payload);
      const b = res.booking;
      document.getElementById("bookingReceiptBody").innerHTML = `
        <div class="d-flex justify-content-between mb-1"><strong>Reference:</strong><span class="text-success fw-bold">${STBP_UI.esc(b.booking_ref)}</span></div>
        <div class="d-flex justify-content-between mb-1"><strong>Listing:</strong><span>${STBP_UI.esc(b.item_name)}</span></div>
        <div class="d-flex justify-content-between mb-1"><strong>Date &amp; Time:</strong><span>${STBP_UI.esc(b.booking_date)} at ${STBP_UI.esc(b.booking_time)}</span></div>
        <div class="d-flex justify-content-between mb-1"><strong>Visitors:</strong><span>${b.visitors}</span></div>
        <div class="d-flex justify-content-between mb-1"><strong>Status:</strong><span class="status-badge status-Confirmed">${STBP_UI.esc(b.status)}</span></div>
        <hr class="my-2">
        <div class="d-flex justify-content-between fs-6"><strong>Total Amount:</strong><strong class="text-success">${STBP_UI.formatINRStrict(b.total_price)}</strong></div>
      `;
      const modal = new bootstrap.Modal(document.getElementById("bookingSuccessModal"));
      modal.show();
      STBP_UI.toast(res.message, "success");
    } catch (err) {
      STBP_UI.toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });
});
