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
      const stockText = outOfStock ? "Out of Stock" : stock <= 5 ? `Low Stock (${stock})` : `In Stock (${stock})`;
      const stockClass = outOfStock ? "bg-rose-100 text-rose-700" : stock <= 5 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800";

      const imgs = p.images && p.images.length ? p.images : p.image ? [p.image] : [];
      const mainImg = imgs[0] || "";
      const thumbsHtml =
        imgs.length > 1
          ? `<div class="flex items-center gap-1.5 mb-3 overflow-x-auto">${imgs
              .map(
                (u, i) =>
                  `<button type="button" onclick="document.getElementById('acc-img-${p.id}').src='${u}'" class="w-10 h-10 rounded-lg border ${i === 0 ? "border-amber-400" : "border-slate-200"} bg-slate-50 p-0.5 shrink-0 overflow-hidden"><img src="${u}" alt="" class="w-full h-full object-contain" /></button>`
              )
              .join("")}</div>`
          : "";

      return `
      <div class="card p-6 flex flex-col justify-between bg-white">
        <div>
          ${
            mainImg
              ? `<div class="mb-3 rounded-2xl bg-slate-50 border border-slate-100 p-3 flex items-center justify-center h-44 overflow-hidden"><img id="acc-img-${p.id}" src="${mainImg}" alt="${p.name}" class="max-h-full max-w-full object-contain" /></div>${thumbsHtml}`
              : ""
          }
          <div class="flex items-start justify-between gap-3 mb-4">
            ${
              mainImg
                ? ""
                : `<span class="icon-tile w-12 h-12 shrink-0" style="background:${p.tint || "#fff4d6"};color:${p.color || "#f59e0b"}"><i data-lucide="${p.icon || "package"}" class="w-6 h-6"></i></span>`
            }
            <div class="flex flex-wrap items-center justify-end gap-1.5 ${mainImg ? "w-full" : ""}">
              ${p.badge ? `<span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">${p.badge}</span>` : ""}
              <span class="px-2.5 py-0.5 rounded-full ${stockClass} text-[11px] font-bold">${stockText}</span>
            </div>
          </div>
          <div class="text-[11px] font-bold uppercase tracking-wider text-amber-700 mb-1">${p.category}</div>
          <h3 class="font-display font-bold text-lg text-ink leading-snug">${p.name}</h3>
          <div class="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <i data-lucide="shield-check" class="w-3.5 h-3.5 text-emerald-600"></i> ${p.warranty || "Shop Warranty"}
          </div>
        </div>

        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div class="text-[11px] text-slate-400 font-semibold">Price</div>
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
