// Shared data & localStorage persistence for Storefront, Checkout, and Admin Panel

const PMS_KEYS = {
  PRODUCTS: "pms_products_v1",
  PHONES: "pms_phones_v1",
  CART: "pms_cart_v1",
  ORDERS: "pms_orders_v2",
  SERVICES: "pms_services_v2",
  PRINTS: "pms_prints_v2",
  PACKAGES: "pms_packages_v2",
  SETTINGS: "pms_settings_v1"
};

const DEFAULT_SETTINGS = {
  shopName: "Punjab Mobile Shop",
  whatsapp: "923365202011",
  phone: "051-2754580",
  codFee: 150,
  freeShippingThreshold: 3000,
  promoCode: "PUNJAB10",
  promoDiscountPercent: 10,
  adminPin: "1234"
};

const DEFAULT_PRODUCTS = [
  { id: 1, name: "25W Super Fast Type-C Adapter", category: "Chargers", price: 2200, stock: 18, warranty: "3 Months Warranty", badge: "Best Seller", icon: "plug-zap", tint: "#fff4d6", color: "#f59e0b" },
  { id: 2, name: "Braided USB-C to USB-C Cable (1.5m)", category: "Cables", price: 750, stock: 34, warranty: "1 Month Check", badge: "Durable", icon: "cable", tint: "#e0f2fe", color: "#0ea5e9" },
  { id: 3, name: "TWS Wireless Earbuds Pro", category: "Audio", price: 3400, stock: 12, warranty: "3 Months Warranty", badge: "Popular", icon: "headphones", tint: "#ede9fe", color: "#8b5cf6" },
  { id: 4, name: "20,000mAh Fast Power Bank", category: "Power", price: 4800, stock: 9, warranty: "6 Months Warranty", badge: "High Capacity", icon: "battery-charging", tint: "#dcfce7", color: "#00a372" },
  { id: 5, name: "9D Full-Glue Tempered Glass", category: "Protection", price: 450, stock: 50, warranty: "Free Shop Install", badge: "In Stock", icon: "shield-check", tint: "#ffe4e6", color: "#e11d48" },
  { id: 6, name: "Dual-Port 38W Fast Car Charger", category: "Chargers", price: 1650, stock: 15, warranty: "3 Months Warranty", badge: "PD + QC 3.0", icon: "car", tint: "#fff4d6", color: "#f59e0b" }
];

const DEFAULT_PHONES = [
  { id: 501, brand: "Samsung", name: "Samsung Galaxy A15 (8GB / 256GB)", condition: "Brand New", specs: "8GB RAM · 256GB · Official PTA Approved", price: 47500, stock: 5, warranty: "1 Year Official Warranty", badge: "Box Packed" },
  { id: 502, brand: "Xiaomi", name: "Xiaomi Redmi Note 13 (8GB / 256GB)", condition: "Brand New", specs: "8GB RAM · 256GB · 108MP Camera · PTA", price: 49999, stock: 6, warranty: "1 Year Official Warranty", badge: "Best Seller" },
  { id: 503, brand: "Infinix", name: "Infinix Hot 40 Pro (8GB / 256GB)", condition: "Brand New", specs: "8GB RAM · 256GB · 120Hz Display · PTA", price: 41500, stock: 8, warranty: "1 Year Official Warranty", badge: "Popular" },
  { id: 504, brand: "Tecno", name: "Tecno Spark 20 (8GB / 128GB)", condition: "Brand New", specs: "8GB RAM · 128GB · 5000mAh · PTA", price: 29500, stock: 7, warranty: "1 Year Official Warranty", badge: "Value Pick" },
  { id: 505, brand: "iPhone", name: "Apple iPhone 13 (128GB)", condition: "Used · PTA Approved", specs: "128GB · 88%+ Battery Health · Official PTA", price: 145000, stock: 2, warranty: "7 Days Check Warranty", badge: "PTA Approved" },
  { id: 506, brand: "Vivo", name: "Vivo Y27s (8GB / 128GB)", condition: "Brand New", specs: "8GB RAM · 128GB · 44W FlashCharge · PTA", price: 39500, stock: 4, warranty: "1 Year Official Warranty", badge: "In Stock" }
];

