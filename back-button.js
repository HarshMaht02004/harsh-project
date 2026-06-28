// ============================================
// HARSH EMPIRE — Floating Back Button
// Drop this script + back-button.css into any
// sub-site to show a "Back to Harsh Empire" button.
// ============================================

(function () {
  // ── Config ──────────────────────────────────
  const HOME_URL = "https://harsh-empire.vercel.app/"; // ← update to your main site URL
  const LABEL    = "← The Harsh Empire";
  // ────────────────────────────────────────────

  // Inject CSS
  const link = document.createElement("link");
  link.rel  = "stylesheet";
  link.href = "back-button.css";
  document.head.appendChild(link);

  // Build button
  const btn = document.createElement("a");
  btn.href      = HOME_URL;
  btn.className = "he-back-btn";
  btn.setAttribute("aria-label", "Back to The Harsh Empire homepage");
  btn.innerHTML = `
    <span class="he-back-icon">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 3L5 8L10 13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
    <span class="he-back-label">${LABEL}</span>
  `;

  document.body.appendChild(btn);

  // Hide on scroll down, show on scroll up
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const currentY = window.scrollY;
    if (currentY > lastY && currentY > 120) {
      btn.classList.add("he-back-btn--hidden");
    } else {
      btn.classList.remove("he-back-btn--hidden");
    }
    lastY = currentY;
  }, { passive: true });
})();
