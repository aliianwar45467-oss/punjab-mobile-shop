let orderStatusFilter = "All";
let orderSearch = "";
let prodSearch = "";
let prodCatFilter = "All";
let prodStockFilter = "All";
let pkgSearch = "";
let pkgNetFilter = "All";
let pkgValFilter = "All";
let admPhoneSearch = "";
let admPhoneBrand = "All";
let srvSearch = "";
let srvCatFilter = "All";
let srvSubCatFilter = "All";
let srvStatusFilter = "All";

const CAT_STYLES = {
  Chargers: { icon: "plug-zap", tint: "#fff4d6", color: "#f59e0b" },
  Cables: { icon: "cable", tint: "#e0f2fe", color: "#0ea5e9" },
  Audio: { icon: "headphones", tint: "#ede9fe", color: "#8b5cf6" },
  Power: { icon: "battery-charging", tint: "#dcfce7", color: "#00a372" },
  Protection: { icon: "shield-check", tint: "#ffe4e6", color: "#e11d48" }
};

document.addEventListener("DOMContentLoaded", () => {
  bindAdminEvents();
  if (sessionStorage.getItem("pms_admin_unlocked") === "1") {
    unlockAdmin();
  }
  if (window.lucide) lucide.createIcons();
});

function unlockAdmin() {
  document.getElementById("pin-gate").classList.add("hidden");
  document.getElementById("admin-shell").classList.remove("hidden");
  renderAll();
}

