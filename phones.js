let activePhBrand = "All";
let activePhCond = "All";
let phSearch = "";

document.addEventListener("DOMContentLoaded", () => {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  updatePhCartBadge();
  renderPhonesPage();

  document.querySelectorAll(".ph-brand-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ph-brand-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePhBrand = btn.dataset.brand;
      renderPhonesPage();
    });
  });

  document.querySelectorAll(".ph-cond-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ph-cond-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePhCond = btn.dataset.cond;
      renderPhonesPage();
    });
  });

  const searchEl = document.getElementById("ph-search");
  if (searchEl) {
    searchEl.addEventListener("input", (e) => {
      phSearch = e.target.value.trim().toLowerCase();
      renderPhonesPage();
    });
  }

  window.addEventListener("pms:synced", () => {
    renderPhonesPage();
    updatePhCartBadge();
  });
  window.addEventListener("storage", () => {
    renderPhonesPage();
    updatePhCartBadge();
  });

  if (window.lucide) lucide.createIcons();
});

function showPhToast(text) {
  const el = document.getElementById("ph-toast");
  if (!el) return;
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(window.__phToast);
  window.__phToast = setTimeout(() => el.classList.add("hidden"), 2500);
}

function updatePhCartBadge() {
  if (!window.PMSStore) return;
  const count = PMSStore.getCart().reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById("ph-cart-count");
  if (badge) badge.textContent = count;
}

function addPhoneToCart(id) {
  if (!window.PMSStore) return;
  const phone = PMSStore.getPhones().find((p) => p.id === id);
  if (!phone) return;
  const cart = PMSStore.getCart();
  const existing = cart.find((i) => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: phone.id,
      name: phone.name,
      category: `${phone.brand} · ${phone.condition}`,
      price: Number(phone.price),
      qty: 1
    });
  }
  PMSStore.saveCart(cart);
  updatePhCartBadge();
  showPhToast(`Added "${phone.name}" to bag`);
}

function inquirePhoneWhatsApp(id) {
  if (!window.PMSStore) return;
  const phone = PMSStore.getPhones().find((p) => p.id === id);
  if (!phone) return;
  const settings = PMSStore.getSettings();
  const wa = (settings && settings.whatsapp) || "923365202011";
  const msg =
    `Assalam-o-Alaikum Punjab Mobile Shop,\n` +
    `*Mobile Phone Inquiry:* ${phone.name}\n` +
    `*Brand / Condition:* ${phone.brand} (${phone.condition})\n` +
    `*Price:* Rs. ${Number(phone.price).toLocaleString()}`;
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
}

function renderPhonesPage() {
  const grid = document.getElementById("phones-page-grid");
  if (!grid || !window.PMSStore) return;

  const list = PMSStore.getPhones().filter((ph) => {
    const matchBrand = activePhBrand === "All" || ph.brand === activePhBrand;
    const matchCond = activePhCond === "All" || ph.condition === activePhCond;
    const matchSearch =
      !phSearch ||
      ph.name.toLowerCase().includes(phSearch) ||
      ph.brand.toLowerCase().includes(phSearch) ||
      (ph.specs || "").toLowerCase().includes(phSearch);
    return matchBrand && matchCond && matchSearch;
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-16 text-center text-slate-500 text-sm">No mobile phones match your filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((ph) => {
      const stock = Number(ph.stock || 0);
      const outOfStock = stock <= 0;
      const condClass = ph.condition === "Brand New" ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800";

      const imgs = ph.images && ph.images.length ? ph.images : ph.image ? [ph.image] : [];
      const mainImg = imgs[0] || "";
      const thumbsHtml =
        imgs.length > 1
          ? `<div class="flex items-center gap-1.5 mb-3 overflow-x-auto">${imgs
              .map(
                (u, i) =>
                  `<button type="button" onclick="document.getElementById('ph-img-${ph.id}').src='${u}'" class="w-10 h-10 rounded-lg border ${i === 0 ? "border-blue-400" : "border-slate-200"} bg-slate-50 p-0.5 shrink-0 overflow-hidden"><img src="${u}" alt="" class="w-full h-full object-contain" /></button>`
              )
              .join("")}</div>`
          : "";

      return `
      <div class="card p-6 flex flex-col justify-between bg-white">
        <div>
          ${
            mainImg
              ? `<div class="mb-3 rounded-2xl bg-slate-50 border border-slate-100 p-3 flex items-center justify-center h-44 overflow-hidden"><img id="ph-img-${ph.id}" src="${mainImg}" alt="${ph.name}" class="max-h-full max-w-full object-contain" /></div>${thumbsHtml}`
              : ""
          }
          <div class="flex items-start justify-between gap-2 mb-4">
            ${
              mainImg
                ? ""
                : `<span class="icon-tile w-12 h-12 bg-blue-50 text-blue-600 shrink-0"><i data-lucide="smartphone" class="w-6 h-6"></i></span>`
            }
            <div class="flex flex-wrap items-center justify-end gap-1.5 ${mainImg ? "w-full" : ""}">
              <span class="px-2.5 py-0.5 rounded-full ${condClass} text-[11px] font-bold">${ph.condition}</span>
              ${ph.badge ? `<span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">${ph.badge}</span>` : ""}
            </div>
          </div>
          <div class="text-[11px] font-bold uppercase tracking-wider text-blue-700 mb-1">${ph.brand}</div>
          <h3 class="font-display font-bold text-lg text-ink leading-snug">${ph.name}</h3>
          <p class="text-xs text-slate-600 mt-2 leading-relaxed">${ph.specs || ""}</p>
          <div class="text-xs text-slate-500 mt-3 flex items-center justify-between">
            <span class="flex items-center gap-1.5"><i data-lucide="shield-check" class="w-3.5 h-3.5 text-emerald-600"></i> ${ph.warranty || "Shop Warranty"}</span>
            <span class="font-bold ${outOfStock ? "text-rose-600" : "text-emerald-700"}">${outOfStock ? "Out of Stock" : `${stock} in stock`}</span>
          </div>
        </div>

        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div class="text-[11px] text-slate-400 font-semibold">Price</div>
            <div class="font-display text-2xl font-extrabold text-ink">Rs. ${Number(ph.price).toLocaleString()}</div>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="inquirePhoneWhatsApp(${ph.id})" class="btn h-10 px-3 text-xs bg-slate-100 hover:bg-slate-200 text-ink" title="Inquire on WhatsApp">
              <i data-lucide="message-circle" class="w-4 h-4"></i>
            </button>
            <button onclick="addPhoneToCart(${ph.id})" ${outOfStock ? "disabled" : ""} class="btn btn-acc h-10 px-4 text-xs ${outOfStock ? "opacity-50 cursor-not-allowed" : ""}">
              <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i> ${outOfStock ? "Sold Out" : "Order"}
            </button>
          </div>
        </div>
      </div>`;
    })
    .join("");

  if (window.lucide) lucide.createIcons();
}
