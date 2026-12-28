// Client's active WhatsApp Business number (international format without +)
const SHOP_WHATSAPP = window.PMSStore ? PMSStore.getSettings().whatsapp : "923365202011";

// Load products from shared store (editable via Admin Panel)
let PRODUCTS = window.PMSStore ? PMSStore.getProducts() : [];

// Services shown in the hero marquee
const MARQUEE_ITEMS = [
  { img: "assets/nadra.png", label: "NADRA e-Sahulat" },
  { img: "assets/easypaisa.png", label: "", wide: true },
  { img: "assets/jazzcash.png", label: "JazzCash" },
  { icon: "fingerprint", label: "Biometric Verification", color: "#ffb703" },
  { icon: "zap", label: "IESCO · SNGPL · WASA Bills", color: "#00c389" },
  { img: "assets/wafid.svg", label: "GCC (GAMCA) via Wafid", wide: true },
  { img: "assets/navttc.png", label: "NAVTTC Desk" },
  { icon: "camera", label: "5-Min Passport Photos", color: "#f0abfc" },
  { icon: "printer", label: "Print · Scan · Lamination", color: "#7cf5c8" },
  { icon: "headphones", label: "Genuine Accessories", color: "#ffb703" },
  { icon: "wrench", label: "Mobile Repair Services", color: "#fb7185" }
];

let cart = window.PMSStore ? PMSStore.getCart() : [];
let activeCategory = "All";
let searchQuery = "";

const icons = () => window.lucide && lucide.createIcons();

document.addEventListener("DOMContentLoaded", () => {
  const hideLoader = () => {
    const loader = document.getElementById("page-loader");
    if (loader) loader.classList.add("loaded");
  };
  window.addEventListener("load", () => setTimeout(hideLoader, 350));
  setTimeout(hideLoader, 1200);

  document.getElementById("year").textContent = new Date().getFullYear();
  renderMarquee();
  renderProducts();
  renderPhones();
  renderFeaturedPackages();
  renderFeaturedAccessories();
  renderFeaturedPhones();
  if (window.PMSStore) PMSStore.saveCart(cart);
  updateCartUI();
  bindEvents();
  setOpenStatus();
  startRotator();
  initReveal();
  initScrollEffects();
  initOrbitParallax();
  icons();

  window.addEventListener("pms:synced", () => {
    PRODUCTS = window.PMSStore ? PMSStore.getProducts() : PRODUCTS;
    renderProducts();
    renderPhones();
    renderFeaturedPackages();
    renderFeaturedAccessories();
    renderFeaturedPhones();
    icons();
  });
});

// Hero chips drift gently toward the mouse (desktop only)
function initOrbitParallax() {
  const stage = document.getElementById("orbit-stage");
  if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layers = stage.querySelectorAll("[data-depth]");
  stage.closest("section").addEventListener("mousemove", (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / r.width;
    const y = (e.clientY - (r.top + r.height / 2)) / r.height;
    layers.forEach((l) => {
      const d = parseFloat(l.dataset.depth) * 18;
      const base = l.classList.contains("float-chip") ? "" : "translate(-50%,-50%) ";
      l.style.transform = `${base}translate(${x * d}px, ${y * d}px)`;
    });
  });
}

/* ---------------- Visual helpers ---------------- */

function renderMarquee() {
  const item = (m) =>
    m.img
      ? `<div class="flex items-center gap-3 shrink-0 pl-2 pr-5 py-2 rounded-full bg-white/5 border border-white/10">
           <span class="bg-white rounded-full ${m.wide ? "px-3" : "w-9"} h-9 flex items-center justify-center p-1.5"><img src="${m.img}" alt="${m.label || "Easypaisa"}" class="h-full w-auto object-contain"/></span>
           ${m.label ? `<span class="text-sm font-semibold text-slate-200 whitespace-nowrap">${m.label}</span>` : `<span class="text-sm font-semibold text-slate-200 whitespace-nowrap">Easypaisa</span>`}
         </div>`
      : `<div class="flex items-center gap-3 shrink-0 pl-2 pr-5 py-2 rounded-full bg-white/5 border border-white/10">
           <span class="w-9 h-9 rounded-full flex items-center justify-center" style="background:${m.color}22;color:${m.color}"><i data-lucide="${m.icon}" class="w-4 h-4"></i></span>
           <span class="text-sm font-semibold text-slate-200 whitespace-nowrap">${m.label}</span>
         </div>`;
  const html = MARQUEE_ITEMS.map(item).join("");
  // duplicated so the -50% translate loops seamlessly
  document.getElementById("marquee-track").innerHTML = html + html;
}

function startRotator() {
  const words = document.querySelectorAll("#hero-rotator > span");
  if (!words.length) return;
  let i = 0;
  setInterval(() => {
    const cur = words[i];
    cur.classList.remove("on");
    cur.classList.add("off");
    i = (i + 1) % words.length;
    const next = words[i];
    next.classList.remove("off");
    next.classList.add("on");
    setTimeout(() => cur.classList.remove("off"), 600);
  }, 2600);
}

