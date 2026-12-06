/* Free PDF & Photo Converter Tools — 100% Client-Side */

if (window.pdfjsLib) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
}

function showToolsToast(msg) {
  const el = document.getElementById("tools-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window.__toolsToastTimer);
  window.__toolsToastTimer = setTimeout(() => el.classList.add("hidden"), 3000);
}

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- Tab Switching ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) lucide.createIcons();

  document.querySelectorAll(".tool-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tool;
      document.querySelectorAll(".tool-tab").forEach((b) => {
        b.classList.remove("active", "border-2", "border-violet-600", "bg-violet-50", "text-violet-900");
        b.classList.add("border", "border-slate-200", "bg-white", "text-slate-700");
      });
      btn.classList.add("active", "border-2", "border-violet-600", "bg-violet-50", "text-violet-900");
      btn.classList.remove("border", "border-slate-200", "bg-white", "text-slate-700");

      document.querySelectorAll(".tool-panel").forEach((p) => p.classList.add("hidden"));
      const panel = document.getElementById(`panel-${target}`);
      if (panel) panel.classList.remove("hidden");
    });
  });

  initImgToPdf();
  initPdfToImg();
  initMergePdf();
  initCompressImg();
  initUnlockPdf();
  initWordToPdf();
  initPdfToWord();
});

/* ---------------- 1. JPEG / Image to PDF ---------------- */
let i2pFiles = [];

function renderI2pList() {
  const el = document.getElementById("i2p-list");
  if (!el) return;
  if (i2pFiles.length === 0) {
    el.innerHTML = "";
    el.classList.add("hidden");
    return;
  }
  el.classList.remove("hidden");
  el.innerHTML = i2pFiles
    .map(
      (f, idx) => `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div class="min-w-0 flex items-center gap-2">
          <span class="font-bold text-violet-600">${idx + 1}.</span>
          <span class="font-semibold text-slate-800 truncate">${escapeHtml(f.name)}</span>
          <span class="text-slate-400 shrink-0">(${formatBytes(f.size)})</span>
        </div>
        <button type="button" onclick="removeI2pFile(${idx})" class="w-6 h-6 rounded-full hover:bg-rose-100 text-slate-400 hover:text-rose-600 font-bold">&times;</button>
      </div>`
    )
    .join("");
}

window.removeI2pFile = function (idx) {
  i2pFiles.splice(idx, 1);
  renderI2pList();
};

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load image"));
    };
    img.src = url;
  });
}