function bindAdminEvents() {
  document.getElementById("pin-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const pin = document.getElementById("pin-input").value.trim();
    const settings = PMSStore.getSettings();
    if (pin === settings.adminPin) {
      sessionStorage.setItem("pms_admin_unlocked", "1");
      document.getElementById("pin-error").classList.add("hidden");
      unlockAdmin();
    } else {
      document.getElementById("pin-error").classList.remove("hidden");
    }
  });

  document.getElementById("lock-btn").addEventListener("click", () => {
    sessionStorage.removeItem("pms_admin_unlocked");
    location.reload();
  });

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-ostatus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-ostatus]").forEach((b) => {
        b.className = "ostatus-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-700";
      });
      btn.className = "ostatus-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0b1623] text-white";
      orderStatusFilter = btn.dataset.ostatus;
      renderOrders();
    });
  });

  document.getElementById("order-search").addEventListener("input", (e) => {
    orderSearch = e.target.value.trim().toLowerCase();
    renderOrders();
  });

  // Real-time sync from server & other tabs
  window.addEventListener("pms:synced", () => {
    if (sessionStorage.getItem("pms_admin_unlocked") === "1") renderAll();
  });
  window.addEventListener("storage", () => {
    if (sessionStorage.getItem("pms_admin_unlocked") === "1") renderAll();
  });
  window.addEventListener("focus", () => {
    if (window.PMSStore) PMSStore.syncFromServer();
  });
  setInterval(() => {
    if (sessionStorage.getItem("pms_admin_unlocked") === "1" && window.PMSStore) {
      PMSStore.syncFromServer();
    }
  }, 30000);

  // Product search & filters
  const prodSearchEl = document.getElementById("prod-search");
  if (prodSearchEl) {
    prodSearchEl.addEventListener("input", (e) => {
      prodSearch = e.target.value.trim().toLowerCase();
      renderProducts();
    });
  }
  const prodCatEl = document.getElementById("prod-cat-filter");
  if (prodCatEl) {
    prodCatEl.addEventListener("change", (e) => {
      prodCatFilter = e.target.value;
      renderProducts();
    });
  }
  const prodStockEl = document.getElementById("prod-stock-filter");
  if (prodStockEl) {
    prodStockEl.addEventListener("change", (e) => {
      prodStockFilter = e.target.value;
      renderProducts();
    });
  }

  // Package search & filters
  const pkgSearchEl = document.getElementById("pkg-search");
  if (pkgSearchEl) {
    pkgSearchEl.addEventListener("input", (e) => {
      pkgSearch = e.target.value.trim().toLowerCase();
      renderPackagesAdmin();
    });
  }
  const pkgNetEl = document.getElementById("pkg-net-filter");
  if (pkgNetEl) {
    pkgNetEl.addEventListener("change", (e) => {
      pkgNetFilter = e.target.value;
      renderPackagesAdmin();
    });
  }
  const pkgValEl = document.getElementById("pkg-val-filter");
  if (pkgValEl) {
    pkgValEl.addEventListener("change", (e) => {
      pkgValFilter = e.target.value;
      renderPackagesAdmin();
    });
  }

  // Phone search, filter & form
  const admPhSearch = document.getElementById("adm-phone-search");
  if (admPhSearch) {
    admPhSearch.addEventListener("input", (e) => {
      admPhoneSearch = e.target.value.trim().toLowerCase();
      renderPhonesAdmin();
    });
  }
  const admPhBrand = document.getElementById("adm-phone-brand");
  if (admPhBrand) {
    admPhBrand.addEventListener("change", (e) => {
      admPhoneBrand = e.target.value;
      renderPhonesAdmin();
    });
  }

  // Service Requests search & filters
  const srvSearchEl = document.getElementById("srv-search");
  if (srvSearchEl) {
    srvSearchEl.addEventListener("input", (e) => {
      srvSearch = e.target.value.trim().toLowerCase();
      renderServices();
    });
  }
  const srvCatEl = document.getElementById("srv-cat-filter");
  if (srvCatEl) {
    srvCatEl.addEventListener("change", (e) => {
      srvCatFilter = e.target.value;
      srvSubCatFilter = "All";
      updateServiceSubCatFilter();
      renderServices();
    });
  }
  const srvSubCatEl = document.getElementById("srv-subcat-filter");
  if (srvSubCatEl) {
    srvSubCatEl.addEventListener("change", (e) => {
      srvSubCatFilter = e.target.value;
      renderServices();
    });
  }
  const srvStatusEl = document.getElementById("srv-status-filter");
  if (srvStatusEl) {
    srvStatusEl.addEventListener("change", (e) => {
      srvStatusFilter = e.target.value;
      renderServices();
    });
  }
  const prodImgFile = document.getElementById("prod-image-file");
  if (prodImgFile) {
    prodImgFile.addEventListener("change", () => uploadAdminImages("prod"));
  }
  const phImgFile = document.getElementById("ph-image-file");
  if (phImgFile) {
    phImgFile.addEventListener("change", () => uploadAdminImages("ph"));
  }

  const phoneForm = document.getElementById("phone-form");
  if (phoneForm) {
    phoneForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("ph-id").value;
      const list = PMSStore.getPhones();
      const imgs = [...(adminMedia.ph || [])];
      const phone = {
        id: idVal ? Number(idVal) : Date.now(),
        name: document.getElementById("ph-name").value.trim(),
        brand: document.getElementById("ph-brand").value,
        condition: document.getElementById("ph-cond").value,
        specs: document.getElementById("ph-specs").value.trim(),
        price: Number(document.getElementById("ph-price").value),
        stock: Number(document.getElementById("ph-stock").value),
        badge: document.getElementById("ph-badge").value,
        warranty: document.getElementById("ph-warranty").value.trim(),
        image: imgs[0] || "",
        images: imgs
      };
      if (idVal) {
        const idx = list.findIndex((x) => x.id === Number(idVal));
        if (idx !== -1) list[idx] = phone;
      } else {
        list.unshift(phone);
      }
      PMSStore.savePhones(list);
      closeAdminModal("phone-modal");
      renderPhonesAdmin();
      showAdminToast("Mobile phone saved and synced to storefront.");
    });
  }

  document.getElementById("product-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const idVal = document.getElementById("prod-id").value;
    const cat = document.getElementById("prod-cat").value;
    const style = CAT_STYLES[cat] || CAT_STYLES.Protection;
    const products = PMSStore.getProducts();

    const imgs = [...(adminMedia.prod || [])];
    const item = {
      id: idVal ? Number(idVal) : Date.now(),
      name: document.getElementById("prod-name").value.trim(),
      category: cat,
      price: Number(document.getElementById("prod-price").value),
      stock: Number(document.getElementById("prod-stock").value),
      badge: document.getElementById("prod-badge").value.trim() || "In Stock",
      warranty: document.getElementById("prod-warranty").value.trim(),
      image: imgs[0] || "",
      images: imgs,
      icon: style.icon,
      tint: style.tint,
      color: style.color
    };

    if (idVal) {
      const idx = products.findIndex((p) => p.id === Number(idVal));
      if (idx !== -1) products[idx] = item;
    } else {
      products.unshift(item);
    }

    PMSStore.saveProducts(products);
    closeAdminModal("product-modal");
    renderProducts();
    showAdminToast("Product saved and synced to storefront.");
  });

  document.getElementById("settings-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = PMSStore.getSettings();
    s.whatsapp = document.getElementById("set-whatsapp").value.trim();
    s.adminPin = document.getElementById("set-pin").value.trim();
    s.codFee = Number(document.getElementById("set-cod").value);
    s.freeShippingThreshold = Number(document.getElementById("set-free").value);
    s.promoCode = document.getElementById("set-promo").value.trim().toUpperCase();
    s.promoDiscountPercent = Number(document.getElementById("set-discount").value);
    PMSStore.saveSettings(s);
    showAdminToast("Settings saved.");
  });

  document.getElementById("package-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const idVal = document.getElementById("pkg-id").value;
    const list = PMSStore.getPackages();
    const pkg = {
      id: idVal ? Number(idVal) : Date.now(),
      network: document.getElementById("pkg-network").value,
      validity: document.getElementById("pkg-validity").value,
      name: document.getElementById("pkg-name").value.trim(),
      price: Number(document.getElementById("pkg-price").value),
      type: document.getElementById("pkg-type").value,
      durationLabel: document.getElementById("pkg-duration").value.trim(),
      data: document.getElementById("pkg-data").value.trim(),
      onNet: document.getElementById("pkg-onnet").value.trim() || "—",
      offNet: document.getElementById("pkg-offnet").value.trim() || "—",
      sms: document.getElementById("pkg-sms").value.trim() || "—"
    };

    if (idVal) {
      const idx = list.findIndex((x) => x.id === Number(idVal));
      if (idx !== -1) list[idx] = pkg;
    } else {
      list.unshift(pkg);
    }

    PMSStore.savePackages(list);
    closeAdminModal("package-modal");
    renderPackagesAdmin();
    showAdminToast("Package saved and synced to storefront.");
  });
}

function switchTab(tab) {
  const titles = {
    overview: "Home",
    traffic: "Live Traffic",
    orders: "Orders",
    products: "Mobile Accessories",
    phones: "Mobile Phones",
    packages: "Mobile Packages",
    services: "Service Requests",
    prints: "Print & Studio Jobs",
    settings: "Settings"
  };
  document.getElementById("page-title").textContent = titles[tab] || "Admin";
  document.querySelectorAll("[data-tab]").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  ["overview", "traffic", "orders", "products", "phones", "packages", "services", "prints", "settings"].forEach((t) => {
    document.getElementById(`tab-${t}`).classList.toggle("hidden", t !== tab);
  });
  window.__activeAdminTab = tab;
  if (tab === "traffic") {
    fetchTraffic(false);
  }
  renderAll();
}

function renderAll() {
  renderOverview();
  renderOrders();
  renderProducts();
  renderPhonesAdmin();
  renderPackagesAdmin();
  renderServices();
  renderPrints();
  renderSettings();
  if (window.lucide) lucide.createIcons();
}