function initReveal() {
  const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
  if (!("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          entry.target.querySelectorAll(".counter").forEach(runCounter);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  els.forEach((e) => io.observe(e));
}

function runCounter(el) {
  if (el.dataset.done) return;
  el.dataset.done = "1";
  const to = parseInt(el.dataset.to, 10);
  const start = performance.now();
  const dur = 1400;
  const step = (now) => {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initScrollEffects() {
  const header = document.getElementById("site-header");
  const bar = document.getElementById("scroll-progress");
  const links = [...document.querySelectorAll(".nav-link")];
  const sections = links.map((l) => document.querySelector(l.getAttribute("href")));

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    let current = -1;
    sections.forEach((s, idx) => {
      if (s && s.getBoundingClientRect().top < 140) current = idx;
    });
    links.forEach((l, idx) => l.classList.toggle("active", idx === current));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// Live open/closed status using Pakistan time (7 days a week, 9:00 AM – 9:30 PM)
function setOpenStatus() {
  const pk = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
  const mins = pk.getHours() * 60 + pk.getMinutes();
  const open = mins >= 540 && mins < 1290;
  const dot = `<span class="live-dot inline-block w-2 h-2 rounded-full ${open ? "bg-[#00c389]" : "bg-rose-500"}"></span>`;
  const text = open ? "Open now" : "Closed";
  document.getElementById("open-status").innerHTML = `${dot}<span class="${open ? "text-[#7cf5c8]" : "text-rose-300"}">${text}</span>`;
  const pill = document.getElementById("hero-open-pill");
  if (!pill) return;
  pill.innerHTML = `${dot}${open ? "Open now" : "Closed · Opens 9:00 AM"}`;
  if (!open) pill.classList.replace("text-[#7cf5c8]", "text-rose-300");
}

/* ---------------- Events ---------------- */

let selectedPrintFiles = [];
const MAX_PRINT_FILES = 10;

function formatFileSize(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function escapePrintHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderPrintFilesList() {
  const label = document.getElementById("print-file-label");
  const listEl = document.getElementById("print-files-list");
  if (label) {
    label.textContent =
      selectedPrintFiles.length === 0
        ? "Choose documents or photos (multiple allowed)"
        : `+ Add more files (${selectedPrintFiles.length}/${MAX_PRINT_FILES} selected)`;
  }
  if (!listEl) return;
  if (selectedPrintFiles.length === 0) {
    listEl.innerHTML = "";
    listEl.classList.add("hidden");
    return;
  }
  listEl.classList.remove("hidden");
  listEl.innerHTML = selectedPrintFiles
    .map(
      (f, idx) => `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div class="min-w-0 flex items-center gap-2">
          <span class="font-bold text-violet-600 shrink-0">${idx + 1}.</span>
          <span class="font-semibold text-slate-800 truncate">${escapePrintHtml(f.name)}</span>
          <span class="text-[11px] text-slate-400 shrink-0">(${formatFileSize(f.size)})</span>
        </div>
        <button type="button" onclick="removePrintFile(${idx})" class="w-6 h-6 rounded-full hover:bg-rose-100 text-slate-400 hover:text-rose-600 flex items-center justify-center shrink-0 font-bold" aria-label="Remove file">&times;</button>
      </div>`
    )
    .join("");
}

function removePrintFile(index) {
  selectedPrintFiles.splice(index, 1);
  renderPrintFilesList();
}

function bindEvents() {
  // Mobile nav toggle
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  mobileBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mobileMenu.classList.add("hidden")));

  // Category filter buttons
  document.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      renderProducts();
    });
  });

  // Search input
  const productSearchEl = document.getElementById("product-search");
  if (productSearchEl) {
    productSearchEl.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderProducts();
    });
  }

  // Cart drawer controls
  document.getElementById("open-cart-btn").addEventListener("click", openCart);
  document.getElementById("close-cart-btn").addEventListener("click", closeCart);
  document.getElementById("cart-drawer").addEventListener("click", (e) => {
    if (e.target.id === "cart-drawer") closeCart();
  });

  // Close modals by clicking the backdrop or pressing Esc
  ["service-modal", "print-modal", "doorstep-modal", "repair-doorstep-modal", "checkout-modal"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("click", (e) => {
        if (e.target.id === id) closeModal(id);
      });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal("service-modal");
      closeModal("print-modal");
      closeModal("doorstep-modal");
      closeModal("repair-doorstep-modal");
      closeModal("checkout-modal");
      closeCart();
    }
  });

  // Enforce max 11 digits on customer phone inputs
  ["srv-phone", "print-phone", "doorstep-phone", "rep-phone", "mchk-phone"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        el.value = el.value.replace(/\D/g, "").slice(0, 11);
      });
    }
  });

  // Append chosen file(s) from any folder without overwriting previous picks
  document.getElementById("print-file").addEventListener("change", (e) => {
    const incoming = Array.from(e.target.files || []);
    let skippedLimit = false;
    for (const file of incoming) {
      const isDuplicate = selectedPrintFiles.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified
      );
      if (isDuplicate) continue;
      if (selectedPrintFiles.length >= MAX_PRINT_FILES) {
        skippedLimit = true;
        break;
      }
      selectedPrintFiles.push(file);
    }
    e.target.value = "";
    renderPrintFilesList();
    if (skippedLimit) {
      showToast(`Maximum ${MAX_PRINT_FILES} files allowed per order.`);
    }
  });

  // Proceed to Shopify-style Secure Checkout Modal
  const proceedBtn = document.getElementById("proceed-checkout-btn");
  if (proceedBtn) {
    proceedBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        showToast("Your shopping bag is empty.");
        return;
      }
      if (window.PMSStore) PMSStore.saveCart(cart);
      closeCart();
      openCheckoutModal();
    });
  }

  // Order Directly on WhatsApp
  document.getElementById("checkout-btn").addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Your shopping bag is empty.");
      return;
    }
    const lines = cart.map((item) => `- ${item.name} x${item.qty} (Rs. ${(item.price * item.qty).toLocaleString()})`);
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const msg = `Assalam-o-Alaikum Punjab Mobile Shop,\nI want to order:\n${lines.join("\n")}\n\nTotal: Rs. ${total.toLocaleString()}`;
    openWhatsApp(msg);
  });

  // Service request form
  document.getElementById("service-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("service-type-input").value;
    const subtypeWrap = document.getElementById("srv-subtype-wrap");
    const subtypeSelect = document.getElementById("srv-subtype");
    const subtypeLabel = document.getElementById("srv-subtype-label").textContent;
    const subtype = subtypeWrap && !subtypeWrap.classList.contains("hidden") ? subtypeSelect.value : "";
    const name = document.getElementById("srv-name").value.trim();
    const phone = document.getElementById("srv-phone").value.trim();
    const details = document.getElementById("srv-details").value.trim();
    const savedType = subtype ? `${type} — ${subtype}` : type;

    if (window.PMSStore) {
      PMSStore.addService({
        id: "SRV-" + Math.floor(203 + Math.random() * 790),
        type: savedType,
        name,
        phone,
        details,
        status: "Pending",
        createdAt: new Date().toISOString()
      });
    }

    const subtypeLine = subtype ? `\n*${subtypeLabel}:* ${subtype}` : "";
    const msg = `Assalam-o-Alaikum Punjab Mobile Shop,\n*Service Request:* ${type}${subtypeLine}\n*Name:* ${name}\n*Phone:* ${phone}\n*Details:* ${details}`;
    const isNadraOrGccNavttc = /nadra|pak id|tax|utility bill|1-bill|biometric|\bgcc\b|navttc/i.test(type);
    closeModal("service-modal");
    e.target.reset();
    openWhatsApp(msg, isNadraOrGccNavttc ? SERVICES_WHATSAPP : SHOP_WHATSAPP);
  });

  // Print order form (Option A: multiple real file uploads + download links)
  document.getElementById("print-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const chosenFiles = [...selectedPrintFiles];
    const fileNameSummary = chosenFiles.length
      ? chosenFiles.map((f) => f.name).join(", ")
      : "No file selected";
    const type = document.getElementById("print-type").value;
    const copies = document.getElementById("print-copies").value;
    const lam = document.getElementById("print-lamination").checked;
    const duplex = document.getElementById("print-duplex").checked;
    const name = document.getElementById("print-name").value.trim();
    const phone = document.getElementById("print-phone").value.trim();
    const note = document.getElementById("print-note") ? document.getElementById("print-note").value.trim() : "";
    const submitBtn = document.getElementById("print-submit-btn");

    const uploaded = [];
    if (chosenFiles.length > 0) {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = `Uploading ${chosenFiles.length} file${chosenFiles.length > 1 ? "s" : ""}...`;
      }
      try {
        for (const f of chosenFiles) {
          const fd = new FormData();
          fd.append("file", f);
          const res = await fetch("upload.php", { method: "POST", body: fd });
          const data = await res.json();
          if (res.ok && data.ok && data.fileUrl) {
            uploaded.push({ fileName: f.name, fileUrl: data.fileUrl });
          }
        }
      } catch (err) {
        console.warn("Upload skipped or failed:", err);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i> Submit Print Order`;
          icons();
        }
      }
    }

    if (window.PMSStore) {
      PMSStore.addPrint({
        id: "PRT-" + Math.floor(302 + Math.random() * 690),
        fileName: fileNameSummary,
        fileUrl: uploaded[0] ? uploaded[0].fileUrl : "",
        fileUrls: uploaded,
        printType: type,
        copies: Number(copies),
        lamination: lam,
        duplex,
        note,
        name,
        phone,
        status: "Pending",
        createdAt: new Date().toISOString()
      });
    }

    const filesBlock = uploaded.length
      ? uploaded.map((u, idx) => `${idx + 1}. *${u.fileName}*\n${u.fileUrl}`).join("\n\n")
      : `• ${fileNameSummary} _(attach in WhatsApp if needed)_`;

    const msg =
      `Assalam-o-Alaikum Punjab Mobile Shop,\n\n` +
      `*PHOTO STUDIO / PRINT ORDER*\n` +
      `--------------------------------\n` +
      `*Customer Details:*\n` +
      `• Name: ${name}\n` +
      `• Phone: ${phone}\n\n` +
      `*Print Specifications:*\n` +
      `• Type: ${type}\n` +
      `• Copies: ${copies}\n` +
      `• Front & Back: ${duplex ? "Yes" : "No"}\n` +
      `• Lamination: ${lam ? "Yes" : "No"}\n` +
      (note ? `• Message: ${note}\n` : "") +
      `\n*Attached Files (${chosenFiles.length}):*\n` +
      `${filesBlock}`;
    closeModal("print-modal");
    e.target.reset();
    document.getElementById("print-file-label").textContent = "Choose documents or photos (multiple allowed)";
    openWhatsApp(msg);
    showToast(uploaded.length ? `${uploaded.length} file(s) uploaded! Opening WhatsApp...` : "Opening WhatsApp with your print order...");
  });
}

/* ---------------- Products ---------------- */

function renderProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  const filtered = PRODUCTS.filter((p) => {
    const matchesCat = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery) || p.category.toLowerCase().includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full flex flex-col items-center gap-3 py-16 text-slate-500 text-sm animate-fade-up">
      <span class="icon-tile w-14 h-14 bg-slate-100 text-slate-400"><i data-lucide="search" class="w-6 h-6"></i></span>
      No accessories matched your search.</div>`;
    icons();
    return;
  }

  grid.innerHTML = filtered
    .map(
      (p, i) => `
      <div class="card p-4 flex flex-col justify-between animate-fade-up" style="animation-delay:${i * 70}ms">
        <div>
          <div class="product-visual h-44 rounded-2xl flex items-center justify-center mb-5 relative overflow-hidden" style="--tint:${p.tint}">
            <i data-lucide="${p.icon}" class="w-20 h-20" style="color:${p.color};stroke-width:1.6"></i>
            <span class="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-ink shadow-sm">${p.badge}</span>
          </div>
          <div class="px-1">
            <div class="text-[11px] font-extrabold uppercase tracking-[0.14em]" style="color:${p.color}">${p.category}</div>
            <h3 class="font-display font-bold text-ink mt-1 leading-snug">${p.name}</h3>
            <div class="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5"><i data-lucide="badge-check" class="w-3.5 h-3.5 text-[#00c389]"></i>${p.warranty}</div>
          </div>
        </div>
        <div class="mt-5 pt-4 px-1 border-t border-slate-100 flex items-center justify-between">
          <span class="font-display text-xl font-extrabold text-ink">Rs. ${p.price.toLocaleString()}</span>
          <button onclick="addToCart(${p.id})" class="btn btn-acc h-10 px-4 text-xs">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add
          </button>
        </div>
      </div>`
    )
    .join("");
  icons();
}

