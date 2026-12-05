let checkoutCart = [];
let settings = PMSStore.getSettings();
let appliedPromo = null;
let lastPlacedOrder = null;

document.addEventListener("DOMContentLoaded", () => {
  if (window.initSearchableCityPicker) {
    window.initSearchableCityPicker({
      inputId: "chk-city",
      containerId: "chk-city-picker",
      defaultValue: "Rawalpindi",
      includeShopPickup: false
    });
  }
  checkoutCart = PMSStore.getCart();
  settings = PMSStore.getSettings();

  if (checkoutCart.length === 0) {
    document.getElementById("checkout-form").classList.add("hidden");
    document.getElementById("empty-state").classList.remove("hidden");
  }

  renderSummary();
  bindCheckoutEvents();
  if (window.lucide) lucide.createIcons();
});

function getSubtotal() {
  return checkoutCart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getDeliveryMethod() {
  const checked = document.querySelector('input[name="deliveryMethod"]:checked');
  return checked ? checked.value : "pickup";
}

function getShippingCost(subtotal) {
  if (getDeliveryMethod() === "pickup") return 0;
  if (subtotal >= settings.freeShippingThreshold) return 0;
  return settings.codFee;
}

function renderSummary() {
  const container = document.getElementById("summary-items");
  if (checkoutCart.length === 0) {
    container.innerHTML = `<div class="text-xs text-slate-400 py-4">No items in cart.</div>`;
  } else {
    container.innerHTML = checkoutCart
      .map(
        (item) => `
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="relative w-12 h-12 rounded-xl border border-slate-200 bg-white flex items-center justify-center shrink-0" style="background:${item.tint || "#f1f5f9"};color:${item.color || "#0b1623"}">
            <i data-lucide="${item.icon || "package"}" class="w-5 h-5"></i>
            <span class="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-700 text-white text-[10px] font-bold flex items-center justify-center">${item.qty}</span>
          </div>
          <div>
            <div class="text-sm font-semibold text-[#0b1623] leading-snug">${item.name}</div>
            <div class="text-xs text-slate-500">${item.category}</div>
          </div>
        </div>
        <div class="text-sm font-bold text-[#0b1623] shrink-0">Rs. ${(item.price * item.qty).toLocaleString()}</div>
      </div>`
      )
      .join("");
  }

  const subtotal = getSubtotal();
  const discount = appliedPromo ? Math.round((subtotal * appliedPromo.percent) / 100) : 0;
  const shipping = getShippingCost(subtotal - discount);
  const total = Math.max(0, subtotal - discount + shipping);

  document.getElementById("sum-subtotal").textContent = `Rs. ${subtotal.toLocaleString()}`;

  const discRow = document.getElementById("discount-row");
  if (discount > 0) {
    discRow.classList.remove("hidden");
    discRow.classList.add("flex");
    document.getElementById("discount-code-label").textContent = appliedPromo.code;
    document.getElementById("sum-discount").textContent = `- Rs. ${discount.toLocaleString()}`;
  } else {
    discRow.classList.add("hidden");
    discRow.classList.remove("flex");
  }

  document.getElementById("sum-shipping").textContent = shipping === 0 ? "FREE" : `Rs. ${shipping.toLocaleString()}`;
  document.getElementById("sum-total").textContent = `Rs. ${total.toLocaleString()}`;

  const codBadge = document.getElementById("cod-badge");
  const codSub = document.getElementById("cod-subtext");
  if (subtotal - discount >= settings.freeShippingThreshold) {
    codBadge.textContent = "FREE";
    codBadge.className = "text-xs font-extrabold text-emerald-700";
    codSub.textContent = `Free delivery unlocked (orders over Rs. ${settings.freeShippingThreshold.toLocaleString()})`;
  } else {
    codBadge.textContent = `Rs. ${settings.codFee}`;
    codBadge.className = "text-xs font-extrabold text-[#0b1623]";
    codSub.textContent = `Free delivery on orders over Rs. ${settings.freeShippingThreshold.toLocaleString()}`;
  }

  if (window.lucide) lucide.createIcons();
}

function bindCheckoutEvents() {
  // Enforce max 11 digits on phone input
  const phoneEl = document.getElementById("chk-phone");
  if (phoneEl) {
    phoneEl.addEventListener("input", () => {
      phoneEl.value = phoneEl.value.replace(/\D/g, "").slice(0, 11);
    });
  }

  // Delivery radio toggle
  document.querySelectorAll('input[name="deliveryMethod"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll("[data-delivery-box]").forEach((b) => b.classList.remove("selected"));
      radio.closest("[data-delivery-box]").classList.add("selected");

      const shippingFields = document.getElementById("shipping-fields");
      const areaInput = document.getElementById("chk-area");
      const addrInput = document.getElementById("chk-address");
      if (radio.value === "cod") {
        shippingFields.classList.remove("hidden");
        areaInput.required = true;
        addrInput.required = true;
      } else {
        shippingFields.classList.add("hidden");
        areaInput.required = false;
        addrInput.required = false;
      }
      renderSummary();
    });
  });

  // Payment radio toggle
  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll("[data-pay-box]").forEach((b) => b.classList.remove("selected"));
      radio.closest("[data-pay-box]").classList.add("selected");

      const tidBox = document.getElementById("tid-box");
      const tidInput = document.getElementById("chk-tid");
      if (radio.value === "Easypaisa" || radio.value === "JazzCash") {
        tidBox.classList.remove("hidden");
        tidInput.required = true;
      } else {
        tidBox.classList.add("hidden");
        tidInput.required = false;
      }
    });
  });

  // Promo code
  document.getElementById("apply-promo-btn").addEventListener("click", () => {
    const code = document.getElementById("promo-input").value.trim().toUpperCase();
    const msg = document.getElementById("promo-msg");
    msg.classList.remove("hidden", "text-emerald-700", "text-rose-600");

    if (code && code === settings.promoCode.toUpperCase()) {
      appliedPromo = { code, percent: settings.promoDiscountPercent };
      msg.textContent = `Applied ${code}: ${settings.promoDiscountPercent}% discount!`;
      msg.classList.add("text-emerald-700");
    } else {
      appliedPromo = null;
      msg.textContent = "Invalid code. Try PUNJAB10.";
      msg.classList.add("text-rose-600");
    }
    renderSummary();
  });

  // Complete Order
  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (checkoutCart.length === 0) return;

    const subtotal = getSubtotal();
    const discount = appliedPromo ? Math.round((subtotal * appliedPromo.percent) / 100) : 0;
    const deliveryMethod = getDeliveryMethod();
    const shipping = getShippingCost(subtotal - discount);
    const total = Math.max(0, subtotal - discount + shipping);

    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    const city = deliveryMethod === "cod" ? document.getElementById("chk-city").value : "Rawalpindi";
    const address =
      deliveryMethod === "cod"
        ? `${document.getElementById("chk-address").value.trim()}, ${document.getElementById("chk-area").value.trim()}`
        : "Shop Pickup — Main Asghar Mall Rd";

    const order = {
      id: "PMS-" + Math.floor(1042 + Math.random() * 8900),
      customerName: document.getElementById("chk-name").value.trim(),
      phone: document.getElementById("chk-phone").value.trim(),
      deliveryMethod,
      city,
      address,
      paymentMethod: deliveryMethod === "pickup" && paymentMethod === "Cash" ? "Pay at Counter" : paymentMethod,
      tid: document.getElementById("chk-tid").value.trim(),
      note: document.getElementById("chk-note").value.trim(),
      items: checkoutCart.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
      subtotal,
      discount,
      shipping,
      total,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    PMSStore.addOrder(order);
    PMSStore.saveCart([]);
    lastPlacedOrder = order;

    showConfirmation(order);
  });

  document.getElementById("conf-wa-btn").addEventListener("click", () => {
    if (!lastPlacedOrder) return;
    const o = lastPlacedOrder;
    const lines = o.items.map((i) => `- ${i.name} x${i.qty} (Rs. ${(i.price * i.qty).toLocaleString()})`);
    const msg =
      `Assalam-o-Alaikum Punjab Mobile Shop,\n` +
      `*Order ID:* ${o.id}\n` +
      `*Name:* ${o.customerName}\n` +
      `*Phone:* ${o.phone}\n` +
      `*Items:*\n${lines.join("\n")}\n\n` +
      `*Total:* Rs. ${o.total.toLocaleString()}\n` +
      `*Delivery:* ${o.address} (${o.city})\n` +
      `*Payment:* ${o.paymentMethod}${o.tid ? ` (TID: ${o.tid})` : ""}`;
    window.open(`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
  });
}

function showConfirmation(order) {
  document.getElementById("checkout-form").classList.add("hidden");
  const conf = document.getElementById("confirmation-view");
  conf.classList.remove("hidden");

  document.getElementById("conf-order-id").textContent = `Order #${order.id}`;
  document.getElementById("conf-name").textContent = order.customerName;
  document.getElementById("conf-delivery").textContent = `${order.address} (${order.city})`;
  document.getElementById("conf-payment").textContent = `${order.paymentMethod}${order.tid ? ` • TID: ${order.tid}` : ""}`;
  if (window.lucide) lucide.createIcons();
}
