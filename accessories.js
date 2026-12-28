let activeAccCat = "All";
let accSearch = "";

document.addEventListener("DOMContentLoaded", () => {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  updateAccCartBadge();
  renderAccessories();

  document.querySelectorAll(".acc-cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".acc-cat-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeAccCat = btn.dataset.cat;
      renderAccessories();
    });
  });

  const searchEl = document.getElementById("acc-search");
  if (searchEl) {
    searchEl.addEventListener("input", (e) => {
      accSearch = e.target.value.trim().toLowerCase();
      renderAccessories();
    });
  }

  window.addEventListener("pms:synced", () => {
    renderAccessories();
    updateAccCartBadge();
  });
  window.addEventListener("storage", () => {
    renderAccessories();
    updateAccCartBadge();
  });

  if (window.lucide) lucide.createIcons();
});

function showAccToast(text) {
  const el = document.getElementById("acc-toast");
  if (!el) return;
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(window.__accToast);
  window.__accToast = setTimeout(() => el.classList.add("hidden"), 2500);
}

function updateAccCartBadge() {
  if (!window.PMSStore) return;
  const count = PMSStore.getCart().reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById("acc-cart-count");
  if (badge) badge.textContent = count;
}

function addAccessoryToCart(id) {
  if (!window.PMSStore) return;
  const products = PMSStore.getProducts();
  const product = products.find((p) => p.id === id);
  if (!product) return;
  const cart = PMSStore.getCart();
  const existing = cart.find((i) => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  PMSStore.saveCart(cart);
  updateAccCartBadge();
  showAccToast(`Added "${product.name}" to bag`);
}

function orderAccessoryWhatsApp(id) {
  if (!window.PMSStore) return;
  const product = PMSStore.getProducts().find((p) => p.id === id);
  if (!product) return;
  const settings = PMSStore.getSettings();
  const wa = (settings && settings.whatsapp) || "923365202011";
  const msg =
    `Assalam-o-Alaikum Punjab Mobile Shop,\n` +
    `*Accessory Order Inquiry:* ${product.name}\n` +
    `*Category:* ${product.category}\n` +
    `*Price:* Rs. ${Number(product.price).toLocaleString()}`;
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
}

function selectAccessoryThumb(id, url, btnEl) {
  const img = document.getElementById(`acc-img-${id}`);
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

function openAccQuickView(id) {
  if (!window.PMSStore) return;
  const p = PMSStore.getProducts().find((x) => x.id === id);
  const modal = document.getElementById("acc-quickview-modal");
  const body = document.getElementById("acc-qv-body");
  if (!p || !modal || !body) return;

  const imgs = p.images && p.images.length ? p.images : p.image ? [p.image] : [];
  const mainImg = imgs[0] || "";
  const stock = Number(p.stock || 0);
  const outOfStock = stock <= 0;
  const stockText = outOfStock ? "Out of Stock" : stock <= 5 ? `Low Stock (${stock})` : `In Stock (${stock})`;
  const stockClass = outOfStock ? "bg-rose-100 text-rose-700" : stock <= 5 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800";

  const galleryHtml = mainImg
    ? `
      <div class="bg-slate-50 flex flex-col justify-between p-4 sm:p-5">
        <div class="aspect-square w-full rounded-2xl overflow-hidden bg-white border border-slate-100 flex items-center justify-center">
          <img id="acc-qv-main-img" src="${mainImg}" alt="${p.name}" class="w-full h-full object-cover" />
        </div>
        ${
          imgs.length > 1
            ? `<div class="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                ${imgs
                  .map(
                    (u, i) => `
                  <button type="button" onclick="document.getElementById('acc-qv-main-img').src='${u}';this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('border-ink','ring-2','ring-ink/15'));this.classList.add('border-ink','ring-2','ring-ink/15')" class="w-16 h-16 rounded-xl border-2 ${i === 0 ? "border-ink ring-2 ring-ink/15" : "border-slate-200"} bg-white overflow-hidden shrink-0 transition">
                    <img src="${u}" alt="" class="w-full h-full object-cover" />
                  </button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>`
    : `<div class="bg-slate-50 flex items-center justify-center min-h-[280px]">
         <span class="icon-tile w-24 h-24" style="background:${p.tint || "#fff4d6"};color:${p.color || "#f59e0b"}">
           <i data-lucide="${p.icon || "package"}" class="w-12 h-12"></i>
         </span>
       </div>`;

  body.innerHTML = `
    ${galleryHtml}
    <div class="p-6 sm:p-7 flex flex-col justify-between">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2 pr-8">
          <span class="text-[11px] font-bold uppercase tracking-wider text-amber-700">${p.category}</span>
          ${p.badge ? `<span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">${p.badge}</span>` : ""}
          <span class="px-2.5 py-0.5 rounded-full ${stockClass} text-[11px] font-bold">${stockText}</span>
        </div>
        <h2 class="font-display font-extrabold text-2xl text-ink leading-snug">${p.name}</h2>
        <div class="font-display text-3xl font-extrabold text-ink">Rs. ${Number(p.price).toLocaleString()}</div>
        <div class="text-xs text-slate-600 flex items-center gap-2 pt-2 border-t border-slate-100">
          <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600 shrink-0"></i>
          <span>${p.warranty || "Shop Warranty"}</span>
        </div>
        <div class="text-xs text-slate-600 flex items-center gap-2">
          <i data-lucide="truck" class="w-4 h-4 text-sky-600 shrink-0"></i>
          <span>Shop Pickup (Free) or Cash on Delivery across Pakistan</span>
        </div>
      </div>

      <div class="space-y-2.5 mt-6 pt-4 border-t border-slate-100">
        <button onclick="addAccessoryToCart(${p.id});closeAccQuickView()" ${outOfStock ? "disabled" : ""} class="btn btn-acc w-full h-12 text-sm justify-center ${outOfStock ? "opacity-50 cursor-not-allowed" : ""}">
          <i data-lucide="shopping-bag" class="w-4 h-4"></i> ${outOfStock ? "Sold Out" : "Add to Cart"}
        </button>
        <button onclick="orderAccessoryWhatsApp(${p.id})" class="btn w-full h-11 text-xs bg-[#25d366] hover:bg-[#1fbd5a] text-ink justify-center">
          <i data-lucide="message-circle" class="w-4 h-4"></i> Order on WhatsApp
        </button>
      </div>
    </div>`;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  if (window.lucide) lucide.createIcons();
}

function closeAccQuickView() {
  const modal = document.getElementById("acc-quickview-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function renderAccessories() {
  const grid = document.getElementById("accessories-grid");
  if (!grid || !window.PMSStore) return;

  const list = PMSStore.getProducts().filter((p) => {
    const matchCat = activeAccCat === "All" || p.category === activeAccCat;
    const matchSearch =
      !accSearch ||
      p.name.toLowerCase().includes(accSearch) ||
      p.category.toLowerCase().includes(accSearch) ||
      (p.warranty || "").toLowerCase().includes(accSearch);
    return matchCat && matchSearch;
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-16 text-center text-slate-500 text-sm">No accessories match your search or category filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const stock = Number(p.stock || 0);
      const outOfStock = stock <= 0;
      const stockText = outOfStock ? "Out of Stock" : stock <= 5 ? `Low Stock (${stock})` : `In Stock`;
      const stockClass = outOfStock ? "bg-rose-600 text-white" : stock <= 5 ? "bg-amber-500 text-ink" : "bg-emerald-600 text-white";

      const imgs = p.images && p.images.length ? p.images : p.image ? [p.image] : [];
      const mainImg = imgs[0] || "";
      const thumbsHtml =
        imgs.length > 1
          ? `<div class="flex items-center gap-1.5 px-4 pt-3 overflow-x-auto">${imgs
              .map(
                (u, i) =>
                  `<button type="button" onclick="selectAccessoryThumb(${p.id}, '${u}', this)" class="w-11 h-11 rounded-lg border-2 ${i === 0 ? "border-ink ring-2 ring-ink/15" : "border-slate-200"} bg-slate-50 shrink-0 overflow-hidden transition"><img src="${u}" alt="" class="w-full h-full object-cover" /></button>`
              )
              .join("")}</div>`
          : "";

      const mediaHtml = mainImg
        ? `<div onclick="openAccQuickView(${p.id})" class="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer group">
             <img id="acc-img-${p.id}" src="${mainImg}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
             <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
               ${p.badge ? `<span class="px-2.5 py-1 rounded-full bg-white/95 text-ink text-[10px] font-extrabold shadow-sm backdrop-blur-sm">${p.badge}</span>` : ""}
             </div>
             <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full ${stockClass} text-[10px] font-extrabold shadow-sm">${stockText}</span>
             <span class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-ink/75 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1 backdrop-blur-sm">
               <i data-lucide="zoom-in" class="w-3 h-3"></i> Quick View
             </span>
           </div>${thumbsHtml}`
        : `<div onclick="openAccQuickView(${p.id})" class="relative w-full aspect-[4/3] flex items-center justify-center cursor-pointer" style="background:${p.tint || "#fff4d6"}">
             <i data-lucide="${p.icon || "package"}" class="w-16 h-16" style="color:${p.color || "#f59e0b"}"></i>
             <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
               ${p.badge ? `<span class="px-2.5 py-1 rounded-full bg-white/95 text-ink text-[10px] font-extrabold shadow-sm">${p.badge}</span>` : ""}
             </div>
             <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full ${stockClass} text-[10px] font-extrabold shadow-sm">${stockText}</span>
           </div>`;

      return `
      <div class="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between">
        <div>
          ${mediaHtml}
          <div class="p-5 pb-3">
            <div class="text-[11px] font-bold uppercase tracking-wider text-amber-700 mb-1">${p.category}</div>
            <h3 onclick="openAccQuickView(${p.id})" class="font-display font-bold text-lg text-ink leading-snug cursor-pointer hover:text-amber-700 transition">${p.name}</h3>
            <div class="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
              <i data-lucide="shield-check" class="w-3.5 h-3.5 text-emerald-600 shrink-0"></i> ${p.warranty || "Shop Warranty"}
            </div>
          </div>
        </div>

        <div class="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Price</div>
            <div class="font-display text-2xl font-extrabold text-ink">Rs. ${Number(p.price).toLocaleString()}</div>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="orderAccessoryWhatsApp(${p.id})" class="btn h-10 px-3 text-xs bg-slate-100 hover:bg-slate-200 text-ink" title="Inquire on WhatsApp">
              <i data-lucide="message-circle" class="w-4 h-4"></i>
            </button>
            <button onclick="addAccessoryToCart(${p.id})" ${outOfStock ? "disabled" : ""} class="btn btn-acc h-10 px-4 text-xs ${outOfStock ? "opacity-50 cursor-not-allowed" : ""}">
              <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i> ${outOfStock ? "Sold Out" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>`;
    })
    .join("");

  if (window.lucide) lucide.createIcons();
}

document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "acc-quickview-modal") closeAccQuickView();
});