/* ---------------- Cart ---------------- */

function addToCart(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  if (window.PMSStore) PMSStore.saveCart(cart);
  updateCartUI();
  const badge = document.getElementById("cart-count");
  badge.classList.remove("bump");
  void badge.offsetWidth; // restart animation
  badge.classList.add("bump");
  showToast(`Added "${product.name}" to cart`);
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  if (window.PMSStore) PMSStore.saveCart(cart);
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  if (window.PMSStore) PMSStore.saveCart(cart);
  updateCartUI();
}

function updateCartUI() {
  const settings = window.PMSStore ? PMSStore.getSettings() : { codFee: 150, freeShippingThreshold: 3000 };
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.codFee;
  const totalDue = subtotal + shipping;

  document.getElementById("cart-count").textContent = count;
  const bagCount = document.getElementById("drawer-bag-count");
  if (bagCount) bagCount.textContent = count;

  const shipText = document.getElementById("bag-shipping-text");
  if (shipText) {
    if (subtotal === 0) {
      shipText.innerHTML = `Free delivery on orders over <strong>Rs. ${settings.freeShippingThreshold.toLocaleString()}</strong>!`;
    } else if (subtotal >= settings.freeShippingThreshold) {
      shipText.innerHTML = `You qualify for <strong>FREE Shipping</strong> across Rawalpindi &amp; Islamabad!`;
    } else {
      const diff = settings.freeShippingThreshold - subtotal;
      shipText.innerHTML = `Add <strong>Rs. ${diff.toLocaleString()}</strong> more for <strong>FREE Shipping</strong>!`;
    }
  }

  const subEl = document.getElementById("bag-subtotal");
  if (subEl) subEl.textContent = `Rs. ${subtotal.toLocaleString()}`;
  const shipEl = document.getElementById("bag-shipping-fee");
  if (shipEl) {
    shipEl.textContent = shipping === 0 ? "FREE" : `Rs. ${shipping.toLocaleString()}`;
    shipEl.className = shipping === 0 ? "font-bold text-emerald-700" : "font-bold text-ink";
  }
  document.getElementById("cart-total").textContent = `Rs. ${totalDue.toLocaleString()}`;

  const container = document.getElementById("cart-items");
  if (cart.length === 0) {
    container.innerHTML = `<div class="flex flex-col items-center text-center gap-3 text-slate-400 text-sm py-16">
      <span class="icon-tile w-16 h-16 bg-slate-100 text-slate-300"><i data-lucide="shopping-bag" class="w-7 h-7"></i></span>
      Your shopping bag is empty.<br/>Add accessories to order.</div>`;
    icons();
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="flex items-start gap-3.5 pb-4 border-b border-slate-100 animate-fade-up">
        <div class="w-16 h-16 shrink-0 rounded-xl flex items-center justify-center border border-slate-200" style="background:${item.tint};color:${item.color}"><i data-lucide="${item.icon}" class="w-7 h-7"></i></div>
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <div class="text-sm font-bold text-ink leading-snug">${item.name}</div>
            <button onclick="removeFromCart(${item.id})" class="text-slate-400 hover:text-rose-600 p-0.5 shrink-0" aria-label="Remove item"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
          </div>
          <div class="mt-3 flex items-center justify-between">
            <div class="inline-flex items-center border border-slate-200 rounded-lg bg-white">
              <button onclick="changeQty(${item.id}, -1)" class="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 text-sm font-bold" aria-label="Decrease">-</button>
              <span class="text-xs font-bold w-6 text-center text-ink">${item.qty}</span>
              <button onclick="changeQty(${item.id}, 1)" class="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 text-sm font-bold" aria-label="Increase">+</button>
            </div>
            <span class="text-sm font-bold text-ink">Rs. ${(item.price * item.qty).toLocaleString()}</span>
          </div>
        </div>
      </div>`
    )
    .join("");
  icons();
}

function openCart() {
  if (window.PMSStore) PMSStore.saveCart(cart);
  updateCartUI();
  document.getElementById("cart-drawer").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  document.getElementById("cart-drawer").classList.remove("open");
  document.body.style.overflow = "";
}

/* ---------------- Modals ---------------- */

const SERVICE_FORM_CONFIGS = [
  {
    match: /utility bill|1-bill/i,
    subtypeLabel: "Bill Type",
    options: [
      "Electricity Bill (IESCO / WAPDA)",
      "Sui Gas Bill (SNGPL)",
      "Water & Sanitation (WASA)",
      "Internet / Phone (Nayatel / PTCL / CharJi)",
      "1-Bill Invoice / Challan",
      "Other Utility Bill"
    ],
    detailsLabel: "Consumer / Reference No. & Amount",
    detailsPlaceholder: "Enter Consumer / Reference No., billing month, and amount..."
  },
  {
    match: /fee & tax|token tax/i,
    subtypeLabel: "Tax / Fee Type",
    options: [
      "Punjab Token Tax",
      "Islamabad Token Tax",
      "Smart Card Conversion",
      "Property Tax",
      "FBR Tax",
      "NADRA Fee",
      "Arms Licence Fee",
      "Traffic Violation Challan (E-Challan Punjab)",
      "Other Government Fee / Tax"
    ],
    detailsLabel: "PSID / Challan / Vehicle No. & Amount",
    detailsPlaceholder: "Enter PSID / Challan No., Vehicle Registration No. (if applicable), and amount..."
  },
  {
    match: /tracking id|pak id|nadra/i,
    subtypeLabel: "Application / Fee Type",
    options: [
      "NADRA ID Card Tracking ID",
      "Pak ID Mobile App Fee",
      "FRC (Family Registration Certificate) Fee",
      "CRC / B-Form Fee",
      "CNIC / NICOP Renewal Fee",
      "Other NADRA Fee"
    ],
    detailsLabel: "Tracking ID & Amount",
    detailsPlaceholder: "Enter NADRA / Pak ID Tracking ID and fee amount..."
  },
  {
    match: /easypaisa/i,
    subtypeLabel: "Easypaisa Service Type",
    options: [
      "Cash Deposit",
      "Cash Withdrawal",
      "Send Money / Bank Transfer",
      "Mobile Load / Package",
      "Bill / Challan Payment",
      "Dormancy Removal",
      "Account Biometric / Inquiry"
    ],
    detailsLabel: "Account No. / Amount & Details",
    detailsPlaceholder: "Enter Easypaisa account/mobile number, receiver details, and amount..."
  },
  {
    match: /jazzcash/i,
    subtypeLabel: "JazzCash Service Type",
    options: [
      "Cash Deposit",
      "Cash Withdrawal",
      "Send Money / Bank Transfer",
      "Mobile Load / Package",
      "Bill / Challan Payment",
      "Dormancy Removal",
      "Account Biometric / Inquiry"
    ],
    detailsLabel: "Account No. / Amount & Details",
    detailsPlaceholder: "Enter JazzCash account/mobile number, receiver details, and amount..."
  },
  {
    match: /\bgcc\b/i,
    subtypeLabel: "GCC Country",
    options: [
      "Saudi Arabia (KSA)",
      "United Arab Emirates (UAE)",
      "Qatar",
      "Oman",
      "Kuwait",
      "Bahrain"
    ],
    detailsLabel: "Passport No., CNIC & City",
    detailsPlaceholder: "Enter Passport Number, CNIC, preferred city/medical center, or slip details..."
  },
  {
    match: /navttc/i,
    subtypeLabel: "NAVTTC Service Type",
    options: [
      "Takamol / Skill Verification Test",
      "NAVTTC Trade Appointment",
      "Result / Certificate Check",
      "Other NAVTTC Service"
    ],
    detailsLabel: "Passport No., CNIC & Trade",
    detailsPlaceholder: "Enter Passport Number, CNIC, and trade name..."
  },
  {
    match: /mobile repair/i,
    subtypeLabel: "Service Mode",
    options: [
      "In-Shop Repair",
      "Doorstep Pickup & Drop-off"
    ],
    detailsLabel: "Phone Model & Issue Details",
    detailsPlaceholder: "Enter phone brand/model, exact fault, and pickup address (if doorstep)..."
  }
];

function getServiceFormConfig(serviceTitle) {
  return (
    SERVICE_FORM_CONFIGS.find((cfg) => cfg.match.test(serviceTitle || "")) || {
      subtypeLabel: "",
      options: null,
      detailsLabel: "Details / Message",
      detailsPlaceholder: "Write your question, model/service details, or requirements..."
    }
  );
}

function openServiceModal(serviceTitle) {
  document.getElementById("service-type-input").value = serviceTitle;
  document.getElementById("service-modal-subtitle").textContent = serviceTitle;

  const cfg = getServiceFormConfig(serviceTitle);
  const subtypeWrap = document.getElementById("srv-subtype-wrap");
  const subtypeLabelEl = document.getElementById("srv-subtype-label");
  const subtypeSelect = document.getElementById("srv-subtype");
  const detailsLabelEl = document.getElementById("srv-details-label");
  const detailsInput = document.getElementById("srv-details");

  if (cfg.options && cfg.options.length > 0) {
    subtypeLabelEl.textContent = cfg.subtypeLabel;
    subtypeSelect.innerHTML =
      `<option value="">— Select ${cfg.subtypeLabel} —</option>` +
      cfg.options.map((opt) => `<option value="${opt}">${opt}</option>`).join("");
    subtypeSelect.required = true;
    subtypeWrap.classList.remove("hidden");
  } else {
    subtypeSelect.innerHTML = "";
    subtypeSelect.required = false;
    subtypeWrap.classList.add("hidden");
  }

  detailsLabelEl.textContent = cfg.detailsLabel;
  detailsInput.placeholder = cfg.detailsPlaceholder;

  document.getElementById("service-modal").classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("srv-name").focus(), 300);
}

function openPrintModal() {
  document.getElementById("print-modal").classList.add("open");
  document.body.style.overflow = "hidden";
}

function openDoorstepModal() {
  document.getElementById("doorstep-modal").classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("doorstep-name").focus(), 300);
}

function openRepairDoorstepModal() {
  document.getElementById("repair-doorstep-modal").classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("rep-name").focus(), 300);
}

const SHOP_LAT = 33.62605;
const SHOP_LNG = 73.06790;
const DOORSTEP_RADIUS_KM = 3.0;

function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function showDoorstepDistance(distMsg, latitude, longitude) {
  if (!distMsg) return;
  const km = distanceKm(SHOP_LAT, SHOP_LNG, latitude, longitude);
  distMsg.classList.remove("hidden", "text-emerald-700", "text-amber-700");
  if (km <= DOORSTEP_RADIUS_KM) {
    distMsg.textContent = `✓ Within ${DOORSTEP_RADIUS_KM} km radius (${km.toFixed(2)} km from shop)`;
    distMsg.classList.add("text-emerald-700");
  } else {
    distMsg.textContent = `⚠ ~${km.toFixed(2)} km from shop (Doorstep service is for within ${DOORSTEP_RADIUS_KM} km of Asghar Mall Rd)`;
    distMsg.classList.add("text-amber-700");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const repGpsBtn = document.getElementById("rep-gps-btn");
  const repAddr = document.getElementById("rep-address");
  const repDistMsg = document.getElementById("rep-dist-msg");
  const repForm = document.getElementById("repair-doorstep-form");

  if (repGpsBtn && repAddr) {
    repGpsBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("GPS not supported. Please type your pickup address.");
        return;
      }
      repGpsBtn.textContent = "Locating...";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          repAddr.value = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
          showDoorstepDistance(repDistMsg, latitude, longitude);
          repGpsBtn.innerHTML = `<i data-lucide="crosshair" class="w-3.5 h-3.5"></i> Use My GPS Pin`;
          icons();
        },
        () => {
          repGpsBtn.innerHTML = `<i data-lucide="crosshair" class="w-3.5 h-3.5"></i> Use My GPS Pin`;
          icons();
          showToast("Location permission denied. Please enter your address.");
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  if (repForm) {
    repForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("rep-name").value.trim();
      const phone = document.getElementById("rep-phone").value.trim();
      const device = document.getElementById("rep-device").value.trim();
      const address = repAddr.value.trim();

      if (window.PMSStore) {
        PMSStore.addService({
          id: "SRV-" + Math.floor(203 + Math.random() * 790),
          type: `Doorstep Mobile Repair (Pickup & Drop-off) — ${device}`,
          name,
          phone,
          details: `Pickup/Drop-off Location: ${address}`,
          status: "Pending",
          createdAt: new Date().toISOString()
        });
      }

      const msg =
        `Assalam-o-Alaikum Punjab Mobile Shop,\n` +
        `*Doorstep Mobile Repair (Pickup & Drop-off — Within 3 km)*\n` +
        `*Name:* ${name}\n` +
        `*Phone:* ${phone}\n` +
        `*Phone & Issue:* ${device}\n` +
        `*Pickup/Drop-off Location:* ${address}`;

      closeModal("repair-doorstep-modal");
      repForm.reset();
      if (repDistMsg) repDistMsg.classList.add("hidden");
      openWhatsApp(msg);
    });
  }
});

// Doorstep GPS Pin & Form Handler
(function initDoorstep() {
  document.addEventListener("DOMContentLoaded", () => {
    const pinBtn = document.getElementById("detect-pin-btn");
    const pinInput = document.getElementById("doorstep-pin");
    const distMsg = document.getElementById("doorstep-dist-msg");
    const form = document.getElementById("doorstep-form");

    if (pinBtn) {
      pinBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
          showToast("GPS not supported. Please paste your Google Maps pin link.");
          return;
        }
        pinBtn.textContent = "Locating...";
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            pinInput.value = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
            showDoorstepDistance(distMsg, latitude, longitude);
            pinBtn.innerHTML = `<i data-lucide="crosshair" class="w-3.5 h-3.5"></i> Use My GPS Pin`;
            icons();
          },
          () => {
            pinBtn.innerHTML = `<i data-lucide="crosshair" class="w-3.5 h-3.5"></i> Use My GPS Pin`;
            icons();
            showToast("Location permission denied. Paste your Google Maps pin link.");
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("doorstep-name").value.trim();
        const phone = document.getElementById("doorstep-phone").value.trim();
        const purpose = document.getElementById("doorstep-purpose").value;
        const pin = pinInput.value.trim();

        if (window.PMSStore) {
          PMSStore.addService({
            id: "SRV-" + Math.floor(203 + Math.random() * 790),
            type: `Doorstep Biometric (Rs. 2,000) — ${purpose}`,
            name,
            phone,
            details: `PIN Location: ${pin}`,
            status: "Pending",
            createdAt: new Date().toISOString()
          });
        }

        const msg =
          `Assalam-o-Alaikum Punjab Mobile Shop,\n` +
          `*Doorstep Biometric Verification (Within 3 km)*\n` +
          `*Name:* ${name}\n` +
          `*Phone:* ${phone}\n` +
          `*Purpose:* ${purpose}\n` +
          `*PIN Location:* ${pin}\n` +
          `*Doorstep Charges:* Rs. 2,000`;

        closeModal("doorstep-modal");
        form.reset();
        if (distMsg) distMsg.classList.add("hidden");
        openWhatsApp(msg, SERVICES_WHATSAPP);
      });
    }
  });
})();

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  document.body.style.overflow = "";
  if (id === "print-modal") {
    const form = document.getElementById("print-form");
    const fileInput = document.getElementById("print-file");
    selectedPrintFiles = [];
    if (form) form.reset();
    if (fileInput) fileInput.value = "";
    renderPrintFilesList();
  }
}

/* ---------------- WhatsApp + toast ---------------- */

const SERVICES_WHATSAPP = "923030504064";

function openWhatsApp(message, targetPhone = SHOP_WHATSAPP) {
  const url = `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
  const w = window.open(url, "_blank");
  if (!w || w.closed || typeof w.closed === "undefined") {
    window.location.href = url;
  }
  showToast("Opening WhatsApp with your request...");
}

function showToast(text) {
  const toast = document.getElementById("toast");
  document.getElementById("toast-text").textContent = text;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Shopify-Style Secure Checkout Modal ---------------- */

let lastModalOrder = null;

function openCheckoutModal() {
  const form = document.getElementById("modal-checkout-form");
  const success = document.getElementById("mchk-success");
  if (form) form.classList.remove("hidden");
  if (success) success.classList.add("hidden");
  updateModalCheckoutTotals();
  document.getElementById("checkout-modal").classList.add("open");
  document.body.style.overflow = "hidden";
  icons();
}

function updateModalCheckoutTotals() {
  const settings = window.PMSStore ? PMSStore.getSettings() : { codFee: 150, freeShippingThreshold: 3000 };
  const city = document.getElementById("mchk-city")?.value || "Rawalpindi";
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = city === "Shop Pickup" || subtotal >= settings.freeShippingThreshold ? 0 : settings.codFee;
  const total = subtotal + shipping;

  document.getElementById("mchk-items-count").textContent = count;
  document.getElementById("mchk-subtotal").textContent = `Rs. ${subtotal.toLocaleString()}`;
  const shipEl = document.getElementById("mchk-shipping");
  shipEl.textContent = shipping === 0 ? "FREE" : `Rs. ${shipping.toLocaleString()}`;
  shipEl.className = shipping === 0 ? "font-bold text-emerald-700" : "font-bold text-ink";
  document.getElementById("mchk-total").textContent = `Rs. ${total.toLocaleString()}`;
  document.getElementById("mchk-submit-label").textContent =
    shipping === 0 ? "COMPLETE ORDER (FREE DELIVERY)" : `COMPLETE ORDER (Rs. ${total.toLocaleString()})`;
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.initSearchableCityPicker) {
    window.initSearchableCityPicker({
      inputId: "mchk-city",
      containerId: "mchk-city-picker",
      defaultValue: "Rawalpindi",
      includeShopPickup: true
    });
  }
  const cityEl = document.getElementById("mchk-city");
  if (cityEl) cityEl.addEventListener("change", updateModalCheckoutTotals);

  document.querySelectorAll('input[name="mchkPayment"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll(".mchk-pay-card").forEach((c) => {
        c.classList.remove("border-2", "border-slate-900");
        c.classList.add("border", "border-slate-200");
      });
      const card = radio.closest(".mchk-pay-card");
      card.classList.remove("border", "border-slate-200");
      card.classList.add("border-2", "border-slate-900");

      const tidWrap = document.getElementById("mchk-tid-wrap");
      const tidInput = document.getElementById("mchk-tid");
      if (radio.value === "JazzCash / Raast") {
        tidWrap.classList.remove("hidden");
        tidInput.required = true;
      } else {
        tidWrap.classList.add("hidden");
        tidInput.required = false;
      }
    });
  });

  const form = document.getElementById("modal-checkout-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (cart.length === 0) return;

      const settings = window.PMSStore ? PMSStore.getSettings() : { codFee: 150, freeShippingThreshold: 3000, whatsapp: SHOP_WHATSAPP };
      const city = document.getElementById("mchk-city").value;
      const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const shipping = city === "Shop Pickup" || subtotal >= settings.freeShippingThreshold ? 0 : settings.codFee;
      const total = subtotal + shipping;
      const paymentMethod = document.querySelector('input[name="mchkPayment"]:checked').value;

      const order = {
        id: "PMS-" + Math.floor(1042 + Math.random() * 8900),
        customerName: document.getElementById("mchk-name").value.trim(),
        phone: document.getElementById("mchk-phone").value.trim(),
        deliveryMethod: city === "Shop Pickup" ? "pickup" : "cod",
        city,
        address: document.getElementById("mchk-address").value.trim(),
        paymentMethod,
        tid: document.getElementById("mchk-tid").value.trim(),
        note: document.getElementById("mchk-note").value.trim(),
        items: cart.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        subtotal,
        discount: 0,
        shipping,
        total,
        status: "Pending",
        createdAt: new Date().toISOString()
      };

      if (window.PMSStore) {
        PMSStore.addOrder(order);
        PMSStore.saveCart([]);
      }
      cart = [];
      updateCartUI();
      lastModalOrder = order;
      form.reset();
      document.getElementById("mchk-tid-wrap").classList.add("hidden");

      form.classList.add("hidden");
      document.getElementById("mchk-order-id").textContent = `Order #${order.id}`;
      document.getElementById("mchk-success").classList.remove("hidden");
      icons();
    });
  }

  const waReceiptBtn = document.getElementById("mchk-wa-receipt-btn");
  if (waReceiptBtn) {
    waReceiptBtn.addEventListener("click", () => {
      if (!lastModalOrder) return;
      const o = lastModalOrder;
      const lines = o.items.map((i) => `- ${i.name} x${i.qty} (Rs. ${(i.price * i.qty).toLocaleString()})`);
      const msg =
        `Assalam-o-Alaikum Punjab Mobile Shop,\n` +
        `*Order ID:* ${o.id}\n` +
        `*Name:* ${o.customerName}\n` +
        `*Phone:* ${o.phone}\n` +
        `*Items:*\n${lines.join("\n")}\n\n` +
        `*Total:* Rs. ${o.total.toLocaleString()}\n` +
        `*Address:* ${o.address} (${o.city})\n` +
        `*Payment:* ${o.paymentMethod}${o.tid ? ` (TID: ${o.tid})` : ""}`;
      openWhatsApp(msg);
    });
  }
});