const DEFAULT_ORDERS = [];

const DEFAULT_SERVICES = [];

const DEFAULT_PRINTS = [];

const DEFAULT_PACKAGES = [
  // ZONG (Monthly — Client's exact 12 packages + Weekly & 3-Day)
  { id: 101, network: "Zong", name: "Maheena Bhar Mouj", validity: "Monthly", durationLabel: "30 Days", type: "Call", price: 800, data: "—", onNet: "—", offNet: "3000 All Net Mins", sms: "—" },
  { id: 102, network: "Zong", name: "Monthly WhatsApp Plus", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 430, data: "7GB (WA+IMO)", onNet: "200 Zong Mins", offNet: "50 Off-net Mins", sms: "—" },
  { id: 103, network: "Zong", name: "Monthly Social Bundle", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 750, data: "15GB", onNet: "250 Zong Mins", offNet: "50 Off-net Mins", sms: "—" },
  { id: 108, network: "Zong", name: "Monthly Social Max", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 850, data: "30GB", onNet: "500 Zong Mins", offNet: "100 Off-net Mins", sms: "—" },
  { id: 109, network: "Zong", name: "Monthly Social Plus", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 800, data: "20 GB", onNet: "500 Zong Mins", offNet: "100 Off-net Mins", sms: "—" },
  { id: 110, network: "Zong", name: "Monthly Digital Max Basic", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2600, data: "100 GB", onNet: "10,000 Zong Mins", offNet: "1,000 Off-net Mins", sms: "—" },
  { id: 111, network: "Zong", name: "Monthly Hatrick Pro Max", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 6000, data: "200 GB", onNet: "20,000 Zong Mins", offNet: "2000 Off-net Mins", sms: "—" },
  { id: 112, network: "Zong", name: "Monthly Pro Max Plus", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2800, data: "200 GB", onNet: "20000 Zong Mins", offNet: "2000 Off-net Mins", sms: "—" },
  { id: 113, network: "Zong", name: "Monthly Supreme Digital", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2100, data: "30 GB", onNet: "5000 Zong Mins", offNet: "600 Off-net Mins", sms: "—" },
  { id: 114, network: "Zong", name: "Monthly Digital Max Plus", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2700, data: "100 GB", onNet: "10,000 Zong Mins", offNet: "1,000 Mins", sms: "10,000 SMS" },
  { id: 115, network: "Zong", name: "Monthly Super Card", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1700, data: "15 GB", onNet: "5000", offNet: "300 Mins", sms: "Unlimited SMS" },
  { id: 116, network: "Zong", name: "Monthly Pro", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2300, data: "50 GB Social", onNet: "10000 Zong Mins", offNet: "600 Mins", sms: "—" },
  { id: 104, network: "Zong", name: "Weekly Digital Max", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 750, data: "100 GB", onNet: "10,000 Zong Mins", offNet: "1,000 Mins", sms: "10,000 SMS" },
  { id: 105, network: "Zong", name: "Weekly Pro", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 670, data: "40 GB", onNet: "5,000 Zong Mins", offNet: "250 Mins", sms: "5,000 SMS" },
  { id: 106, network: "Zong", name: "Weekly Social", validity: "Weekly", durationLabel: "7 Days", type: "Internet", price: 320, data: "10 GB Social", onNet: "—", offNet: "—", sms: "—" },
  { id: 107, network: "Zong", name: "3-Day All-in-One Bundle", validity: "3-Day", durationLabel: "3 Days", type: "Hybrid", price: 140, data: "2 GB", onNet: "1,000 Zong Mins", offNet: "10 Mins", sms: "1,000 SMS" },

  // JAZZ (MOBILINK)
  { id: 201, network: "Jazz", name: "Monthly Freedom", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2200, data: "100 GB", onNet: "3,000 Jazz Mins", offNet: "300 Mins", sms: "3,000 SMS" },
  { id: 202, network: "Jazz", name: "Monthly Super Duper", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1200, data: "50 GB", onNet: "3,000 Jazz Mins", offNet: "300 Mins", sms: "3,000 SMS" },
  { id: 203, network: "Jazz", name: "Monthly Supreme", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1100, data: "25 GB", onNet: "3,000 Jazz Mins", offNet: "500 Mins", sms: "3,000 SMS" },
  { id: 204, network: "Jazz", name: "Weekly Super Max", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 608, data: "30 GB", onNet: "1,000 Jazz Mins", offNet: "150 Mins", sms: "1,000 SMS" },
  { id: 205, network: "Jazz", name: "Weekly Super Plus", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 521, data: "10 GB", onNet: "1,000 Jazz Mins", offNet: "120 Mins", sms: "1,000 SMS" },
  { id: 206, network: "Jazz", name: "Weekly Mega Data", validity: "Weekly", durationLabel: "7 Days", type: "Internet", price: 210, data: "7 GB", onNet: "—", offNet: "—", sms: "—" },
  { id: 207, network: "Jazz", name: "3-Day Max Offer", validity: "3-Day", durationLabel: "3 Days", type: "Hybrid", price: 103, data: "1 GB", onNet: "1,000 Jazz Mins", offNet: "10 Mins", sms: "1,000 SMS" },

  // UFONE
  { id: 301, network: "Ufone", name: "Super Card Premium", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2050, data: "50 GB", onNet: "6,000 U-U/PTCL", offNet: "600 Mins", sms: "6,000 SMS" },
  { id: 302, network: "Ufone", name: "Super Card Max", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1800, data: "20 GB", onNet: "5,500 U-U/PTCL", offNet: "350 Mins", sms: "5,500 SMS" },
  { id: 303, network: "Ufone", name: "Super Card Plus", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 720, data: "3 GB + Social", onNet: "2,000 U-U/PTCL", offNet: "225 Mins", sms: "4,200 SMS" },
  { id: 304, network: "Ufone", name: "Super Card Base", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 570, data: "1.2 GB", onNet: "1,000 U-U/PTCL", offNet: "150 Mins", sms: "4,000 SMS" },
  { id: 305, network: "Ufone", name: "Weekly Mega Digital", validity: "Weekly", durationLabel: "7 Days", type: "Internet", price: 650, data: "40 GB + Social", onNet: "2,000 U-U Mins", offNet: "100 Mins", sms: "2,000 SMS" },
  { id: 306, network: "Ufone", name: "Weekly Budget Offer", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 250, data: "2 GB", onNet: "200 U-U Mins", offNet: "20 Mins", sms: "200 SMS" },
  { id: 307, network: "Ufone", name: "3-Day Internet Bucket", validity: "3-Day", durationLabel: "3 Days", type: "Internet", price: 30, data: "100 MB + 500 MB Social", onNet: "—", offNet: "—", sms: "—" },

  // ONIC
  { id: 401, network: "ONIC", name: "Onic Xclusive", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 2490, data: "250 GB", onNet: "Unlimited* All-Net", offNet: "Included", sms: "Unlimited* SMS" },
  { id: 402, network: "ONIC", name: "Limitless Plan", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1890, data: "200 GB", onNet: "Unlimited* All-Net", offNet: "Included", sms: "Unlimited* SMS" },
  { id: 403, network: "ONIC", name: "Iconic Plan", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1690, data: "100 GB", onNet: "Unlimited* All-Net", offNet: "Included", sms: "Unlimited* SMS" },
  { id: 404, network: "ONIC", name: "Epic Plan", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1290, data: "30 GB", onNet: "Unlimited* All-Net", offNet: "Included", sms: "Unlimited* SMS" },
  { id: 405, network: "ONIC", name: "Liberty Plan", validity: "Monthly", durationLabel: "30 Days", type: "Hybrid", price: 1150, data: "15 GB", onNet: "Unlimited* All-Net", offNet: "Included", sms: "Unlimited* SMS" },
  { id: 406, network: "ONIC", name: "Weekly Ultimate", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 550, data: "80 GB", onNet: "1,000 All-Net", offNet: "Included", sms: "5,000 SMS" },
  { id: 407, network: "ONIC", name: "Weekly Maverick", validity: "Weekly", durationLabel: "7 Days", type: "Hybrid", price: 500, data: "40 GB", onNet: "500 All-Net", offNet: "Included", sms: "5,000 SMS" }
];

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return JSON.parse(JSON.stringify(fallback));
    }
    return JSON.parse(raw);
  } catch (e) {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Storage write failed:", e);
  }
}