function statusPill(status) {
  const map = {
    Pending: "bg-amber-100 text-amber-800",
    Processing: "bg-sky-100 text-sky-800",
    "In Progress": "bg-sky-100 text-sky-800",
    "Ready for Pickup": "bg-purple-100 text-purple-800",
    Completed: "bg-emerald-100 text-emerald-800",
    Cancelled: "bg-rose-100 text-rose-700"
  };
  return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${map[status] || "bg-slate-100 text-slate-700"}">${status}</span>`;
}

function renderOverview() {
  const orders = PMSStore.getOrders();
  const services = PMSStore.getServices();
  const prints = PMSStore.getPrints();

  const revenue = orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + (o.total || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const pendingServices = services.filter((s) => s.status !== "Completed").length;
  const pendingPrints = prints.filter((p) => p.status !== "Completed").length;

  document.getElementById("kpi-revenue").textContent = `Rs. ${revenue.toLocaleString()}`;
  document.getElementById("kpi-pending-orders").textContent = pendingOrders;
  document.getElementById("kpi-services").textContent = services.length;
  document.getElementById("kpi-prints").textContent = prints.length;

  document.getElementById("nav-orders-badge").textContent = pendingOrders;
  document.getElementById("nav-services-badge").textContent = pendingServices;
  document.getElementById("nav-prints-badge").textContent = pendingPrints;

  document.getElementById("overview-orders").innerHTML =
    orders.slice(0, 4).map((o) => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
        <div>
          <div class="font-bold text-[#0b1623]">#${o.id} • ${o.customerName}</div>
          <div class="text-slate-500">${o.items.length} item(s) • Rs. ${o.total.toLocaleString()}</div>
        </div>
        ${statusPill(o.status)}
      </div>
    `).join("") || `<div class="text-slate-400">No orders yet.</div>`;

  const combined = [
    ...services.map((s) => ({ title: s.type, sub: `${s.name} (${s.phone})`, status: s.status })),
    ...prints.map((p) => ({ title: `Print: ${p.fileName}`, sub: `${p.name} • ${p.printType}`, status: p.status }))
  ].slice(0, 4);

  document.getElementById("overview-requests").innerHTML =
    combined.map((r) => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
        <div>
          <div class="font-bold text-[#0b1623]">${r.title}</div>
          <div class="text-slate-500">${r.sub}</div>
        </div>
        ${statusPill(r.status)}
      </div>
    `).join("") || `<div class="text-slate-400">No requests yet.</div>`;
}

function renderOrders() {
  const orders = PMSStore.getOrders().filter((o) => {
    const matchStatus = orderStatusFilter === "All" || o.status === orderStatusFilter;
    const matchSearch =
      !orderSearch ||
      o.id.toLowerCase().includes(orderSearch) ||
      o.customerName.toLowerCase().includes(orderSearch) ||
      o.phone.toLowerCase().includes(orderSearch);
    return matchStatus && matchSearch;
  });

  document.getElementById("orders-tbody").innerHTML =
    orders.map((o) => `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4 font-bold text-[#0b1623]">#${o.id}</td>
        <td class="py-3 px-4">
          <div class="font-semibold">${o.customerName}</div>
          <div class="text-slate-500">${o.phone}</div>
        </td>
        <td class="py-3 px-4 text-slate-600">${o.deliveryMethod === "pickup" ? "Shop Pickup" : o.city}</td>
        <td class="py-3 px-4 text-slate-600">${o.paymentMethod}${o.tid ? ` (${o.tid})` : ""}</td>
        <td class="py-3 px-4 font-bold">Rs. ${o.total.toLocaleString()}</td>
        <td class="py-3 px-4">${statusPill(o.status)}</td>
        <td class="py-3 px-4 text-right">
          <button onclick="openOrderModal('${o.id}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-[#0b1623]">Manage</button>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="7" class="py-8 text-center text-slate-400">No matching orders.</td></tr>`;
}

function openOrderModal(id) {
  const o = PMSStore.getOrders().find((x) => x.id === id);
  if (!o) return;
  document.getElementById("om-title").textContent = `Order #${o.id}`;
  document.getElementById("om-body").innerHTML = `
    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
      <div><strong>Customer:</strong> ${o.customerName} (${o.phone})</div>
      <div><strong>Delivery:</strong> ${o.address} (${o.city})</div>
      <div><strong>Payment:</strong> ${o.paymentMethod}${o.tid ? ` • TID: ${o.tid}` : ""}</div>
      ${o.note ? `<div><strong>Note:</strong> ${o.note}</div>` : ""}
    </div>
    <div class="space-y-1.5">
      <div class="font-bold text-[#0b1623]">Items</div>
      ${o.items.map((i) => `<div class="flex justify-between"><span>${i.name} x${i.qty}</span><span class="font-semibold">Rs. ${(i.price * i.qty).toLocaleString()}</span></div>`).join("")}
      <div class="flex justify-between pt-2 border-t border-slate-200 font-extrabold text-sm">
        <span>Total</span><span>Rs. ${o.total.toLocaleString()}</span>
      </div>
    </div>
    <div class="pt-2 flex items-center gap-2">
      <select id="om-status" class="admin-input flex-1">
        ${["Pending", "Processing", "Completed", "Cancelled"].map((st) => `<option ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
      </select>
      <button onclick="saveOrderStatus('${o.id}')" class="px-4 py-2 rounded-xl bg-[#00a372] text-white font-bold">Update</button>
    </div>
  `;
  const modal = document.getElementById("order-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function saveOrderStatus(id) {
  const status = document.getElementById("om-status").value;
  const orders = PMSStore.getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx !== -1) {
    orders[idx].status = status;
    PMSStore.saveOrders(orders);
  }
  closeAdminModal("order-modal");
  renderAll();
  showAdminToast(`Order #${id} marked ${status}`);
}

function renderProducts() {
  const products = PMSStore.getProducts().filter((p) => {
    const stock = p.stock ?? 10;
    const matchSearch =
      !prodSearch ||
      p.name.toLowerCase().includes(prodSearch) ||
      p.category.toLowerCase().includes(prodSearch) ||
      (p.badge || "").toLowerCase().includes(prodSearch) ||
      (p.warranty || "").toLowerCase().includes(prodSearch);
    const matchCat = prodCatFilter === "All" || p.category === prodCatFilter;
    const matchStock =
      prodStockFilter === "All" ||
      (prodStockFilter === "In Stock" && stock > 5) ||
      (prodStockFilter === "Low Stock" && stock > 0 && stock <= 5) ||
      (prodStockFilter === "Out of Stock" && stock <= 0);
    return matchSearch && matchCat && matchStock;
  });

  document.getElementById("products-tbody").innerHTML =
    products
      .map((p) => {
        const stock = p.stock ?? 10;
        const stockBadge =
          stock <= 0
            ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">Out of stock</span>`
            : stock <= 5
            ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">${stock} left (Low)</span>`
            : `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">${stock} in stock</span>`;
        const st = CAT_STYLES[p.category] || CAT_STYLES.Protection;
        const thumbHtml = p.image
          ? `<img src="${p.image}" alt="${p.name}" class="w-9 h-9 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0" />`
          : `<span class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style="background:${p.tint || st.tint};color:${p.color || st.color}"><i data-lucide="${p.icon || st.icon}" class="w-4 h-4"></i></span>`;
        return `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4">
          <div class="flex items-center gap-3">
            ${thumbHtml}
            <div>
              <div class="font-bold text-[#0b1623]">${p.name}</div>
              <div class="text-[11px] text-slate-400">${p.warranty}</div>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 text-slate-600 font-medium">${p.category}</td>
        <td class="py-3 px-4"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">${p.badge || "In Stock"}</span></td>
        <td class="py-3 px-4 font-bold">Rs. ${p.price.toLocaleString()}</td>
        <td class="py-3 px-4">${stockBadge}</td>
        <td class="py-3 px-4 text-right space-x-2">
          <button onclick="openProductModal(${p.id})" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0b1623] font-semibold">Edit</button>
          <button onclick="deleteProduct(${p.id})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold">Delete</button>
        </td>
      </tr>`;
      })
      .join("") || `<tr><td colspan="6" class="py-8 text-center text-slate-400">No products match your search or filter.</td></tr>`;

  if (window.lucide) lucide.createIcons();
}

const adminMedia = { prod: [], ph: [] };
const MAX_MEDIA_IMAGES = 6;

function renderAdminMediaGrid(prefix) {
  const grid = document.getElementById(`${prefix}-media-grid`);
  const status = document.getElementById(`${prefix}-image-status`);
  const list = adminMedia[prefix] || [];
  if (status) {
    status.textContent = list.length ? `${list.length}/${MAX_MEDIA_IMAGES} image${list.length > 1 ? "s" : ""}` : `Up to ${MAX_MEDIA_IMAGES} images`;
  }
  if (!grid) return;
  if (list.length === 0) {
    grid.innerHTML = "";
    grid.classList.add("hidden");
    return;
  }
  grid.classList.remove("hidden");
  grid.innerHTML = list
    .map(
      (url, idx) => `
      <div class="relative group aspect-square rounded-xl border ${idx === 0 ? "border-[#00a372] ring-2 ring-[#00a372]/20" : "border-slate-200"} bg-slate-50 overflow-hidden">
        <img src="${url}" alt="Media ${idx + 1}" onclick="setMainAdminImage('${prefix}', ${idx})" class="w-full h-full object-contain p-1 cursor-pointer" title="${idx === 0 ? "Main image" : "Click to set as Main"}" />
        ${
          idx === 0
            ? `<span class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#00a372] text-white text-[9px] font-bold shadow-sm">Main</span>`
            : `<button type="button" onclick="setMainAdminImage('${prefix}', ${idx})" class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#0b1623]/85 hover:bg-[#00a372] text-white text-[9px] font-bold transition shadow-sm">Set Main</button>`
        }
        <button type="button" onclick="removeAdminImage('${prefix}', ${idx})" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-xs font-bold flex items-center justify-center opacity-90 hover:opacity-100">&times;</button>
      </div>`
    )
    .join("");
}

function setAdminMediaList(prefix, urls) {
  adminMedia[prefix] = Array.isArray(urls) ? urls.filter(Boolean).slice(0, MAX_MEDIA_IMAGES) : [];
  renderAdminMediaGrid(prefix);
}

function setMainAdminImage(prefix, idx) {
  const list = adminMedia[prefix];
  if (!list || idx <= 0 || idx >= list.length) return;
  const [picked] = list.splice(idx, 1);
  list.unshift(picked);
  renderAdminMediaGrid(prefix);
  showAdminToast("Main image updated.");
}

function removeAdminImage(prefix, idx) {
  if (!adminMedia[prefix]) return;
  adminMedia[prefix].splice(idx, 1);
  renderAdminMediaGrid(prefix);
}

async function uploadAdminImages(prefix) {
  const fileEl = document.getElementById(`${prefix}-image-file`);
  const status = document.getElementById(`${prefix}-image-status`);
  const files = fileEl && fileEl.files ? Array.from(fileEl.files) : [];
  if (files.length === 0) return;

  const remaining = MAX_MEDIA_IMAGES - (adminMedia[prefix]?.length || 0);
  if (remaining <= 0) {
    showAdminToast(`Maximum ${MAX_MEDIA_IMAGES} images allowed.`);
    fileEl.value = "";
    return;
  }
  const toUpload = files.slice(0, remaining);
  if (status) status.textContent = `Uploading ${toUpload.length} image(s)...`;

  let uploadedCount = 0;
  for (const file of toUpload) {
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("upload.php", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.ok && data.fileUrl) {
        adminMedia[prefix].push(data.fileUrl);
        uploadedCount++;
      }
    } catch (err) {}
  }
  fileEl.value = "";
  renderAdminMediaGrid(prefix);
  if (uploadedCount > 0) {
    showAdminToast(`Uploaded ${uploadedCount} image${uploadedCount > 1 ? "s" : ""}!`);
  } else {
    showAdminToast("Could not upload image(s).");
  }
}

function openProductModal(id = null) {
  const form = document.getElementById("product-form");
  form.reset();
  document.getElementById("prod-id").value = "";
  setAdminMediaList("prod", []);
  document.getElementById("product-modal-title").textContent = id ? "Edit Product" : "Add Product";

  if (id) {
    const p = PMSStore.getProducts().find((x) => x.id === id);
    if (p) {
      document.getElementById("prod-id").value = p.id;
      document.getElementById("prod-name").value = p.name;
      document.getElementById("prod-cat").value = p.category;
      document.getElementById("prod-price").value = p.price;
      document.getElementById("prod-stock").value = p.stock ?? 10;
      document.getElementById("prod-badge").value = p.badge || "In Stock";
      document.getElementById("prod-warranty").value = p.warranty;
      setAdminMediaList("prod", p.images && p.images.length ? p.images : p.image ? [p.image] : []);
    }
  }
  const modal = document.getElementById("product-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  if (window.lucide) lucide.createIcons();
}

function deleteProduct(id) {
  const list = PMSStore.getProducts().filter((p) => p.id !== id);
  PMSStore.saveProducts(list);
  renderProducts();
  showAdminToast("Product deleted.");
}

function renderPhonesAdmin() {
  const tbody = document.getElementById("phones-tbody");
  if (!tbody) return;
  const list = PMSStore.getPhones().filter((ph) => {
    const matchSearch =
      !admPhoneSearch ||
      ph.name.toLowerCase().includes(admPhoneSearch) ||
      ph.brand.toLowerCase().includes(admPhoneSearch) ||
      ph.specs.toLowerCase().includes(admPhoneSearch);
    const matchBrand = admPhoneBrand === "All" || ph.brand === admPhoneBrand;
    return matchSearch && matchBrand;
  });

  tbody.innerHTML =
    list
      .map(
        (ph) => `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4">
          <div class="flex items-center gap-3">
            ${ph.image ? `<img src="${ph.image}" alt="${ph.name}" class="w-9 h-9 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0" />` : ""}
            <div>
              <div class="font-bold text-[#0b1623]">${ph.name}</div>
              <div class="text-[11px] text-slate-400">${ph.specs}</div>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 font-semibold">${ph.brand}</td>
        <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700">${ph.condition}</span></td>
        <td class="py-3 px-4 font-bold">Rs. ${Number(ph.price).toLocaleString()}</td>
        <td class="py-3 px-4">${ph.stock ?? 1} in stock</td>
        <td class="py-3 px-4 text-right space-x-2">
          <button onclick="openPhoneModal(${ph.id})" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0b1623] font-semibold">Edit</button>
          <button onclick="deletePhone(${ph.id})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold">Delete</button>
        </td>
      </tr>`
      )
      .join("") || `<tr><td colspan="6" class="py-8 text-center text-slate-400">No phones match your search.</td></tr>`;
}

function openPhoneModal(id = null) {
  const form = document.getElementById("phone-form");
  form.reset();
  document.getElementById("ph-id").value = "";
  setAdminMediaList("ph", []);
  document.getElementById("phone-modal-title").textContent = id ? "Edit Mobile Phone" : "Add Mobile Phone";
  if (id) {
    const ph = PMSStore.getPhones().find((x) => x.id === id);
    if (ph) {
      document.getElementById("ph-id").value = ph.id;
      document.getElementById("ph-name").value = ph.name;
      document.getElementById("ph-brand").value = ph.brand;
      document.getElementById("ph-cond").value = ph.condition;
      setAdminMediaList("ph", ph.images && ph.images.length ? ph.images : ph.image ? [ph.image] : []);
      document.getElementById("ph-specs").value = ph.specs;
      document.getElementById("ph-price").value = ph.price;
      document.getElementById("ph-stock").value = ph.stock ?? 1;
      document.getElementById("ph-badge").value = ph.badge || "In Stock";
      document.getElementById("ph-warranty").value = ph.warranty;
    }
  }
  const modal = document.getElementById("phone-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function deletePhone(id) {
  const list = PMSStore.getPhones().filter((p) => p.id !== id);
  PMSStore.savePhones(list);
  renderPhonesAdmin();
  showAdminToast("Phone deleted.");
}

function renderPackagesAdmin() {
  const tbody = document.getElementById("packages-tbody");
  if (!tbody) return;
  const list = PMSStore.getPackages().filter((p) => {
    const matchSearch =
      !pkgSearch ||
      p.name.toLowerCase().includes(pkgSearch) ||
      p.network.toLowerCase().includes(pkgSearch) ||
      p.data.toLowerCase().includes(pkgSearch) ||
      String(p.price).includes(pkgSearch);
    const matchNet = pkgNetFilter === "All" || p.network === pkgNetFilter;
    const matchVal = pkgValFilter === "All" || p.validity === pkgValFilter;
    return matchSearch && matchNet && matchVal;
  });

  tbody.innerHTML =
    list
      .map(
        (p) => `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4 font-bold text-[#0b1623]">${p.network}</td>
        <td class="py-3 px-4 font-semibold">${p.name}<div class="text-[11px] text-slate-400">${p.type}</div></td>
        <td class="py-3 px-4 text-slate-600">${p.durationLabel}</td>
        <td class="py-3 px-4 text-slate-600">${p.data} • On: ${p.onNet} • Off: ${p.offNet}</td>
        <td class="py-3 px-4 font-bold">Rs. ${Number(p.price).toLocaleString()}</td>
        <td class="py-3 px-4 text-right space-x-2">
          <button onclick="openPackageModal(${p.id})" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0b1623] font-semibold">Edit</button>
          <button onclick="deletePackage(${p.id})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold">Delete</button>
        </td>
      </tr>`
      )
      .join("") || `<tr><td colspan="6" class="py-8 text-center text-slate-400">No packages match your search or filter.</td></tr>`;
}

function openPackageModal(id = null) {
  const form = document.getElementById("package-form");
  form.reset();
  document.getElementById("pkg-id").value = "";
  document.getElementById("package-modal-title").textContent = id ? "Edit Package" : "Add Package";

  if (id) {
    const p = PMSStore.getPackages().find((x) => x.id === id);
    if (p) {
      document.getElementById("pkg-id").value = p.id;
      document.getElementById("pkg-network").value = p.network;
      document.getElementById("pkg-validity").value = p.validity;
      document.getElementById("pkg-name").value = p.name;
      document.getElementById("pkg-price").value = p.price;
      document.getElementById("pkg-type").value = p.type;
      document.getElementById("pkg-duration").value = p.durationLabel;
      document.getElementById("pkg-data").value = p.data;
      document.getElementById("pkg-onnet").value = p.onNet;
      document.getElementById("pkg-offnet").value = p.offNet;
      document.getElementById("pkg-sms").value = p.sms;
    }
  }
  const modal = document.getElementById("package-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function deletePackage(id) {
  const list = PMSStore.getPackages().filter((p) => p.id !== id);
  PMSStore.savePackages(list);
  renderPackagesAdmin();
  showAdminToast("Package deleted.");
}

async function syncLocalPackagesToServer() {
  if (!window.PMSStore) return;
  const ok = await PMSStore.pushBackupPackagesToServer();
  renderPackagesAdmin();
  showAdminToast(ok ? "Local packages synced to live server!" : "Could not sync to server.");
}

function formatServiceTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch (e) {
    return iso;
  }
}

const SERVICE_SUBCATEGORIES = {
  NADRA: {
    allLabel: "All NADRA & Bills",
    items: [
      { value: "Biometric", label: "Biometric Verification" },
      { value: "FeeTax", label: "Fee & Tax Payments" },
      { value: "TrackingID", label: "Application Fee Deposits (Tracking ID)" },
      { value: "UtilityBill", label: "Utility Bill / 1-Bill Payment" }
    ]
  },
  Wallets: {
    allLabel: "All Easypaisa & JazzCash",
    items: [
      { value: "Easypaisa", label: "Easypaisa" },
      { value: "JazzCash", label: "JazzCash" }
    ]
  },
  GCC_NAVTTC: {
    allLabel: "All GCC & NAVTTC",
    items: [
      { value: "GCC", label: "GCC Appointment / Result" },
      { value: "NAVTTC", label: "NAVTTC Appointment / Result" }
    ]
  },
  Repair: {
    allLabel: "All Mobile Repair",
    items: [
      { value: "Charging", label: "Charging & Power" },
      { value: "Display", label: "Display & Body" },
      { value: "Audio", label: "Audio & Camera" },
      { value: "Hardware", label: "Hardware / Software / Water Damage" }
    ]
  },
  Doorstep: {
    allLabel: "All Doorstep Services",
    items: [
      { value: "DoorstepBiometric", label: "Doorstep Biometric Verification" },
      { value: "DoorstepRepair", label: "Doorstep Mobile Repair (Pickup & Drop-off)" }
    ]
  }
};

function updateServiceSubCatFilter() {
  const subEl = document.getElementById("srv-subcat-filter");
  if (!subEl) return;
  const cfg = SERVICE_SUBCATEGORIES[srvCatFilter];
  if (!cfg) {
    const groups = [
      { key: "NADRA", title: "NADRA e-Sahulat & Bills" },
      { key: "Wallets", title: "Easypaisa & JazzCash" },
      { key: "GCC_NAVTTC", title: "GCC & NAVTTC" },
      { key: "Repair", title: "Mobile Repair" },
      { key: "Doorstep", title: "Doorstep Services" }
    ];
    subEl.innerHTML =
      `<option value="All">All Sub-Services</option>` +
      groups
        .map(
          (g) =>
            `<optgroup label="${g.title}">${SERVICE_SUBCATEGORIES[g.key].items
              .map((item) => `<option value="${item.value}">${item.label}</option>`)
              .join("")}</optgroup>`
        )
        .join("");
    subEl.value = srvSubCatFilter || "All";
    return;
  }
  subEl.innerHTML =
    `<option value="All">${cfg.allLabel}</option>` +
    cfg.items.map((item) => `<option value="${item.value}">${item.label}</option>`).join("");
  subEl.value = "All";
}

function matchesServiceCategory(typeStr, cat) {
  if (cat === "All") return true;
  const t = (typeStr || "").toLowerCase();
  if (cat === "NADRA") return t.includes("nadra") || t.includes("pak id") || t.includes("tax") || t.includes("bill") || t.includes("biometric");
  if (cat === "Wallets") return t.includes("easypaisa") || t.includes("jazzcash");
  if (cat === "GCC_NAVTTC") return t.includes("gcc") || t.includes("navttc");
  if (cat === "Repair") return t.includes("repair");
  if (cat === "Doorstep") return t.includes("doorstep");
  return true;
}

function matchesServiceSubCategory(typeStr, subCat) {
  if (subCat === "All") return true;
  const t = (typeStr || "").toLowerCase();
  if (subCat === "Biometric") return t.includes("biometric");
  if (subCat === "FeeTax") return t.includes("fee & tax") || t.includes("token tax") || t.includes("property") || t.includes("fbr") || t.includes("challan");
  if (subCat === "TrackingID") return t.includes("tracking id") || t.includes("pak id") || t.includes("application fee");
  if (subCat === "UtilityBill") return t.includes("utility bill") || t.includes("1-bill");
  if (subCat === "Easypaisa") return t.includes("easypaisa");
  if (subCat === "JazzCash") return t.includes("jazzcash");
  if (subCat === "GCC") return t.includes("gcc");
  if (subCat === "NAVTTC") return t.includes("navttc");
  if (subCat === "Charging") return t.includes("charging");
  if (subCat === "Display") return t.includes("display");
  if (subCat === "Audio") return t.includes("audio");
  if (subCat === "Hardware") return t.includes("hardware") || t.includes("software") || t.includes("water damage");
  if (subCat === "DoorstepBiometric") return t.includes("doorstep") && t.includes("biometric");
  if (subCat === "DoorstepRepair") return t.includes("doorstep") && t.includes("repair");
  return true;
}

function getFilteredServices() {
  return PMSStore.getServices().filter((s) => {
    const matchSearch =
      !srvSearch ||
      (s.id || "").toLowerCase().includes(srvSearch) ||
      (s.name || "").toLowerCase().includes(srvSearch) ||
      (s.phone || "").toLowerCase().includes(srvSearch) ||
      (s.type || "").toLowerCase().includes(srvSearch) ||
      (s.details || "").toLowerCase().includes(srvSearch);
    const matchCat = matchesServiceCategory(s.type, srvCatFilter);
    const matchSubCat = matchesServiceSubCategory(s.type, srvSubCatFilter);
    const matchStatus = srvStatusFilter === "All" || s.status === srvStatusFilter;
    return matchSearch && matchCat && matchSubCat && matchStatus;
  });
}

function renderServices() {
  const subEl = document.getElementById("srv-subcat-filter");
  if (subEl && !subEl.options.length) updateServiceSubCatFilter();
  const list = getFilteredServices();
  document.getElementById("services-tbody").innerHTML =
    list
      .map(
        (s) => `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4">
          <div class="font-bold text-[#0b1623]">${s.id}</div>
          <div class="text-[11px] text-slate-400">${formatServiceTime(s.createdAt)}</div>
        </td>
        <td class="py-3 px-4 font-semibold text-[#0b1623]">${s.type}</td>
        <td class="py-3 px-4">${s.name}<div class="text-slate-500">${s.phone}</div></td>
        <td class="py-3 px-4 text-slate-600 max-w-xs">${s.details}</td>
        <td class="py-3 px-4">
          <select onchange="updateServiceStatus('${s.id}', this.value)" class="admin-input !py-1 !px-2 !w-auto">
            ${["Pending", "In Progress", "Completed"].map((st) => `<option ${s.status === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </td>
      </tr>`
      )
      .join("") || `<tr><td colspan="5" class="py-8 text-center text-slate-400">No service records found.</td></tr>`;
}

function exportServicesCSV() {
  const list = getFilteredServices();
  if (list.length === 0) {
    showAdminToast("No service records to export.");
    return;
  }
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["ID", "Date & Time", "Service", "Customer Name", "Phone", "Details", "Status"],
    ...list.map((s) => [s.id, formatServiceTime(s.createdAt), s.type, s.name, s.phone, s.details, s.status])
  ];
  const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `punjab-mobile-services-backup-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showAdminToast(`Exported ${list.length} service record(s) to CSV.`);
}

function updateServiceStatus(id, status) {
  const list = PMSStore.getServices();
  const idx = list.findIndex((s) => s.id === id);
  if (idx !== -1) {
    list[idx].status = status;
    PMSStore.saveServices(list);
    renderOverview();
    showAdminToast(`Service ${id} updated.`);
  }
}

function renderPrints() {
  const list = PMSStore.getPrints();
  document.getElementById("prints-tbody").innerHTML = list
    .map(
      (p) => `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4 font-bold">${p.id}</td>
        <td class="py-3 px-4 font-semibold text-[#0b1623]">
          ${p.fileName}
          ${
            Array.isArray(p.fileUrls) && p.fileUrls.length
              ? `<div class="mt-1 space-y-0.5">${p.fileUrls
                  .map(
                    (u, idx) =>
                      `<div><a href="${u.fileUrl}" target="_blank" download class="text-[11px] text-emerald-700 hover:underline font-bold">Download ${idx + 1}: ${u.fileName} &rarr;</a></div>`
                  )
                  .join("")}</div>`
              : p.fileUrl
              ? `<div><a href="${p.fileUrl}" target="_blank" download class="text-[11px] text-emerald-700 hover:underline font-bold">Download File &rarr;</a></div>`
              : ""
          }
        </td>
        <td class="py-3 px-4 text-slate-600">
          ${p.printType} • ${p.copies} copy(s) • ${p.duplex ? "Front & Back" : "Single Side"} • Lam: ${p.lamination ? "Yes" : "No"}
          ${p.note ? `<div class="text-[11px] text-slate-500 mt-0.5 italic">"${p.note}"</div>` : ""}
        </td>
        <td class="py-3 px-4">${p.name}<div class="text-slate-500">${p.phone}</div></td>
        <td class="py-3 px-4">
          <select onchange="updatePrintStatus('${p.id}', this.value)" class="admin-input !py-1 !px-2 !w-auto">
            ${["Pending", "Ready for Pickup", "Completed"].map((st) => `<option ${p.status === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </td>
      </tr>`
    )
    .join("");
}

function updatePrintStatus(id, status) {
  const list = PMSStore.getPrints();
  const idx = list.findIndex((p) => p.id === id);
  if (idx !== -1) {
    list[idx].status = status;
    PMSStore.savePrints(list);
    renderOverview();
    showAdminToast(`Print job ${id} updated.`);
  }
}

function renderSettings() {
  const s = PMSStore.getSettings();
  document.getElementById("set-whatsapp").value = s.whatsapp;
  document.getElementById("set-pin").value = s.adminPin;
  document.getElementById("set-cod").value = s.codFee;
  document.getElementById("set-free").value = s.freeShippingThreshold;
  document.getElementById("set-promo").value = s.promoCode;
  document.getElementById("set-discount").value = s.promoDiscountPercent;
}

function closeAdminModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function showAdminToast(text) {
  const t = document.getElementById("admin-toast");
  t.textContent = text;
  t.classList.remove("hidden");
  clearTimeout(window.__admToast);
  window.__admToast = setTimeout(() => t.classList.add("hidden"), 2500);
}

/* ---------------- Live Traffic Analytics ---------------- */

function formatAgo(sec) {
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

function renderTrafficBars(elId, mapObj, emptyText) {
  const el = document.getElementById(elId);
  if (!el) return;
  const entries = Object.entries(mapObj || {});
  if (entries.length === 0) {
    el.innerHTML = `<div class="text-slate-400">${emptyText}</div>`;
    return;
  }
  const maxVal = Math.max(1, ...entries.map(([, v]) => v));
  el.innerHTML = entries
    .map(([label, count]) => {
      const pct = Math.max(6, Math.round((count / maxVal) * 100));
      return `
        <div>
          <div class="flex items-center justify-between mb-1">
            <span class="font-semibold text-[#0b1623] truncate pr-2">${label}</span>
            <span class="font-bold text-slate-600 shrink-0">${count}</span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div class="h-full rounded-full bg-[#00a372]" style="width:${pct}%"></div>
          </div>
        </div>`;
    })
    .join("");
}

function renderTraffic(data) {
  const liveBadge = document.getElementById("nav-traffic-badge");
  if (liveBadge) liveBadge.textContent = `${data.liveCount || 0} live`;

  const liveEl = document.getElementById("tr-live");
  if (!liveEl) return;
  const rangeLabels = { today: "Today", "7d": "Last 7 Days", "15d": "Last 15 Days", "30d": "Last 30 Days" };
  const rangeLabel = rangeLabels[data.range] || "Last 7 Days";
  const vLbl = document.getElementById("tr-visitors-label");
  const pLbl = document.getElementById("tr-views-label");
  if (vLbl) vLbl.textContent = `Visitors (${rangeLabel})`;
  if (pLbl) pLbl.textContent = `Page Views (${rangeLabel})`;

  liveEl.textContent = data.liveCount || 0;
  document.getElementById("tr-today-visitors").textContent = data.rangeVisitors ?? 0;
  document.getElementById("tr-today-views").textContent = data.rangeViews ?? 0;
  document.getElementById("tr-total-views").textContent = data.totalViews || 0;

  const updEl = document.getElementById("traffic-updated-at");
  if (updEl) {
    updEl.textContent = `Last updated: ${new Date().toLocaleTimeString()} · Auto-refreshes every 5s`;
  }

  renderTrafficBars("tr-cities-list", data.topCities, "No location data yet.");
  renderTrafficBars("tr-pages-list", data.topPages, "No page views yet.");
  renderTrafficBars("tr-sources-list", data.topSources, "No source data yet.");
  renderTrafficBars("tr-devices-list", data.deviceSplit, "No device data yet.");

  const tbody = document.getElementById("traffic-tbody");
  const visitors = data.visitors || [];
  tbody.innerHTML =
    visitors
      .map((v) => {
        const statusHtml = v.isLive
          ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold"><span class="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>Live Now</span>`
          : `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">${formatAgo(v.secondsAgo || 0)}</span>`;
        const loc = [v.city, v.region, v.country].filter((x) => x && x !== "Unknown").join(", ") || "Unknown";
        const isp = v.isp ? `<div class="text-[11px] text-slate-400">${v.isp}</div>` : "";
        return `
          <tr class="hover:bg-slate-50">
            <td class="py-3 px-4">${statusHtml}</td>
            <td class="py-3 px-4">
              <div class="font-semibold text-[#0b1623]">${loc}</div>
              ${isp}
            </td>
            <td class="py-3 px-4 font-semibold text-emerald-700">${v.page || "Home"}</td>
            <td class="py-3 px-4">
              <div class="text-[#0b1623]">${v.device || "Desktop"}</div>
              <div class="text-[11px] text-slate-400">Source: ${v.referrer || "Direct"}</div>
            </td>
            <td class="py-3 px-4">
              <div class="font-bold text-[#0b1623]">${v.hits || 1} view${(v.hits || 1) > 1 ? "s" : ""}</div>
              <div class="text-[11px] text-slate-400">${formatAgo(v.secondsAgo || 0)}</div>
            </td>
          </tr>`;
      })
      .join("") || `<tr><td colspan="5" class="py-8 text-center text-slate-400">No visitors recorded yet. Open your storefront to see live traffic appear here.</td></tr>`;
}

async function fetchTraffic(showToastOnDone) {
  try {
    const range = document.getElementById("traffic-range-filter")?.value || "7d";
    const res = await fetch(`api.php?action=traffic&range=${encodeURIComponent(range)}&_=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.ok) {
      renderTraffic(json);
      if (showToastOnDone) showAdminToast("Live traffic refreshed.");
    }
  } catch (e) {}
}

async function clearTrafficData() {
  if (!confirm("Clear all recorded traffic logs and start fresh?")) return;
  try {
    const res = await fetch("api.php?action=clear_traffic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
    const json = await res.json();
    if (json && json.ok) {
      showAdminToast("Traffic logs cleared.");
      fetchTraffic(false);
    }
  } catch (e) {
    showAdminToast("Could not clear traffic logs.");
  }
}

setInterval(() => {
  if (sessionStorage.getItem("pms_admin_unlocked") !== "1") return;
  if (window.__activeAdminTab === "traffic") {
    fetchTraffic(false);
  }
}, 5000);

setInterval(() => {
  if (sessionStorage.getItem("pms_admin_unlocked") === "1" && window.__activeAdminTab !== "traffic") {
    fetchTraffic(false);
  }
}, 20000);