/* ---------------- Featured Packages Preview (4 cards on Homepage) ---------------- */

function renderFeaturedPackages() {
  const grid = document.getElementById("featured-packages-grid");
  if (!grid || !window.PMSStore) return;

  const all = PMSStore.getPackages();
  const networks = [
    { key: "Zong", logo: `<span class="bg-white rounded-xl w-20 h-9 overflow-hidden border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/zong.png" alt="Zong" class="max-h-full max-w-full object-contain scale-[1.3]" /></span>` },
    { key: "Jazz", logo: `<span class="bg-white rounded-xl w-20 h-9 overflow-hidden border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/jazz.jpg" alt="Jazz" class="max-h-full max-w-full object-contain scale-150" /></span>` },
    { key: "Ufone", logo: `<span class="bg-white rounded-xl w-20 h-9 p-1.5 border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/ufone.png" alt="Ufone" class="max-h-full max-w-full object-contain" /></span>` },
    { key: "ONIC", logo: `<span class="bg-white rounded-xl w-20 h-9 p-1.5 border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/onic.png" alt="ONIC" class="max-h-full max-w-full object-contain" /></span>` }
  ];

  grid.innerHTML = networks
    .map((net) => {
      const p = all.find((x) => x.network === net.key);
      if (!p) return "";
      return `
      <div class="card p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            ${net.logo}
            <span class="text-[11px] font-bold text-slate-500">${p.durationLabel}</span>
          </div>
          <h3 class="font-display font-bold text-base text-ink leading-snug mb-3">${p.name}</h3>
          <div class="text-xs text-slate-600 space-y-1">
            <div><strong class="text-ink">Data:</strong> ${p.data}</div>
            <div><strong class="text-ink">Mins:</strong> ${p.onNet}${p.offNet && p.offNet !== "—" ? ` • ${p.offNet} Off-Net` : ""}</div>
          </div>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] font-semibold text-slate-400">Counter Price</span>
          <span class="font-display text-xl font-extrabold text-ink">Rs. ${Number(p.price).toLocaleString()}</span>
        </div>
      </div>`;
    })
    .join("");
}

