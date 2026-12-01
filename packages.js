let activePkgNet = "All";
let activePkgVal = "All";
let pkgSearch = "";

const NET_THEME = {
  Zong: {
    bg: "#f0fdf4",
    color: "#15803d",
    border: "#86efac",
    label: "Zong",
    logo: `<span class="bg-white rounded-xl w-20 h-9 overflow-hidden border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/zong.png" alt="Zong" class="max-h-full max-w-full object-contain scale-[1.3]" /></span>`
  },
  Jazz: {
    bg: "#fef2f2",
    color: "#b91c1c",
    border: "#fca5a5",
    label: "Jazz (Mobilink)",
    logo: `<span class="bg-white rounded-xl w-20 h-9 overflow-hidden border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/jazz.jpg" alt="Jazz" class="max-h-full max-w-full object-contain scale-150" /></span>`
  },
  Ufone: {
    bg: "#fff7ed",
    color: "#c2410c",
    border: "#fdba74",
    label: "Ufone",
    logo: `<span class="bg-white rounded-xl w-20 h-9 p-1.5 border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/ufone.png" alt="Ufone" class="max-h-full max-w-full object-contain" /></span>`
  },
  ONIC: {
    bg: "#f5f3ff",
    color: "#5b21b6",
    border: "#c4b5fd",
    label: "ONIC",
    logo: `<span class="bg-white rounded-xl w-20 h-9 p-1.5 border border-slate-200 inline-flex items-center justify-center shrink-0"><img src="assets/onic.png" alt="ONIC" class="max-h-full max-w-full object-contain" /></span>`
  }
};

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();

  document.querySelectorAll(".pkg-net-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pkg-net-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePkgNet = btn.dataset.net;
      renderPackages();
    });
  });

  document.querySelectorAll(".pkg-val-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pkg-val-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activePkgVal = btn.dataset.val;
      renderPackages();
    });
  });

  document.getElementById("pkg-search").addEventListener("input", (e) => {
    pkgSearch = e.target.value.trim().toLowerCase();
    renderPackages();
  });

  renderPackages();
  if (window.lucide) lucide.createIcons();

  window.addEventListener("pms:synced", () => {
    renderPackages();
  });
});

function renderPackages() {
  const grid = document.getElementById("packages-grid");
  if (!grid || !window.PMSStore) return;

  const list = PMSStore.getPackages().filter((p) => {
    const matchNet = activePkgNet === "All" || p.network === activePkgNet;
    const matchVal = activePkgVal === "All" || p.validity === activePkgVal;
    const matchSearch =
      !pkgSearch ||
      p.name.toLowerCase().includes(pkgSearch) ||
      p.network.toLowerCase().includes(pkgSearch) ||
      p.data.toLowerCase().includes(pkgSearch);
    return matchNet && matchVal && matchSearch;
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="col-span-full text-center py-12 text-slate-500 text-sm">No packages match your filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((p, i) => {
      const t = NET_THEME[p.network] || NET_THEME.Zong;
      return `
      <div class="card p-6 flex flex-col justify-between animate-fade-up" style="animation-delay:${i * 40}ms">
        <div>
          <div class="flex items-center justify-between gap-2 mb-4">
            ${t.logo}
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">${p.durationLabel} · ${p.type}</span>
          </div>
          <h3 class="font-display font-bold text-lg text-ink leading-snug mb-4">${p.name}</h3>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span class="text-slate-400 block text-[10px] font-bold uppercase">Internet</span>
              <strong class="text-ink">${p.data}</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span class="text-slate-400 block text-[10px] font-bold uppercase">On-Net Mins</span>
              <strong class="text-ink">${p.onNet}</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span class="text-slate-400 block text-[10px] font-bold uppercase">Off-Net Mins</span>
              <strong class="text-ink">${p.offNet}</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span class="text-slate-400 block text-[10px] font-bold uppercase">SMS</span>
              <strong class="text-ink">${p.sms}</strong>
            </div>
          </div>
        </div>
        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] font-semibold text-slate-500">Counter Price</span>
          <span class="font-display text-2xl font-extrabold text-ink">Rs. ${Number(p.price).toLocaleString()}</span>
        </div>
      </div>`;
    })
    .join("");
}