function initImgToPdf() {
  const input = document.getElementById("i2p-input");
  const btn = document.getElementById("i2p-btn");
  if (!input || !btn) return;

  input.addEventListener("change", (e) => {
    for (const f of Array.from(e.target.files || [])) {
      i2pFiles.push(f);
    }
    e.target.value = "";
    renderI2pList();
  });

  btn.addEventListener("click", async () => {
    if (i2pFiles.length === 0) {
      showToolsToast("Please select at least 1 image.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Creating PDF...";
    try {
      const { jsPDF } = window.jspdf;
      const sizeMode = document.getElementById("i2p-size").value;
      const orientMode = document.getElementById("i2p-orient").value;
      let pdf = null;

      for (let i = 0; i < i2pFiles.length; i++) {
        const img = await loadImageElement(i2pFiles[i]);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

        const isLandscape = img.naturalWidth > img.naturalHeight;
        const orient = orientMode === "auto" ? (isLandscape ? "l" : "p") : orientMode;

        if (sizeMode === "fit") {
          const pxToMm = 0.264583;
          const wMm = Math.max(20, img.naturalWidth * pxToMm);
          const hMm = Math.max(20, img.naturalHeight * pxToMm);
          if (!pdf) {
            pdf = new jsPDF({ orientation: wMm > hMm ? "l" : "p", unit: "mm", format: [wMm, hMm] });
          } else {
            pdf.addPage([wMm, hMm], wMm > hMm ? "l" : "p");
          }
          pdf.addImage(dataUrl, "JPEG", 0, 0, wMm, hMm);
        } else {
          if (!pdf) {
            pdf = new jsPDF({ orientation: orient, unit: "mm", format: "a4" });
          } else {
            pdf.addPage("a4", orient);
          }
          const pageW = pdf.internal.pageSize.getWidth();
          const pageH = pdf.internal.pageSize.getHeight();
          const margin = 8;
          const maxW = pageW - margin * 2;
          const maxH = pageH - margin * 2;
          const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
          const drawW = img.naturalWidth * ratio;
          const drawH = img.naturalHeight * ratio;
          pdf.addImage(dataUrl, "JPEG", (pageW - drawW) / 2, (pageH - drawH) / 2, drawW, drawH);
        }
      }

      pdf.save("punjab-mobile-images.pdf");
      showToolsToast("PDF downloaded successfully!");
    } catch (err) {
      showToolsToast("Failed to convert images to PDF.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-down" class="w-4 h-4"></i> Convert &amp; Download PDF`;
      if (window.lucide) lucide.createIcons();
    }
  });
}

/* ---------------- 2. PDF to JPEG ---------------- */
let p2iImages = [];

function initPdfToImg() {
  const input = document.getElementById("p2i-input");
  const label = document.getElementById("p2i-label");
  const btn = document.getElementById("p2i-btn");
  const zipBtn = document.getElementById("p2i-zip-btn");
  const results = document.getElementById("p2i-results");
  if (!input || !btn) return;

  input.addEventListener("change", () => {
    const f = input.files[0];
    label.textContent = f ? `${f.name} (${formatBytes(f.size)})` : "Choose a PDF file";
    results.innerHTML = "";
    zipBtn.classList.add("hidden");
    p2iImages = [];
  });

  btn.addEventListener("click", async () => {
    const f = input.files[0];
    if (!f) {
      showToolsToast("Please select a PDF file first.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Rendering pages...";
    results.innerHTML = "";
    p2iImages = [];
    try {
      const buf = await f.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const fileName = `page-${i}.jpg`;
        p2iImages.push({ fileName, dataUrl });

        const card = document.createElement("div");
        card.className = "rounded-2xl border border-slate-200 p-3 bg-slate-50 space-y-2";
        card.innerHTML = `
          <img src="${dataUrl}" alt="${fileName}" class="w-full h-44 object-contain bg-white rounded-xl border border-slate-100" />
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-700">Page ${i}</span>
            <a href="${dataUrl}" download="${fileName}" class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold">Download JPG</a>
          </div>`;
        results.appendChild(card);
      }
      if (p2iImages.length > 1) zipBtn.classList.remove("hidden");
      showToolsToast(`Converted ${p2iImages.length} page(s) to JPEG!`);
    } catch (err) {
      showToolsToast("Could not read PDF. If it is password-protected, unlock it first.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="image" class="w-4 h-4"></i> Convert Pages to JPEG`;
      if (window.lucide) lucide.createIcons();
    }
  });

  zipBtn.addEventListener("click", async () => {
    if (!p2iImages.length || !window.JSZip) return;
    const zip = new window.JSZip();
    for (const item of p2iImages) {
      const base64 = item.dataUrl.split(",")[1];
      zip.file(item.fileName, base64, { base64: true });
    }
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, "pdf-pages-jpeg.zip");
  });
}

/* ---------------- 3. Merge PDF ---------------- */
let mergeFiles = [];

function renderMergeList() {
  const el = document.getElementById("merge-list");
  if (!el) return;
  if (mergeFiles.length === 0) {
    el.innerHTML = "";
    el.classList.add("hidden");
    return;
  }
  el.classList.remove("hidden");
  el.innerHTML = mergeFiles
    .map(
      (f, idx) => `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div class="min-w-0 flex items-center gap-2">
          <span class="font-bold text-emerald-600">${idx + 1}.</span>
          <span class="font-semibold text-slate-800 truncate">${escapeHtml(f.name)}</span>
          <span class="text-slate-400 shrink-0">(${formatBytes(f.size)})</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="moveMergeFile(${idx}, -1)" class="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold" title="Move up">&uarr;</button>
          <button type="button" onclick="moveMergeFile(${idx}, 1)" class="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold" title="Move down">&darr;</button>
          <button type="button" onclick="removeMergeFile(${idx})" class="w-6 h-6 rounded-full hover:bg-rose-100 text-slate-400 hover:text-rose-600 font-bold">&times;</button>
        </div>
      </div>`
    )
    .join("");
}

window.moveMergeFile = function (idx, delta) {
  const next = idx + delta;
  if (next < 0 || next >= mergeFiles.length) return;
  const [item] = mergeFiles.splice(idx, 1);
  mergeFiles.splice(next, 0, item);
  renderMergeList();
};

window.removeMergeFile = function (idx) {
  mergeFiles.splice(idx, 1);
  renderMergeList();
};

function initMergePdf() {
  const input = document.getElementById("merge-input");
  const btn = document.getElementById("merge-btn");
  if (!input || !btn) return;

  input.addEventListener("change", (e) => {
    for (const f of Array.from(e.target.files || [])) {
      mergeFiles.push(f);
    }
    e.target.value = "";
    renderMergeList();
  });

  btn.addEventListener("click", async () => {
    if (mergeFiles.length < 2) {
      showToolsToast("Please add at least 2 PDF files to merge.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Merging PDFs...";
    try {
      const { PDFDocument } = window.PDFLib;
      const merged = await PDFDocument.create();
      for (const f of mergeFiles) {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      downloadBlob(new Blob([outBytes], { type: "application/pdf" }), "merged-document.pdf");
      showToolsToast("Merged PDF downloaded!");
    } catch (err) {
      showToolsToast("Could not merge PDFs. Ensure none are password-locked.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="merge" class="w-4 h-4"></i> Merge &amp; Download PDF`;
      if (window.lucide) lucide.createIcons();
    }
  });
}

/* ---------------- 4. Reduce Picture Size (KB / MB) ---------------- */
function initCompressImg() {
  const input = document.getElementById("cmp-input");
  const label = document.getElementById("cmp-label");
  const targetSel = document.getElementById("cmp-target");
  const customWrap = document.getElementById("cmp-custom-wrap");
  const customKb = document.getElementById("cmp-custom-kb");
  const btn = document.getElementById("cmp-btn");
  const resBox = document.getElementById("cmp-result");
  const statsEl = document.getElementById("cmp-stats");
  const dlLink = document.getElementById("cmp-download");
  if (!input || !btn) return;

  input.addEventListener("change", () => {
    const f = input.files[0];
    label.textContent = f ? `${f.name} (${formatBytes(f.size)})` : "Choose a picture to compress";
    resBox.classList.add("hidden");
  });

  targetSel.addEventListener("change", () => {
    customWrap.classList.toggle("hidden", targetSel.value !== "custom");
  });

  btn.addEventListener("click", async () => {
    const f = input.files[0];
    if (!f) {
      showToolsToast("Please select a picture first.");
      return;
    }
    const maxKb = targetSel.value === "custom" ? Math.max(10, Number(customKb.value || 100)) : Number(targetSel.value);
    const maxBytes = maxKb * 1024;
    btn.disabled = true;
    btn.textContent = "Compressing...";

    try {
      const img = await loadImageElement(f);
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      let bestBlob = null;

      for (let scaleStep = 0; scaleStep < 6; scaleStep++) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(100, Math.round(width));
        canvas.height = Math.max(100, Math.round(height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let low = 0.12;
        let high = 0.94;
        for (let iter = 0; iter < 6; iter++) {
          const mid = (low + high) / 2;
          const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", mid));
          if (blob.size <= maxBytes) {
            bestBlob = blob;
            low = mid;
          } else {
            high = mid;
          }
        }
        if (bestBlob && bestBlob.size <= maxBytes) break;
        if (!bestBlob) {
          bestBlob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.15));
        }
        width *= 0.78;
        height *= 0.78;
      }

      const url = URL.createObjectURL(bestBlob);
      dlLink.href = url;
      const baseName = f.name.replace(/\.[^.]+$/, "");
      dlLink.download = `${baseName}-compressed.jpg`;
      statsEl.textContent = `Original: ${formatBytes(f.size)} → Compressed: ${formatBytes(bestBlob.size)}`;
      resBox.classList.remove("hidden");
      showToolsToast("Image compressed!");
    } catch (err) {
      showToolsToast("Could not compress this image.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="minimize-2" class="w-4 h-4"></i> Compress &amp; Preview`;
      if (window.lucide) lucide.createIcons();
    }
  });
}

/* ---------------- 5. Unlock PDF (with known password) ---------------- */
function initUnlockPdf() {
  const input = document.getElementById("ulk-input");
  const label = document.getElementById("ulk-label");
  const passEl = document.getElementById("ulk-pass");
  const btn = document.getElementById("ulk-btn");
  if (!input || !btn) return;

  input.addEventListener("change", () => {
    const f = input.files[0];
    label.textContent = f ? `${f.name} (${formatBytes(f.size)})` : "Choose a password-protected PDF";
  });

  btn.addEventListener("click", async () => {
    const f = input.files[0];
    const password = passEl.value;
    if (!f) {
      showToolsToast("Please select a PDF file.");
      return;
    }
    if (!password) {
      showToolsToast("Please enter the PDF's current password.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Unlocking PDF...";
    try {
      const buf = await f.arrayBuffer();
      const pdfDoc = await window.pdfjsLib.getDocument({ data: buf, password }).promise;
      const { jsPDF } = window.jspdf;
      let outPdf = null;

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

        const pxToMm = 0.264583 / 2.0;
        const wMm = viewport.width * pxToMm;
        const hMm = viewport.height * pxToMm;
        const orient = wMm > hMm ? "l" : "p";
        if (!outPdf) {
          outPdf = new jsPDF({ orientation: orient, unit: "mm", format: [wMm, hMm] });
        } else {
          outPdf.addPage([wMm, hMm], orient);
        }
        outPdf.addImage(dataUrl, "JPEG", 0, 0, wMm, hMm);
      }

      const baseName = f.name.replace(/\.pdf$/i, "");
      outPdf.save(`${baseName}-unlocked.pdf`);
      showToolsToast("Unlocked PDF downloaded!");
    } catch (err) {
      showToolsToast("Incorrect password or unsupported PDF encryption.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="unlock" class="w-4 h-4"></i> Unlock &amp; Download PDF`;
      if (window.lucide) lucide.createIcons();
    }
  });
}

/* ---------------- 6. Word (.docx) to PDF ---------------- */
function initWordToPdf() {
  const input = document.getElementById("w2p-input");
  const label = document.getElementById("w2p-label");
  const btn = document.getElementById("w2p-btn");
  if (!input || !btn) return;

  input.addEventListener("change", () => {
    const f = input.files[0];
    label.textContent = f ? `${f.name} (${formatBytes(f.size)})` : "Choose a Word (.docx) file";
  });

  btn.addEventListener("click", async () => {
    const f = input.files[0];
    if (!f) {
      showToolsToast("Please choose a .docx Word file.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Converting to PDF...";
    let sandbox = null;
    try {
      const buf = await f.arrayBuffer();
      const result = await window.mammoth.convertToHtml({ arrayBuffer: buf });
      sandbox = document.createElement("div");
      sandbox.style.cssText =
        "position:fixed;left:0;top:0;width:794px;padding:48px;background:#ffffff;color:#111827;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;z-index:-9999;pointer-events:none;";
      sandbox.innerHTML = `<style>h1,h2,h3{font-weight:700;margin:12px 0 6px}p{margin:0 0 8px}table{border-collapse:collapse;width:100%;margin:8px 0}td,th{border:1px solid #cbd5e1;padding:6px;text-align:left}ul,ol{margin:6px 0 8px 20px}</style>${result.value || "<p>Empty document</p>"}`;
      document.body.appendChild(sandbox);

      const canvas = await window.html2canvas(sandbox, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false
      });

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * imgW) / canvas.width;
      const imgData = canvas.toDataURL("image/jpeg", 0.94);

      let heightLeft = imgH;
      let position = 0;
      pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH);
      heightLeft -= pageH;

      while (heightLeft > 1) {
        position = heightLeft - imgH;
        pdf.addPage("a4", "p");
        pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH);
        heightLeft -= pageH;
      }

      const baseName = f.name.replace(/\.docx$/i, "");
      pdf.save(`${baseName}.pdf`);
      showToolsToast("Word converted to PDF!");
    } catch (err) {
      console.error("Word to PDF error:", err);
      showToolsToast("Could not convert this .docx file. Make sure it is a .docx (not .doc).");
    } finally {
      if (sandbox && sandbox.parentNode) sandbox.parentNode.removeChild(sandbox);
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-down" class="w-4 h-4"></i> Convert Word to PDF`;
      if (window.lucide) lucide.createIcons();
    }
  });
}

/* ---------------- 7. PDF to Word (.docx) ---------------- */
function initPdfToWord() {
  const input = document.getElementById("p2w-input");
  const label = document.getElementById("p2w-label");
  const btn = document.getElementById("p2w-btn");
  if (!input || !btn) return;

  input.addEventListener("change", () => {
    const f = input.files[0];
    label.textContent = f ? `${f.name} (${formatBytes(f.size)})` : "Choose a PDF file";
  });

  btn.addEventListener("click", async () => {
    const f = input.files[0];
    if (!f) {
      showToolsToast("Please choose a PDF file.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Converting to Word...";
    try {
      const buf = await f.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      const { Document, Packer, Paragraph, TextRun, ImageRun } = window.docx;
      const paragraphs = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        let pageTextAdded = false;
        let currentLine = "";
        let lastY = null;

        for (const item of content.items) {
          const y = item.transform ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
            if (currentLine.trim()) {
              paragraphs.push(new Paragraph({ children: [new TextRun(currentLine.trim())] }));
              pageTextAdded = true;
            }
            currentLine = item.str;
          } else {
            currentLine += (currentLine && item.str ? " " : "") + item.str;
          }
          lastY = y;
        }
        if (currentLine.trim()) {
          paragraphs.push(new Paragraph({ children: [new TextRun(currentLine.trim())] }));
          pageTextAdded = true;
        }

        // Fallback for scanned/image-only PDFs: embed rendered page image into .docx
        if (!pageTextAdded) {
          const viewport = page.getViewport({ scale: 1.6 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.9));
          const imgBuf = await blob.arrayBuffer();
          const targetW = 580;
          const targetH = Math.round((canvas.height / canvas.width) * targetW);
          paragraphs.push(
            new Paragraph({
              children: [
                new ImageRun({
                  data: imgBuf,
                  transformation: { width: targetW, height: targetH },
                  type: "jpg"
                })
              ]
            })
          );
        }
      }

      const doc = new Document({ sections: [{ children: paragraphs }] });
      const blob = await Packer.toBlob(doc);
      const baseName = f.name.replace(/\.pdf$/i, "");
      downloadBlob(blob, `${baseName}.docx`);
      showToolsToast("Word (.docx) downloaded!");
    } catch (err) {
      console.error("PDF to Word error:", err);
      showToolsToast("Could not convert PDF to Word. If it is password-locked, unlock it first.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="file-down" class="w-4 h-4"></i> Convert PDF to Word (.docx)`;
      if (window.lucide) lucide.createIcons();
    }
  });
}