/* ---------------- Featured Accessories & Phones Preview (Homepage) ---------------- */

function renderFeaturedAccessories() {
  const grid = document.getElementById("featured-accessories-grid");
  if (!grid || !window.PMSStore) return;
  const items = PMSStore.getProducts().slice(0, 3);
  grid.innerHTML = items
    .map((p) => {
      const imgs = p.images && p.images.length ? p.images : p.image ? [p.image] : [];
      const mainImg = imgs[0] || "";
      const mediaHtml = mainImg
        ? `<div class="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
             <img src="${mainImg}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
             ${p.badge ? `<span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-ink text-[10px] font-extrabold shadow-sm">${p.badge}</span>` : ""}
           </div>`
        : `<div class="relative w-full aspect-[4/3] flex items-center justify-center" style="background:${p.tint || "#fff4d6"}">
             <i data-lucide="${p.icon || "package"}" class="w-14 h-14" style="color:${p.color || "#f59e0b"}"></i>
             ${p.badge ? `<span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-ink text-[10px] font-extrabold shadow-sm">${p.badge}</span>` : ""}
           </div>`;
      return `
      <a href="accessories.html" class="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-amber-300 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between">
        <div>
          ${mediaHtml}
          <div class="p-5 pb-3">
            <div class="text-[11px] font-bold uppercase tracking-wider text-amber-700 mb-1">${p.category}</div>
            <h3 class="font-display font-bold text-base text-ink leading-snug group-hover:text-amber-700 transition">${p.name}</h3>
            <div class="text-xs text-slate-500 mt-1.5">${p.warranty || "Shop Warranty"}</div>
          </div>
        </div>
        <div class="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] font-semibold text-slate-400">View &amp; Order</span>
          <span class="font-display text-xl font-extrabold text-ink">Rs. ${Number(p.price).toLocaleString()}</span>
        </div>
      </a>`;
    })
    .join("");
  icons();
}

function renderFeaturedPhones() {
  const grid = document.getElementById("featured-phones-grid");
  if (!grid || !window.PMSStore) return;
  const items = PMSStore.getPhones().slice(0, 3);
  grid.innerHTML = items
    .map((ph) => {
      const imgs = ph.images && ph.images.length ? ph.images : ph.image ? [ph.image] : [];
      const mainImg = imgs[0] || "";
      const condClass = ph.condition === "Brand New" ? "bg-emerald-600 text-white" : "bg-sky-600 text-white";
      const mediaHtml = mainImg
        ? `<div class="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
             <img src="${mainImg}" alt="${ph.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
             <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full ${condClass} text-[10px] font-extrabold shadow-sm">${ph.condition}</span>
           </div>`
        : `<div class="relative w-full aspect-[4/3] bg-blue-50/70 flex items-center justify-center">
             <i data-lucide="smartphone" class="w-14 h-14 text-blue-600"></i>
             <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full ${condClass} text-[10px] font-extrabold shadow-sm">${ph.condition}</span>
           </div>`;
      return `
      <a href="phones.html" class="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between">
        <div>
          ${mediaHtml}
          <div class="p-5 pb-3">
            <div class="text-[11px] font-bold uppercase tracking-wider text-blue-700 mb-1">${ph.brand}</div>
            <h3 class="font-display font-bold text-base text-ink leading-snug group-hover:text-blue-700 transition">${ph.name}</h3>
            <div class="text-xs text-slate-500 mt-1.5 line-clamp-2">${ph.specs || ""}</div>
          </div>
        </div>
        <div class="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] font-semibold text-slate-400">View Details</span>
          <span class="font-display text-xl font-extrabold text-ink">Rs. ${Number(ph.price).toLocaleString()}</span>
        </div>
      </a>`;
    })
    .join("");
  icons();
}

/* ---------------- Mobile Phones Store ---------------- */

let activePhoneBrand = "All";
let activePhoneCond = "All";
let phoneSearch = "";

function renderPhones() {
  const grid = document.getElementById("phones-grid");
  if (!grid || !window.PMSStore) return;

  const list = PMSStore.getPhones().filter((ph) => {
    const matchBrand = activePhoneBrand === "All" || ph.brand === activePhoneBrand;
    const matchCond = activePhoneCond === "All" || ph.condition === activePhoneCond;
    const matchSearch =
      !phoneSearch ||
      ph.name.toLowerCase().includes(phoneSearch) ||
      ph.brand.toLowerCase().includes(phoneSearch) ||
      ph.specs.toLowerCase().includes(phoneSearch);
    return matchBrand && matchCond && matchSearch;
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="col-span-full flex flex-col items-center text-center gap-3 py-14 text-slate-400 text-sm">
      <span class="icon-tile w-14 h-14 bg-slate-100 text-slate-400"><i data-lucide="smartphone" class="w-6 h-6"></i></span>
      No mobile phones matched your filter.</div>`;
    icons();
    return;
  }

  grid.innerHTML = list
    .map(
      (ph, i) => `
      <div class="card p-5 flex flex-col justify-between animate-fade-up" style="animation-delay:${i * 55}ms">
        <div>
          <div class="product-visual h-40 rounded-2xl flex items-center justify-center mb-4 relative overflow-hidden" style="--tint:#dbeafe">
            <i data-lucide="smartphone" class="w-16 h-16 text-blue-600" style="stroke-width:1.6"></i>
            <span class="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/95 text-ink shadow-sm">${ph.badge || ph.condition}</span>
            <span class="absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white">${ph.condition}</span>
          </div>
          <div class="px-1">
            <div class="text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-600">${ph.brand}</div>
            <h3 class="font-display font-bold text-ink mt-1 leading-snug">${ph.name}</h3>
            <p class="text-xs text-slate-600 mt-1.5">${ph.specs}</p>
            <div class="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5"><i data-lucide="badge-check" class="w-3.5 h-3.5 text-[#00c389]"></i>${ph.warranty}</div>
          </div>
        </div>
        <div class="mt-5 pt-4 px-1 border-t border-slate-100 flex items-center justify-between gap-2">
          <span class="font-display text-xl font-extrabold text-ink">Rs. ${Number(ph.price).toLocaleString()}</span>
          <div class="flex items-center gap-1.5">
            <button onclick="openServiceModal('Mobile Phone Inquiry — ${ph.name.replace(/'/g, "")}')" class="btn h-10 px-3 text-xs bg-slate-100 hover:bg-slate-200 text-ink" aria-label="Inquire on WhatsApp">
              <i data-lucide="message-circle" class="w-3.5 h-3.5 text-[#25d366]"></i>
            </button>
            <button onclick="addPhoneToCart(${ph.id})" class="btn btn-acc h-10 px-3.5 text-xs">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add
            </button>
          </div>
        </div>
      </div>`
    )
    .join("");
  icons();
}

function addPhoneToCart(id) {
  if (!window.PMSStore) return;
  const phone = PMSStore.getPhones().find((p) => p.id === id);
  if (!phone) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: phone.id,
      name: phone.name,
      category: phone.brand,
      price: phone.price,
      icon: "smartphone",
      tint: "#dbeafe",
      color: "#2563eb",
      qty: 1
    });
  }
  PMSStore.saveCart(cart);
  updateCartUI();
  const badge = document.getElementById("cart-count");
  badge.classList.remove("bump");
  void badge.offsetWidth;
  badge.classList.add("bump");
  showToast(`Added "${phone.name}" to bag`);
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".phone-brand-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".phone-brand-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePhoneBrand = btn.dataset.brand;
      renderPhones();
    });
  });

  document.querySelectorAll(".phone-cond-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".phone-cond-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePhoneCond = btn.dataset.cond;
      renderPhones();
    });
  });

  const phoneSearchEl = document.getElementById("phone-search");
  if (phoneSearchEl) {
    phoneSearchEl.addEventListener("input", (e) => {
      phoneSearch = e.target.value.trim().toLowerCase();
      renderPhones();
    });
  }
});