function apiPost(action, body) {
  if (location.protocol === "file:") return Promise.resolve(null);
  return fetch(`api.php?action=${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  })
    .then((r) => r.json())
    .catch(() => null);
}

async function syncFromServer() {
  if (location.protocol === "file:") return;
  try {
    // Preserve any local packages created before server sync in case admin wants to push them
    const existingLocalPkg = localStorage.getItem(PMS_KEYS.PACKAGES);
    if (existingLocalPkg && !sessionStorage.getItem("pms_local_pkg_backup")) {
      sessionStorage.setItem("pms_local_pkg_backup", existingLocalPkg);
    }

    const res = await fetch("api.php?action=all", { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    if (!json || !json.ok || !json.data) return;

    const srv = json.data;
    const map = {
      settings: PMS_KEYS.SETTINGS,
      products: PMS_KEYS.PRODUCTS,
      phones: PMS_KEYS.PHONES,
      packages: PMS_KEYS.PACKAGES,
      orders: PMS_KEYS.ORDERS,
      services: PMS_KEYS.SERVICES,
      prints: PMS_KEYS.PRINTS
    };

    const missingKeys = Object.keys(map).filter((k) => srv[k] === undefined);
    if (missingKeys.length > 0) {
      await apiPost("seed", {
        data: {
          settings: readStore(PMS_KEYS.SETTINGS, DEFAULT_SETTINGS),
          products: readStore(PMS_KEYS.PRODUCTS, DEFAULT_PRODUCTS),
          phones: readStore(PMS_KEYS.PHONES, DEFAULT_PHONES),
          packages: readStore(PMS_KEYS.PACKAGES, DEFAULT_PACKAGES),
          orders: readStore(PMS_KEYS.ORDERS, DEFAULT_ORDERS),
          services: readStore(PMS_KEYS.SERVICES, DEFAULT_SERVICES),
          prints: readStore(PMS_KEYS.PRINTS, DEFAULT_PRINTS)
        }
      });
    }

    Object.entries(map).forEach(([col, lsKey]) => {
      if (srv[col] !== undefined) {
        writeStore(lsKey, srv[col]);
      }
    });

    window.dispatchEvent(new CustomEvent("pms:synced"));
  } catch (e) {
    console.warn("Server sync skipped:", e);
  }
}

window.PMSStore = {
  syncFromServer,

  pushBackupPackagesToServer: async () => {
    const raw = sessionStorage.getItem("pms_local_pkg_backup") || localStorage.getItem(PMS_KEYS.PACKAGES);
    if (!raw) return false;
    const list = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) return false;
    writeStore(PMS_KEYS.PACKAGES, list);
    const res = await apiPost("save_collection", { collection: "packages", data: list });
    window.dispatchEvent(new CustomEvent("pms:synced"));
    return !!(res && res.ok);
  },

  getSettings: () => readStore(PMS_KEYS.SETTINGS, DEFAULT_SETTINGS),
  saveSettings: (s) => {
    writeStore(PMS_KEYS.SETTINGS, s);
    apiPost("save_collection", { collection: "settings", data: s });
  },

  getProducts: () => readStore(PMS_KEYS.PRODUCTS, DEFAULT_PRODUCTS),
  saveProducts: (list) => {
    writeStore(PMS_KEYS.PRODUCTS, list);
    apiPost("save_collection", { collection: "products", data: list });
  },

  getPhones: () => readStore(PMS_KEYS.PHONES, DEFAULT_PHONES),
  savePhones: (list) => {
    writeStore(PMS_KEYS.PHONES, list);
    apiPost("save_collection", { collection: "phones", data: list });
  },

  getCart: () => readStore(PMS_KEYS.CART, []),
  saveCart: (c) => writeStore(PMS_KEYS.CART, c),

  getOrders: () => readStore(PMS_KEYS.ORDERS, DEFAULT_ORDERS),
  saveOrders: (list) => {
    writeStore(PMS_KEYS.ORDERS, list);
    apiPost("save_collection", { collection: "orders", data: list });
  },
  addOrder: (order) => {
    const orders = readStore(PMS_KEYS.ORDERS, DEFAULT_ORDERS);
    orders.unshift(order);
    writeStore(PMS_KEYS.ORDERS, orders);
    apiPost("append_item", { collection: "orders", item: order });
    return order;
  },

  getServices: () => readStore(PMS_KEYS.SERVICES, DEFAULT_SERVICES),
  saveServices: (list) => {
    writeStore(PMS_KEYS.SERVICES, list);
    apiPost("save_collection", { collection: "services", data: list });
  },
  addService: (srv) => {
    const list = readStore(PMS_KEYS.SERVICES, DEFAULT_SERVICES);
    list.unshift(srv);
    writeStore(PMS_KEYS.SERVICES, list);
    apiPost("append_item", { collection: "services", item: srv });
    return srv;
  },

  getPrints: () => readStore(PMS_KEYS.PRINTS, DEFAULT_PRINTS),
  savePrints: (list) => {
    writeStore(PMS_KEYS.PRINTS, list);
    apiPost("save_collection", { collection: "prints", data: list });
  },
  addPrint: (prt) => {
    const list = readStore(PMS_KEYS.PRINTS, DEFAULT_PRINTS);
    list.unshift(prt);
    writeStore(PMS_KEYS.PRINTS, list);
    apiPost("append_item", { collection: "prints", item: prt });
    return prt;
  },

  getPackages: () => readStore(PMS_KEYS.PACKAGES, DEFAULT_PACKAGES),
  savePackages: (list) => {
    writeStore(PMS_KEYS.PACKAGES, list);
    apiPost("save_collection", { collection: "packages", data: list });
  }
};

syncFromServer();

window.PMS_PAKISTAN_CITIES = [
  "Rawalpindi",
  "Islamabad",
  "Wah Cantt",
  "Taxila",
  "Gujar Khan",
  "Murree",
  "Chakwal",
  "Attock",
  "Jhelum",
  "Lahore",
  "Karachi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
  "Abbottabad",
  "Bahawalpur",
  "Bannu",
  "Chiniot",
  "Dera Ghazi Khan",
  "Dera Ismail Khan",
  "Gilgit",
  "Gujrat",
  "Gwadar",
  "Haripur",
  "Hyderabad",
  "Jacobabad",
  "Jhang",
  "Kamoke",
  "Kasur",
  "Khanewal",
  "Kohat",
  "Larkana",
  "Mandi Bahauddin",
  "Mansehra",
  "Mardan",
  "Mingora (Swat)",
  "Mirpur (AJK)",
  "Muzaffarabad",
  "Nawabshah",
  "Nowshera",
  "Okara",
  "Pakpattan",
  "Rahim Yar Khan",
  "Sadiqabad",
  "Sahiwal",
  "Sargodha",
  "Sheikhupura",
  "Shikarpur",
  "Skardu",
  "Sukkur",
  "Swabi",
  "Tando Adam",
  "Vehari"
];

window.initSearchableCityPicker = function ({ inputId, containerId, defaultValue = "Rawalpindi", includeShopPickup = false, buttonClass = "" }) {
  const hiddenInput = document.getElementById(inputId);
  const container = document.getElementById(containerId);
  if (!hiddenInput || !container) return;

  const options = [];
  if (includeShopPickup) {
    options.push({ value: "Shop Pickup", label: "Shop Pickup (Asghar Mall Rd — Free)", badge: "FREE" });
  }
  window.PMS_PAKISTAN_CITIES.forEach((city) => {
    options.push({ value: city, label: city });
  });

  const getLabel = (val) => {
    const found = options.find((o) => o.value === val);
    return found ? found.label : val;
  };

  hiddenInput.value = defaultValue;

  container.classList.add("relative");
  container.innerHTML = `
    <button type="button" class="city-picker-btn w-full flex items-center justify-between gap-2 text-left bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-600 transition ${buttonClass}">
      <span class="city-picker-label truncate">${getLabel(defaultValue)}</span>
      <svg class="w-4 h-4 text-slate-500 shrink-0 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div class="city-picker-menu hidden absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden">
      <div class="p-2 border-b border-slate-100 bg-slate-50/70">
        <div class="relative">
          <svg class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" class="city-picker-search w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600" placeholder="Search city or type yours..." />
        </div>
      </div>
      <div class="city-picker-list max-h-56 overflow-y-auto py-1 text-xs"></div>
    </div>
  `;

  const btn = container.querySelector(".city-picker-btn");
  const labelEl = container.querySelector(".city-picker-label");
  const chevronEl = btn.querySelector("svg");
  const menu = container.querySelector(".city-picker-menu");
  const searchInput = container.querySelector(".city-picker-search");
  const listEl = container.querySelector(".city-picker-list");

  const escapeHtml = (str) =>
    String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const selectCity = (val, displayLabel) => {
    hiddenInput.value = val;
    labelEl.textContent = displayLabel || getLabel(val);
    menu.classList.add("hidden");
    chevronEl.classList.remove("rotate-180");
    hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const renderList = (query = "") => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
      : options;

    const current = hiddenInput.value;
    let html = filtered
      .map((o) => {
        const active = o.value === current;
        return `
          <button type="button" data-val="${escapeHtml(o.value)}" data-label="${escapeHtml(o.label)}"
            class="city-opt w-full flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-emerald-50 transition ${active ? "bg-emerald-50/80 font-bold text-emerald-800" : "text-slate-700"}">
            <span class="truncate">${escapeHtml(o.label)}</span>
            <span class="flex items-center gap-1.5 shrink-0">
              ${o.badge ? `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">${o.badge}</span>` : ""}
              ${active ? `<svg class="w-3.5 h-3.5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>` : ""}
            </span>
          </button>`;
      })
      .join("");

    const trimmed = query.trim();
    const hasExact = options.some((o) => o.value.toLowerCase() === q);
    if (trimmed && !hasExact) {
      html += `
        <button type="button" data-val="${escapeHtml(trimmed)}" data-label="${escapeHtml(trimmed)}"
          class="city-opt w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-emerald-700 font-semibold hover:bg-emerald-50 border-t border-slate-100">
          <span>Use &ldquo;${escapeHtml(trimmed)}&rdquo;</span>
          <span class="text-[10px] text-slate-400">Custom</span>
        </button>`;
    }

    if (!html) {
      html = `<div class="px-3 py-3 text-slate-400 text-center">Type your city name to use it</div>`;
    }

    listEl.innerHTML = html;
    listEl.querySelectorAll(".city-opt").forEach((optBtn) => {
      optBtn.addEventListener("click", () => {
        selectCity(optBtn.dataset.val, optBtn.dataset.label);
      });
    });
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = menu.classList.contains("hidden");
    if (isHidden) {
      searchInput.value = "";
      renderList("");
      menu.classList.remove("hidden");
      chevronEl.classList.add("rotate-180");
      setTimeout(() => searchInput.focus(), 20);
    } else {
      menu.classList.add("hidden");
      chevronEl.classList.remove("rotate-180");
    }
  });

  searchInput.addEventListener("input", () => renderList(searchInput.value));
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const first = listEl.querySelector(".city-opt");
      if (first) first.click();
    } else if (e.key === "Escape") {
      menu.classList.add("hidden");
      chevronEl.classList.remove("rotate-180");
    }
  });

  document.addEventListener("click", (e) => {
    if (!container.contains(e.target)) {
      menu.classList.add("hidden");
      chevronEl.classList.remove("rotate-180");
    }
  });

  const form = hiddenInput.closest("form");
  if (form) {
    form.addEventListener("reset", () => {
      setTimeout(() => {
        hiddenInput.value = defaultValue;
        labelEl.textContent = getLabel(defaultValue);
      }, 0);
    });
  }
};

/* ---------------- Live Visitor Traffic Tracker ---------------- */
(function initTrafficTracker() {
  if (typeof window === "undefined") return;
  const path = (window.location.pathname || "/").toLowerCase();
  if (path.includes("admin.html")) return;
  const ua = navigator.userAgent || "";
  if (navigator.webdriver || /bot|crawl|spider|headless|slurp|bingpreview|lighthouse|pagespeed|curl|wget|python/i.test(ua)) {
    return;
  }

  let vid = "";
  try {
    vid = localStorage.getItem("pms_vid") || "";
    if (!vid) {
      vid = "v_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
      localStorage.setItem("pms_vid", vid);
    }
  } catch (e) {
    vid = "v_" + Math.random().toString(36).slice(2, 10);
  }

  const getPageLabel = () => {
    if (path.includes("packages.html")) return "Mobile Packages";
    if (path.includes("accessories.html")) return "Mobile Accessories";
    if (path.includes("phones.html")) return "Mobile Phones";
    if (path.includes("tools.html")) return "PDF Tools";
    if (path.includes("checkout.html")) return "Checkout";
    if (path === "/" || path.includes("index.html")) return "Home";
    return path.replace(/^\//, "") || "Home";
  };

  const getReferrerLabel = () => {
    const ref = document.referrer || "";
    if (!ref) return "Direct";
    try {
      const host = new URL(ref).hostname.toLowerCase();
      if (host.includes("punjabmobileshop.com")) return "Internal";
      if (host.includes("google.")) return "Google";
      if (host.includes("facebook.") || host.includes("fb.")) return "Facebook";
      if (host.includes("instagram.")) return "Instagram";
      if (host.includes("wa.me") || host.includes("whatsapp.")) return "WhatsApp";
      if (host.includes("tiktok.")) return "TikTok";
      return host.replace(/^www\./, "");
    } catch (e) {
      return "Direct";
    }
  };

  const getDeviceLabel = () => {
    const ua = navigator.userAgent || "";
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    let os = "Other";
    if (/Android/i.test(ua)) os = "Android";
    else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
    else if (/Windows/i.test(ua)) os = "Windows";
    else if (/Mac/i.test(ua)) os = "Mac";
    else if (/Linux/i.test(ua)) os = "Linux";
    return `${isMobile ? "Mobile" : "Desktop"} · ${os}`;
  };

  const sendPing = (isNewView) => {
    try {
      fetch("api.php?action=track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId: vid,
          page: getPageLabel(),
          referrer: getReferrerLabel(),
          device: getDeviceLabel(),
          isNewView: !!isNewView
        }),
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  };

  sendPing(true);
  setInterval(() => {
    if (document.visibilityState === "visible") sendPing(false);
  }, 25000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") sendPing(false);
  });

  window.trackSiteAction = (actionName) => {
    if (!actionName) return;
    try {
      fetch("api.php?action=track_action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionName }),
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button, a");
    if (!btn) return;
    const onclickAttr = btn.getAttribute("onclick") || "";
    const hrefAttr = btn.getAttribute("href") || "";
    if (onclickAttr.includes("openServiceModal")) {
      const m = onclickAttr.match(/openServiceModal\(['"]([^'"]+)['"]\)/);
      if (m && m[1]) window.trackSiteAction(m[1]);
    } else if (onclickAttr.includes("openDoorstepModal")) {
      window.trackSiteAction("Doorstep Biometric Verification");
    } else if (onclickAttr.includes("openRepairDoorstepModal")) {
      window.trackSiteAction("Doorstep Mobile Repair");
    } else if (onclickAttr.includes("openPrintModal")) {
      window.trackSiteAction("Photo Studio / Print Order");
    } else if (hrefAttr.includes("wa.me")) {
      window.trackSiteAction("WhatsApp Direct Chat");
    } else if (hrefAttr.includes("packages.html")) {
      window.trackSiteAction("Mobile Packages");
    }
  });
})();
