document.addEventListener("DOMContentLoaded", async () => {
  const user = await STBP_UI.renderLayout("contact");
  if (user) {
    document.getElementById("contactName").value = user.name || "";
    document.getElementById("contactEmail").value = user.email || "";
    document.getElementById("contactPhone").value = user.phone || "";
  }

  // Render FAQs
  const acc = document.getElementById("faqAccordion");
  const faqs = window.STBP_SEED.faqs || [];
  acc.innerHTML = faqs
    .map(
      (f, idx) => `
    <div class="accordion-item border rounded-3 mb-2 overflow-hidden">
      <h2 class="accordion-header">
        <button class="accordion-button ${idx === 0 ? "" : "collapsed"} fw-semibold" type="button"
                data-bs-toggle="collapse" data-bs-target="#faq${idx}">
          ${STBP_UI.esc(f.q)}
        </button>
      </h2>
      <div id="faq${idx}" class="accordion-collapse collapse ${idx === 0 ? "show" : ""}" data-bs-parent="#faqAccordion">
        <div class="accordion-body small text-muted">${STBP_UI.esc(f.a)}</div>
      </div>
    </div>`
    )
    .join("");

  // Contact form
  const form = document.getElementById("contactForm");
  const successBox = document.getElementById("contactSuccess");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    successBox.classList.add("d-none");
    try {
      const res = await STBP_API.sendContact({
        name: document.getElementById("contactName").value.trim(),
        email: document.getElementById("contactEmail").value.trim(),
        phone: document.getElementById("contactPhone").value.trim(),
        subject: document.getElementById("contactSubject").value,
        message: document.getElementById("contactMessage").value.trim(),
      });
      successBox.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i>${STBP_UI.esc(res.message)}`;
      successBox.classList.remove("d-none");
      form.reset();
      STBP_UI.toast(res.message, "success");
    } catch (err) {
      STBP_UI.toast(err.message, "error");
    }
  });
});
