// ===========================================
// PORTFOLIO SPLIT STUDIO — standalone module
// (adapted from Fiscal Forum's allocation engine)
// ===========================================

(function () {
  const els = {
    allocationForm: document.getElementById("allocationForm"),
    allocationPie: document.getElementById("allocationPie"),
    allocationLegend: document.getElementById("allocationLegend"),
    riskAppetite: document.getElementById("riskAppetite"),
    investmentExperience: document.getElementById("investmentExperience"),
    investmentHorizon: document.getElementById("investmentHorizon"),
    financialGoal: document.getElementById("financialGoal"),
    monthlySurplus: document.getElementById("monthlySurplus"),
    incomeStability: document.getElementById("incomeStability"),
    protectionRequirement: document.getElementById("protectionRequirement")
  };

  if (!els.allocationForm) return; // section not present on this page

  const allocationProducts = [
    { key: "equity", label: "EQUITY", color: "#22c55e" },
    { key: "mutualFund", label: "MUTUAL FUND", color: "#2563eb" },
    { key: "fo", label: "F&O", color: "#ef4444" },
    { key: "mtf", label: "MTF", color: "#f97316" },
    { key: "ipo", label: "IPO", color: "#a855f7" },
    { key: "bonds", label: "BONDS", color: "#facc15" },
    { key: "commodities", label: "COMMODITIES", color: "#14b8a6" }
  ];

  const allocationLinkTargets = {};

  const previousValues = {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function addAllocation(weights, changes) {
    Object.entries(changes).forEach(([key, value]) => {
      weights[key] = Math.max(0, (weights[key] || 0) + value);
    });
  }

  function normalizeAllocation(weights) {
    const total = allocationProducts.reduce((sum, product) => sum + Math.max(0, weights[product.key] || 0), 0) || 1;
    const rounded = allocationProducts.map(product => ({
      ...product,
      value: Math.max(0, Math.round(((weights[product.key] || 0) / total) * 100))
    }));
    let drift = 100 - rounded.reduce((sum, item) => sum + item.value, 0);

    while (drift !== 0) {
      const target = rounded.reduce((best, item) => item.value > best.value ? item : best, rounded[0]);
      target.value += drift > 0 ? 1 : -1;
      drift += drift > 0 ? -1 : 1;
    }

    return rounded;
  }

  function getPiePoint(cx, cy, rx, ry, angle) {
    const radians = (angle - 90) * Math.PI / 180;
    return {
      x: cx + Math.cos(radians) * rx,
      y: cy + Math.sin(radians) * ry
    };
  }

  function getSlicePath(cx, cy, rx, ry, startAngle, endAngle) {
    const start = getPiePoint(cx, cy, rx, ry, startAngle);
    const end = getPiePoint(cx, cy, rx, ry, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${rx} ${ry} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
  }

  function shadeColor(hex, amount) {
    const value = hex.replace("#", "");
    const number = parseInt(value, 16);
    const r = clamp((number >> 16) + amount, 0, 255);
    const g = clamp(((number >> 8) & 255) + amount, 0, 255);
    const b = clamp((number & 255) + amount, 0, 255);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function renderPieSvg(allocation) {
    const cx = 310;
    const cy = 300;
    const r = 220;
    let angle = 0;
    const slices = allocation.map(item => {
      const startAngle = angle;
      const endAngle = angle + item.value * 3.6;
      const midAngle = (startAngle + endAngle) / 2;
      angle = endAngle;
      return { ...item, startAngle, endAngle, midAngle };
    });
    const visibleSlices = slices.filter(item => item.value > 0);

    const gradientDefs = visibleSlices.map(item => {
      const id = `pieGradient-${item.key}`;
      return `
        <linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${shadeColor(item.color, 22)}"></stop>
          <stop offset="100%" stop-color="${shadeColor(item.color, -14)}"></stop>
        </linearGradient>
      `;
    }).join("");

    const segments = visibleSlices.map(item => {
      const labelWidth = Math.max(110, Math.min(190, item.label.length * 9 + 52));
      const labelX = cx - labelWidth / 2;
      const labelY = cy - r - 64;
      const safeLabel = escapeHtml(item.label);
      const safeValue = escapeHtml(`${item.value}%`);
      const radians = (item.midAngle - 90) * Math.PI / 180;
      const ex = Math.cos(radians);
      const ey = Math.sin(radians);

      return `
        <g class="pie-segment" data-key="${item.key}" tabindex="0" role="listitem" aria-label="${safeLabel} ${safeValue}" style="--ex:${ex.toFixed(3)}; --ey:${ey.toFixed(3)};">
          <title>${safeLabel} ${safeValue}</title>
          <path class="pie-slice" d="${getSlicePath(cx, cy, r, r, item.startAngle, item.endAngle)}" fill="url(#pieGradient-${item.key})"></path>
          <g class="pie-hover-label">
            <rect x="${labelX}" y="${labelY}" width="${labelWidth}" height="40" rx="8"></rect>
            <text x="${labelX + labelWidth / 2}" y="${labelY + 27}" text-anchor="middle"><tspan class="pie-hover-pct">${safeValue}</tspan> <tspan class="pie-hover-name">${safeLabel}</tspan></text>
          </g>
        </g>
      `;
    }).join("");

    return `
      <svg class="allocation-pie-svg is-refreshing" viewBox="0 0 620 600" role="img" aria-label="Recommended allocation pie chart">
        <defs>${gradientDefs}</defs>
        <ellipse class="pie-shadow" cx="${cx}" cy="${cy + r + 14}" rx="${r * 0.86}" ry="14"></ellipse>
        <g class="pie-segments" role="list">${segments}</g>
      </svg>
    `;
  }

  function calculateAllocation() {
    const weights = {
      equity: 24,
      mutualFund: 30,
      fo: 3,
      mtf: 3,
      ipo: 6,
      bonds: 24,
      commodities: 10
    };

    const risk = els.riskAppetite?.value;
    const experience = els.investmentExperience?.value;
    const horizon = els.investmentHorizon?.value;
    const goal = els.financialGoal?.value;
    const surplus = els.monthlySurplus?.value;
    const income = els.incomeStability?.value;
    const protection = els.protectionRequirement?.value;

    if (risk === "Low Risk") addAllocation(weights, { bonds: 18, mutualFund: 8, commodities: 4, equity: -12, fo: -5, mtf: -5, ipo: -4 });
    if (risk === "Moderate Risk") addAllocation(weights, { equity: 5, mutualFund: 7, bonds: -4, fo: -2, mtf: -1 });
    if (risk === "High Risk") addAllocation(weights, { equity: 16, fo: 8, mtf: 7, ipo: 5, bonds: -18, mutualFund: -5 });

    if (experience === "Beginner") addAllocation(weights, { mutualFund: 14, bonds: 8, fo: -6, mtf: -6, ipo: -3, equity: -4 });
    if (experience === "Intermediate") addAllocation(weights, { equity: 5, ipo: 2, mutualFund: 3, bonds: -4 });
    if (experience === "Advanced") addAllocation(weights, { equity: 7, fo: 7, mtf: 6, ipo: 3, bonds: -10 });

    if (horizon === "< 1 Year") addAllocation(weights, { bonds: 26, commodities: 5, mutualFund: 4, equity: -12, fo: -7, mtf: -7, ipo: -6 });
    if (horizon === "1–3 Years") addAllocation(weights, { bonds: 12, mutualFund: 8, commodities: 3, equity: -6, fo: -4, mtf: -4 });
    if (horizon === "3–5 Years") addAllocation(weights, { equity: 7, mutualFund: 8, ipo: 2, bonds: -6 });
    if (horizon === "5+ Years") addAllocation(weights, { equity: 13, mutualFund: 8, ipo: 4, bonds: -12 });

    if (goal === "Wealth Creation") addAllocation(weights, { equity: 12, mutualFund: 8, ipo: 4, bonds: -10 });
    if (goal === "Retirement") addAllocation(weights, { mutualFund: 14, bonds: 12, equity: -4, fo: -5, mtf: -5, ipo: -3 });
    if (goal === "Child Education") addAllocation(weights, { mutualFund: 15, bonds: 10, equity: -4, fo: -5, mtf: -5 });
    if (goal === "Home Purchase") addAllocation(weights, { bonds: 16, mutualFund: 8, commodities: 3, fo: -6, mtf: -6, ipo: -3 });
    if (goal === "Passive Income") addAllocation(weights, { bonds: 20, mutualFund: 6, commodities: 4, equity: -6, fo: -5, mtf: -5 });
    if (goal === "Capital Preservation") addAllocation(weights, { bonds: 30, commodities: 6, mutualFund: 5, equity: -14, fo: -7, mtf: -7, ipo: -5 });
    if (goal === "Trading Income") addAllocation(weights, { fo: 16, mtf: 12, equity: 9, mutualFund: -8, bonds: -15, commodities: -3 });

    if (surplus === "Below ₹5,000") addAllocation(weights, { mutualFund: 16, bonds: 8, fo: -5, mtf: -5, ipo: -3, equity: -4 });
    if (surplus === "₹25,000–₹1 Lakh") addAllocation(weights, { equity: 6, ipo: 3, commodities: 2, bonds: -4 });
    if (surplus === "₹1 Lakh+") addAllocation(weights, { equity: 8, fo: 4, mtf: 5, ipo: 4, commodities: 3, bonds: -9 });

    if (income === "Salaried") addAllocation(weights, { mutualFund: 6, bonds: 6, fo: -3, mtf: -3 });
    if (income === "Self-employed") addAllocation(weights, { bonds: 8, commodities: 3, fo: -3, mtf: -2, ipo: -2 });
    if (income === "Business Owner") addAllocation(weights, { equity: 6, mtf: 4, ipo: 3, bonds: -5 });
    if (income === "Freelancer") addAllocation(weights, { bonds: 12, mutualFund: 5, commodities: 3, fo: -5, mtf: -4, ipo: -3 });

    if (protection === "High") addAllocation(weights, { bonds: 10, mutualFund: 5, fo: -4, mtf: -4, ipo: -2 });
    if (protection === "Medium") addAllocation(weights, { mutualFund: 4, bonds: 3, fo: -2, mtf: -1 });
    if (protection === "Low") addAllocation(weights, { equity: 5, fo: 3, mtf: 3, ipo: 2, bonds: -6 });

    return normalizeAllocation(weights);
  }

  function animateLegendCounts(allocation) {
    const rows = Array.from(els.allocationLegend.querySelectorAll("tr"));
    rows.forEach(row => {
      const key = row.dataset.key;
      const cell = row.querySelector(".allocation-percent");
      const target = allocation.find(item => item.key === key)?.value ?? 0;
      const start = previousValues[key] ?? target;
      if (!cell) return;
      if (prefersReducedMotion || start === target) {
        cell.textContent = `${target}%`;
        return;
      }
      const duration = 420;
      const startTime = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        cell.textContent = `${current}%`;
        if (progress < 1) requestAnimationFrame(step);
        else cell.textContent = `${target}%`;
      }
      requestAnimationFrame(step);
    });
    allocation.forEach(item => { previousValues[item.key] = item.value; });
  }

  function renderAllocation() {
    if (!els.allocationPie || !els.allocationLegend) return;
    const allocation = calculateAllocation();
    els.allocationPie.innerHTML = renderPieSvg(allocation);
    els.allocationPie.setAttribute(
      "aria-label",
      `Recommended split: ${allocation.map(item => `${item.label} ${item.value}%`).join(", ")}`
    );
    els.allocationLegend.innerHTML = allocation.map(item => {
      const target = allocationLinkTargets[item.key] || "";
      const linkAttrs = target
        ? ` class="allocation-link-row" tabindex="0" role="link" data-target="${target}"`
        : "";
      return `
      <tr data-key="${item.key}"${linkAttrs} aria-label="Open ${item.label} website">
        <td>
          <span class="allocation-swatch" style="background:${item.color}; color:${item.color}"></span>
          <span>${item.label}</span>
        </td>
        <td class="allocation-percent">${item.value}%</td>
      </tr>
    `;
    }).join("");
    animateLegendCounts(allocation);
    wirePieInteractivity();
  }

  function wirePieInteractivity() {
    const svgRoot = els.allocationPie.querySelector(".allocation-pie-svg");
    if (!svgRoot) return;
    const wrap = els.allocationPie.closest(".allocation-pie-wrap");
    const segments = Array.from(svgRoot.querySelectorAll(".pie-segment"));
    const rows = Array.from(els.allocationLegend.querySelectorAll("tr"));

    function setActive(key) {
      segments.forEach(seg => seg.classList.toggle("is-active", seg.dataset.key === key));
      rows.forEach(row => row.classList.toggle("is-active", row.dataset.key === key));
      svgRoot.classList.toggle("has-active", Boolean(key));
      wrap?.classList.toggle("is-hot", Boolean(key));
    }

    segments.forEach(seg => {
      const key = seg.dataset.key;
      seg.addEventListener("mouseenter", () => setActive(key));
      seg.addEventListener("focus", () => setActive(key));
      seg.addEventListener("mouseleave", () => setActive(null));
      seg.addEventListener("blur", () => setActive(null));
      seg.addEventListener("click", () => openAllocationTarget({ dataset: { target: allocationLinkTargets[key] } }));
    });

    rows.forEach(row => {
      const key = row.dataset.key;
      row.addEventListener("mouseenter", () => setActive(key));
      row.addEventListener("mouseleave", () => setActive(null));
    });
  }

  function openAllocationTarget(row) {
    const target = row?.dataset?.target;
    if (!target) return;
    window.location.href = target;
  }

  [els.riskAppetite, els.investmentExperience, els.investmentHorizon, els.financialGoal, els.monthlySurplus, els.incomeStability, els.protectionRequirement]
    .filter(Boolean)
    .forEach(input => {
      input.addEventListener("change", renderAllocation);
    });

  els.allocationLegend?.addEventListener("click", event => {
    openAllocationTarget(event.target.closest("[data-target]"));
  });

  els.allocationLegend?.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = event.target.closest("[data-target]");
    if (!row) return;
    event.preventDefault();
    openAllocationTarget(row);
  });

  renderAllocation();
})();
