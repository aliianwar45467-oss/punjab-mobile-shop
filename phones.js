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

function selectPhoneThumb(id, url, btnEl) {
  const img = document.getElementById(`ph-img-${id}`);
  if (img) img.src = url;
  if (btnEl && btnEl.parentElement) {
    btnEl.parentElement.querySelectorAll("button").forEach((b) => {
      b.classList.remove("border-ink", "ring-2", "ring-ink/15");
      b.classList.add("border-slate-200");
    });
    btnEl.classList.remove("border-slate-200");
    btnEl.classList.add("border-ink", "ring-2", "ring-ink/15");
  }
}

function openPhQuickView(id) {
  if (!window.PMSStore) return;
  const ph = PMSStore.getPhones().find((x) => x.id === id);
  const modal = document.getElementById("ph-quickview-modal");
  const body = document.getElementById("ph-qv-body");
  if (!ph || !modal || !body) return;

  const imgs = ph.images && ph.images.length ? ph.images : ph.image ? [ph.image] : [];
  const mainImg = imgs[0] || "";
  const stock = Number(ph.stock || 0);
  const outOfStock = stock <= 0;
  const condClass = ph.condition === "Brand New" ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800";

  const galleryHtml = mainImg
    ? `
      <div class="bg-slate-50 flex flex-col justify-between p-4 sm:p-5">
        <div class="aspect-square w-full rounded-2xl overflow-hidden bg-white border border-slate-100 flex items-center justify-center">
          <img id="ph-qv-main-img" src="${mainImg}" alt="${ph.name}" class="w-full h-full object-cover" />
        </div>
        ${
          imgs.length > 1
            ? `<div class="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                ${imgs
                  .map(
                    (u, i) => `
                  <button type="button" onclick="document.getElementById('ph-qv-main-img').src='${u}';this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('border-ink','ring-2','ring-ink/15'));this.classList.add('border-ink','ring-2','ring-ink/15')" class="w-16 h-16 rounded-xl border-2 ${i === 0 ? "border-ink ring-2 ring-ink/15" : "border-slate-200"} bg-white overflow-hidden shrink-0 transition">
                    <img src="${u}" alt="" class="w-full h-full object-cover" />
                  </button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>`
    : `<div class="bg-blue-50/70 flex items-center justify-center min-h-[280px]">
         <span class="icon-tile w-24 h-24 bg-white text-blue-600 shadow-sm">
           <i data-lucide="smartphone" class="w-12 h-12"></i>
         </span>
       </div>`;

  body.innerHTML = `
    ${galleryHtml}
    <div class="p-6 sm:p-7 flex flex-col justify-between">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2 pr-8">
          <span class="text-[11px] font-bold uppercase tracking-wider text-blue-700">${ph.brand}</span>
          <span class="px-2.5 py-0.5 rounded-full ${condClass} text-[11px] font-bold">${ph.condition}</span>
          ${ph.badge ? `<span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">${ph.badge}</span>` : ""}
        </div>
        <h2 class="font-display font-extrabold text-2xl text-ink leading-snug">${ph.name}</h2>
        <div class="font-display text-3xl font-extrabold text-ink">Rs. ${Number(ph.price).toLocaleString()}</div>
        ${ph.specs ? `<p class="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">${ph.specs}</p>` : ""}
        <div class="text-xs text-slate-600 flex items-center justify-between pt-2 border-t border-slate-100">
          <span class="flex items-center gap-1.5"><i data-lucide="shield-check" class="w-4 h-4 text-emerald-600 shrink-0"></i> ${ph.warranty || "Shop Warranty"}</span>
          <span class="font-bold ${outOfStock ? "text-rose-600" : "text-emerald-700"}">${outOfStock ? "Out of Stock" : `${stock} in stock`}</span>
        </div>
        <div class="text-xs text-slate-600 flex items-center gap-2">
          <i data-lucide="truck" class="w-4 h-4 text-sky-600 shrink-0"></i>
          <span>Shop Pickup (Free) or Cash on Delivery across Pakistan</span>
        </div>
      </div>

      <div class="space-y-2.5 mt-6 pt-4 border-t border-slate-100">
        <button onclick="addPhoneToCart(${ph.id});closePhQuickView()" ${outOfStock ? "disabled" : ""} class="btn btn-acc w-full h-12 text-sm justify-center ${outOfStock ? "opacity-50 cursor-not-allowed" : ""}">
          <i data-lucide="shopping-bag" class="w-4 h-4"></i> ${outOfStock ? "Sold Out" : "Order Now"}
        </button>
        <button onclick="inquirePhoneWhatsApp(${ph.id})" class="btn w-full h-11 text-xs bg-[#25d366] hover:bg-[#1fbd5a] text-ink justify-center">
          <i data-lucide="message-circle" class="w-4 h-4"></i> Inquire on WhatsApp
        </button>
      </div>
    </div>`;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  if (window.lucide) lucide.createIcons();
}

function closePhQuickView() {
  const modal = document.getElementById("ph-quickview-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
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
      const condClass = ph.condition === "Brand New" ? "bg-emerald-600 text-white" : "bg-sky-600 text-white";

      const imgs = ph.images && ph.images.length ? ph.images : ph.image ? [ph.image] : [];
      const mainImg = imgs[0] || "";
      const thumbsHtml =
        imgs.length > 1
          ? `<div class="flex items-center gap-1.5 px-4 pt-3 overflow-x-auto">${imgs
              .map(
                (u, i) =>
                  `<button type="button" onclick="selectPhoneThumb(${ph.id}, '${u}', this)" class="w-11 h-11 rounded-lg border-2 ${i === 0 ? "border-ink ring-2 ring-ink/15" : "border-slate-200"} bg-slate-50 shrink-0 overflow-hidden transition"><img src="${u}" alt="" class="w-full h-full object-cover" /></button>`
              )
              .join("")}</div>`
          : "";

      const mediaHtml = mainImg
        ? `<div onclick="openPhQuickView(${ph.id})" class="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer group">
             <img id="ph-img-${ph.id}" src="${mainImg}" alt="${ph.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
             <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
               <span class="px-2.5 py-1 rounded-full ${condClass} text-[10px] font-extrabold shadow-sm">${ph.condition}</span>
               ${ph.badge ? `<span class="px-2.5 py-1 rounded-full bg-white/95 text-ink text-[10px] font-extrabold shadow-sm">${ph.badge}</span>` : ""}
             </div>
             <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full ${outOfStock ? "bg-rose-600 text-white" : "bg-ink/80 text-white"} text-[10px] font-bold shadow-sm">${outOfStock ? "Sold Out" : `${stock} in stock`}</span>
             <span class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-ink/75 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1 backdrop-blur-sm">
               <i data-lucide="zoom-in" class="w-3 h-3"></i> Quick View
             </span>
           </div>${thumbsHtml}`
        : `<div onclick="openPhQuickView(${ph.id})" class="relative w-full aspect-[4/3] bg-blue-50/70 flex items-center justify-center cursor-pointer">
             <i data-lucide="smartphone" class="w-16 h-16 text-blue-600"></i>
             <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
               <span class="px-2.5 py-1 rounded-full ${condClass} text-[10px] font-extrabold shadow-sm">${ph.condition}</span>
               ${ph.badge ? `<span class="px-2.5 py-1 rounded-full bg-white/95 text-ink text-[10px] font-extrabold shadow-sm">${ph.badge}</span>` : ""}
             </div>
             <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full ${outOfStock ? "bg-rose-600 text-white" : "bg-ink/80 text-white"} text-[10px] font-bold shadow-sm">${outOfStock ? "Sold Out" : `${stock} in stock`}</span>
           </div>`;

      return `
      <div class="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between">
        <div>
          ${mediaHtml}
          <div class="p-5 pb-3">
            <div class="text-[11px] font-bold uppercase tracking-wider text-blue-700 mb-1">${ph.brand}</div>
            <h3 onclick="openPhQuickView(${ph.id})" class="font-display font-bold text-lg text-ink leading-snug cursor-pointer hover:text-blue-700 transition">${ph.name}</h3>
            <p class="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">${ph.specs || ""}</p>
            <div class="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
              <i data-lucide="shield-check" class="w-3.5 h-3.5 text-emerald-600 shrink-0"></i> ${ph.warranty || "Shop Warranty"}
            </div>
          </div>
        </div>

        <div class="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Price</div>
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

document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "ph-quickview-modal") closePhQuickView();
});
