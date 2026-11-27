// ==========================================
// RANKS AND CERTIFICATES
//
// - Four ranks (Beginner, Intermediate, Advanced, Expert) are given
//   from the FINAL speed (WPM) of a finished test.
// - Every rank has its own certificate. A certificate is unlocked
//   only when the rank is achieved, and it stays unlocked.
// - No login is needed. Everything is saved in localStorage.
// - The certificate can be previewed, downloaded as an A4 PDF
//   and printed. The artwork is in certificate-art.js.
//
// Load order: certificate-fonts.js, certificate-art.js, certificates.js, script.js
// ==========================================

// ------------------------------------------
// PDF file (one A4 landscape page with the certificate image)
// ------------------------------------------

function buildCertificatePdf(jpegBytes, pixelWidth, pixelHeight, title) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [];

  let size = 0;

  const add = (data) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;

    chunks.push(bytes);
    size += bytes.length;
  };

  const begin = (number) => {
    offsets[number] = size;
    add(number + " 0 obj\n");
  };

  // A4 landscape in points (1 point = 1/72 inch)
  const pageWidth = 841.89;
  const pageHeight = 595.28;

  const cleanTitle = String(title || "Certificate").replace(/[^\x20-\x7E]/g, "").replace(/[()\\]/g, "");

  const now = new Date();
  const two = (n) => String(n).padStart(2, "0");
  const stamp =
    "D:" + now.getUTCFullYear() + two(now.getUTCMonth() + 1) + two(now.getUTCDate()) +
    two(now.getUTCHours()) + two(now.getUTCMinutes()) + two(now.getUTCSeconds()) + "Z";

  // "%PDF-1.4" and a comment line with high bytes (tells programs the file is binary)
  add(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  begin(1);
  add("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  begin(2);
  add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  begin(3);
  add(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageWidth + " " + pageHeight + "] " +
    "/Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 5 0 R >>\nendobj\n",
  );

  begin(4);
  add(
    "<< /Type /XObject /Subtype /Image /Width " + pixelWidth + " /Height " + pixelHeight +
    " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpegBytes.length + " >>\nstream\n",
  );
  add(jpegBytes);
  add("\nendstream\nendobj\n");

  const content = "q\n" + pageWidth + " 0 0 " + pageHeight + " 0 0 cm\n/Im0 Do\nQ\n";

  begin(5);
  add("<< /Length " + content.length + " >>\nstream\n" + content + "endstream\nendobj\n");

  begin(6);
  add("<< /Title (" + cleanTitle + ") /Producer (Typing Speed Test) /Creator (Typing Speed Test) /CreationDate (" + stamp + ") >>\nendobj\n");

  const xrefStart = size;

  let xref = "xref\n0 7\n0000000000 65535 f \n";

  for (let n = 1; n <= 6; n++) {
    xref += String(offsets[n]).padStart(10, "0") + " 00000 n \n";
  }

  add(xref);
  add("trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF\n");

  const file = new Uint8Array(size);

  let position = 0;

  chunks.forEach((chunk) => {
    file.set(chunk, position);
    position += chunk.length;
  });

  return file;
}

// ------------------------------------------
// Main module
// ------------------------------------------

const Certificates = (function () {
  "use strict";

  const STORAGE_KEY = "tst_cert_v1";

  const RANKS = [
    { key: "beginner", label: "Beginner", code: "BEG", numeral: "I", tagline: "Starting level" },
    { key: "intermediate", label: "Intermediate", code: "INT", numeral: "II", tagline: "Developing typing skills" },
    { key: "advanced", label: "Advanced", code: "ADV", numeral: "III", tagline: "High typing speed" },
    { key: "expert", label: "Expert", code: "EXP", numeral: "IV", tagline: "Highest typing achievement" },
  ];

  // Minimum WPM for each rank (Beginner, Intermediate, Advanced, Expert)
  const THRESHOLDS = {
    en: [20, 40, 60, 80],
    hi: [10, 20, 30, 40],
  };

  const LANGUAGE_NAME = { en: "English", hi: "Hindi" };

  // A result counts for a rank only when the test is long enough and accurate
  const MIN_SECONDS = 60;
  const MIN_ACCURACY = 90;

  const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'\u2019-]{1,49}$/u;

  const PDF_WIDTH = 3508; // A4 landscape at 300 DPI
  const PDF_HEIGHT = 2480;

  let state = defaultState();
  let options = {};
  let modalRank = null;
  let previewTimer = null;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  // ------------------------------------------
  // Saved data
  // ------------------------------------------

  function defaultState() {
    return { version: 1, name: "", best: { en: 0, hi: 0 }, certs: {} };
  }

  function loadState() {
    const loaded = defaultState();

    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");

      if (parsed && typeof parsed === "object") {
        if (typeof parsed.name === "string") loaded.name = parsed.name.slice(0, 50);

        ["en", "hi"].forEach((language) => {
          const value = Number(parsed.best && parsed.best[language]);

          if (isFinite(value) && value > 0) loaded.best[language] = Math.round(value);
        });

        RANKS.forEach((rank) => {
          const cert = parsed.certs && parsed.certs[rank.key];

          if (cert && typeof cert.id === "string" && isFinite(Number(cert.wpm))) {
            loaded.certs[rank.key] = {
              id: cert.id.slice(0, 40),
              rank: rank.key,
              wpm: Math.round(Number(cert.wpm)),
              accuracy: Math.round(Number(cert.accuracy)) || 0,
              language: cert.language === "hi" ? "hi" : "en",
              issuedAt: typeof cert.issuedAt === "string" ? cert.issuedAt : new Date().toISOString(),
            };
          }
        });
      }
    } catch (error) {
      // No saved data or storage is blocked: start fresh
    }

    return loaded;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Storage is blocked: the data stays only until the page is closed
    }
  }

  // ------------------------------------------
  // Ranks
  // ------------------------------------------

  function thresholds(language) {
    return (THRESHOLDS[language] || THRESHOLDS.en).slice();
  }

  // Rank number from a speed: -1 = no rank yet, 0 to 3 = Beginner to Expert
  function rankIndex(language, wpm) {
    let index = -1;

    thresholds(language).forEach((limit, i) => {
      if (wpm >= limit) index = i;
    });

    return index;
  }

  function overallRankIndex() {
    return Math.max(rankIndex("en", state.best.en), rankIndex("hi", state.best.hi));
  }

  function progress(language) {
    const best = state.best[language] || 0;
    const limits = thresholds(language);
    const index = rankIndex(language, best);
    const nextLimit = index + 1 < limits.length ? limits[index + 1] : null;
    const startLimit = index >= 0 ? limits[index] : 0;

    return {
      best,
      index,
      nextIndex: nextLimit === null ? null : index + 1,
      nextLimit,
      remaining: nextLimit === null ? 0 : Math.max(0, nextLimit - best),
      percent: nextLimit === null ? 100 : Math.max(0, Math.min(100, ((best - startLimit) / (nextLimit - startLimit)) * 100)),
    };
  }

  function makeId(rank) {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 characters, no confusing ones
    const used = Object.keys(state.certs).map((key) => state.certs[key].id);

    let id = "";

    for (let attempt = 0; attempt < 20; attempt++) {
      const bytes = new Uint8Array(6);

      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < 6; i++) bytes[i] = Math.floor(Math.random() * 256);
      }

      let suffix = "";

      bytes.forEach((byte) => {
        suffix += letters[byte % letters.length];
      });

      id = "TST-" + new Date().getFullYear() + "-" + rank.code + "-" + suffix;

      if (!used.includes(id)) break;
    }

    return id;
  }

  // Called once when a test is finished (never while the user is typing)
  function evaluate(result) {
    const language = result.language === "hi" ? "hi" : "en";
    const wpm = Math.max(0, Math.round(result.wpm));
    const accuracy = Math.max(0, Math.min(100, Math.round(result.accuracy)));

    const outcome = { eligible: false, reason: "", rankIndex: -1, rankKey: null, newCertificate: false, language };

    if (result.elapsed < MIN_SECONDS) {
      outcome.reason = "Only tests of at least " + MIN_SECONDS + " seconds count for a rank.";
      return outcome;
    }

    if (accuracy < MIN_ACCURACY) {
      outcome.reason = "An accuracy of at least " + MIN_ACCURACY + "% is needed for a rank.";
      return outcome;
    }

    outcome.eligible = true;

    // Best verified speed (only results that count are saved)
    if (wpm > state.best[language]) state.best[language] = wpm;

    const index = rankIndex(language, wpm);

    outcome.rankIndex = index;

    if (index >= 0) {
      const rank = RANKS[index];

      outcome.rankKey = rank.key;

      // One certificate for each rank. An old certificate is never replaced.
      if (!state.certs[rank.key]) {
        state.certs[rank.key] = {
          id: makeId(rank),
          rank: rank.key,
          wpm,
          accuracy,
          language,
          issuedAt: new Date().toISOString(),
        };

        outcome.newCertificate = true;
      }
    }

    saveState();

    return outcome;
  }

  // ------------------------------------------
  // Name
  // ------------------------------------------

  function checkName(text) {
    const name = String(text || "").replace(/\s+/g, " ").trim();

    if (!NAME_PATTERN.test(name)) {
      return {
        ok: false,
        name,
        message: "Enter your full name (2 to 50 letters; spaces, dots, hyphens and apostrophes are allowed).",
      };
    }

    return { ok: true, name, message: "" };
  }

  // ------------------------------------------
  // Certificate data and drawing
  // ------------------------------------------

  function formatDate(iso) {
    const date = new Date(iso);

    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  function certificateData(rankKey, name) {
    const cert = state.certs[rankKey];

    return {
      rank: rankKey,
      name: name || "",
      wpm: cert.wpm,
      accuracy: cert.accuracy,
      language: LANGUAGE_NAME[cert.language],
      dateText: formatDate(cert.issuedAt),
      id: cert.id,
    };
  }

  function fontsReady() {
    return typeof loadCertificateFonts === "function" ? loadCertificateFonts() : Promise.resolve(false);
  }

  function sizeCanvas(canvas, width) {
    canvas.width = width;
    canvas.height = Math.round((width * CertificateArt.HEIGHT_MM) / CertificateArt.WIDTH_MM);
  }

  function paint(canvas, data) {
    return fontsReady().then(() => {
      const context = canvas.getContext ? canvas.getContext("2d") : null;

      if (context) CertificateArt.drawCertificate(context, canvas.width, data);
    });
  }

  // ------------------------------------------
  // Messages (toast)
  // ------------------------------------------

  function showToast(title, text, actionLabel, action) {
    const toast = $("toast");

    if (!toast) return;

    $("toastTitle").textContent = title;
    $("toastText").textContent = text;

    const button = $("toastAction");

    button.hidden = !actionLabel;
    button.textContent = actionLabel || "";
    button.onclick = () => {
      toast.hidden = true;

      if (action) action();
    };

    toast.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 9000);
  }

  // ------------------------------------------
  // Rank card (side panel) and result card
  // ------------------------------------------

  function renderRankCard(language) {
    const card = $("rankCard");

    if (!card) return;

    const overall = overallRankIndex();
    const info = progress(language);

    $("rankName").textContent = overall >= 0 ? RANKS[overall].label : "Unranked";
    $("rankBadge").textContent = overall >= 0 ? RANKS[overall].numeral : "-";
    $("rankBadge").dataset.rank = overall >= 0 ? RANKS[overall].key : "none";
    $("rankBest").textContent = "Best verified " + LANGUAGE_NAME[language] + " speed: " + info.best + " WPM";
    $("rankBar").style.width = info.percent + "%";

    $("rankNext").textContent =
      info.nextIndex === null
        ? "Highest rank reached in " + LANGUAGE_NAME[language] + "."
        : info.remaining + " WPM to " + RANKS[info.nextIndex].label + " (" + info.nextLimit + " WPM).";
  }

  function renderResult(outcome, language) {
    const box = $("rankResult");

    if (!box) return;

    box.textContent = "";
    box.hidden = false;

    const info = progress(language);

    const head = document.createElement("div");
    head.className = "rank-result-head";

    const chip = document.createElement("span");
    chip.className = "rank-chip";

    const message = document.createElement("p");

    if (!outcome.eligible) {
      chip.textContent = "Not counted";
      message.textContent = outcome.reason;
    } else if (outcome.rankIndex < 0) {
      chip.textContent = "No rank yet";
      message.textContent =
        "Reach " + thresholds(language)[0] + " WPM with at least " + MIN_ACCURACY + "% accuracy to earn the Beginner rank.";
    } else {
      const rank = RANKS[outcome.rankIndex];

      chip.textContent = "Rank: " + rank.label;
      chip.dataset.rank = rank.key;
      message.textContent = outcome.newCertificate
        ? "New rank achieved. Your " + rank.label + " certificate is now unlocked."
        : "You already hold the " + rank.label + " certificate.";
    }

    head.appendChild(chip);
    box.appendChild(head);
    box.appendChild(message);

    // Progress to the next rank
    const bar = document.createElement("div");
    bar.className = "progress";

    const fill = document.createElement("span");
    fill.style.width = info.percent + "%";
    bar.appendChild(fill);
    box.appendChild(bar);

    const note = document.createElement("p");
    note.className = "rank-note";
    note.textContent =
      info.nextIndex === null
        ? "Highest rank reached in " + LANGUAGE_NAME[language] + "."
        : info.remaining + " WPM to the " + RANKS[info.nextIndex].label + " rank.";
    box.appendChild(note);

    if (outcome.rankKey && state.certs[outcome.rankKey]) {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = "View certificate";
      button.addEventListener("click", () => openCertificate(outcome.rankKey));
      box.appendChild(button);
    }

    if (outcome.newCertificate) {
      const rank = RANKS[outcome.rankIndex];

      showToast("Achievement unlocked", rank.label + " rank achieved at " + state.certs[rank.key].wpm + " WPM.", "View certificate", () => openCertificate(rank.key));
    }
  }

  function hideResult() {
    const box = $("rankResult");

    if (box) {
      box.hidden = true;
      box.textContent = "";
    }
  }

  // ------------------------------------------
  // Certificates page (four certificates)
  // ------------------------------------------

  function lockIcon() {
    return (
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" ' +
      'd="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4V7z"/></svg>'
    );
  }

  function renderGrid() {
    const grid = $("certGrid");

    if (!grid) return;

    grid.textContent = "";

    RANKS.forEach((rank, index) => {
      const cert = state.certs[rank.key];
      const unlocked = Boolean(cert);

      const card = document.createElement("article");
      card.className = "cert-card";
      card.dataset.state = unlocked ? "unlocked" : "locked";
      card.dataset.rank = rank.key;

      // Small preview
      const thumb = document.createElement("div");
      thumb.className = "cert-thumb";

      const canvas = document.createElement("canvas");
      sizeCanvas(canvas, 840);
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", rank.label + " certificate preview");
      thumb.appendChild(canvas);

      if (!unlocked) {
        const lock = document.createElement("div");
        lock.className = "cert-lock";
        lock.innerHTML = lockIcon() + "<span>Locked</span>";
        thumb.appendChild(lock);
      }

      card.appendChild(thumb);

      // Information
      const info = document.createElement("div");
      info.className = "cert-info";

      const top = document.createElement("div");
      top.className = "cert-top";

      const title = document.createElement("h3");
      title.textContent = rank.label + " Certificate";
      top.appendChild(title);

      const status = document.createElement("span");
      status.className = "status";
      status.textContent = unlocked ? "Unlocked" : "Locked";
      top.appendChild(status);

      info.appendChild(top);

      const tagline = document.createElement("p");
      tagline.className = "cert-tagline";
      tagline.textContent = rank.tagline;
      info.appendChild(tagline);

      const details = document.createElement("p");
      details.className = "cert-details";

      if (unlocked) {
        details.textContent =
          cert.wpm + " WPM, " + cert.accuracy + "% accuracy, " + LANGUAGE_NAME[cert.language] + ". Issued " + formatDate(cert.issuedAt) + ". ID " + cert.id;
      } else {
        details.textContent =
          "Requires " + THRESHOLDS.en[index] + " WPM in English or " + THRESHOLDS.hi[index] + " WPM in Hindi, with " + MIN_ACCURACY + "% accuracy in a test of " + MIN_SECONDS + " seconds or more.";
      }

      info.appendChild(details);

      const button = document.createElement("button");
      button.type = "button";

      if (unlocked) {
        button.className = "primary";
        button.textContent = "View Certificate";
        button.addEventListener("click", () => openCertificate(rank.key));
      } else {
        button.textContent = "Locked";
        button.disabled = true;
      }

      info.appendChild(button);
      card.appendChild(info);
      grid.appendChild(card);

      // Locked previews show the design only (no name, no results)
      const data = unlocked
        ? certificateData(rank.key, state.name)
        : { rank: rank.key, name: "", wpm: 0, accuracy: 0, language: "", dateText: "", id: "", preview: true };

      paint(canvas, data);
    });

    renderRequirements();
  }

  function renderRequirements() {
    const body = $("reqBody");

    if (!body) return;

    body.textContent = "";

    RANKS.forEach((rank, index) => {
      const row = document.createElement("tr");

      [rank.label, THRESHOLDS.en[index] + "+ WPM", THRESHOLDS.hi[index] + "+ WPM", rank.tagline].forEach((text, column) => {
        const cell = document.createElement(column === 0 ? "th" : "td");

        cell.textContent = text;
        row.appendChild(cell);
      });

      body.appendChild(row);
    });
  }

  // ------------------------------------------
  // Certificate window (name, preview, download, print)
  // ------------------------------------------

  function currentName() {
    const check = checkName($("certName").value);

    return check.ok ? check.name : "";
  }

  function updateModalState() {
    const check = checkName($("certName").value);
    const empty = $("certName").value.trim() === "";

    $("certDownload").disabled = !check.ok;
    $("certPrint").disabled = !check.ok;

    $("nameHint").textContent = check.ok
      ? "This name appears on the certificate. You can correct it before downloading."
      : empty
        ? "Enter your full name once. It is saved in this browser and used for all your certificates."
        : check.message;

    $("nameHint").classList.toggle("error", !check.ok && !empty);
    $("certName").setAttribute("aria-invalid", !check.ok && !empty ? "true" : "false");
  }

  function paintModal() {
    if (!modalRank || !state.certs[modalRank]) return;

    paint($("certPreview"), certificateData(modalRank, currentName()));
  }

  function saveName() {
    const check = checkName($("certName").value);

    if (!check.ok) {
      updateModalState();
      return false;
    }

    $("certName").value = check.name;
    state.name = check.name;
    saveState();
    updateModalState();

    return true;
  }

  function openCertificate(rankKey) {
    // Only unlocked certificates can be opened
    if (!state.certs[rankKey]) return;

    modalRank = rankKey;

    const rank = RANKS.find((item) => item.key === rankKey);
    const cert = state.certs[rankKey];

    $("certModalTitle").textContent = rank.label + " Certificate";
    $("certMeta").textContent = "Certificate ID " + cert.id + "  |  Issued " + formatDate(cert.issuedAt);
    $("certName").value = state.name;

    sizeCanvas($("certPreview"), 1400);

    $("certModal").hidden = false;
    document.body.classList.add("modal-open");

    updateModalState();
    paintModal();

    setTimeout(() => $("certName").focus(), 30);
  }

  function closeCertificate() {
    $("certModal").hidden = true;
    document.body.classList.remove("modal-open");
    modalRank = null;
  }

  // Draws the certificate in full print size
  function renderFullCanvas(rankKey, name) {
    return fontsReady().then(() => {
      const canvas = document.createElement("canvas");

      sizeCanvas(canvas, PDF_WIDTH);

      CertificateArt.drawCertificate(canvas.getContext("2d"), PDF_WIDTH, certificateData(rankKey, name));

      return canvas;
    });
  }

  function downloadFile(bytes, fileName) {
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function downloadPdf() {
    if (!modalRank || !saveName()) return;

    const rankKey = modalRank;
    const rank = RANKS.find((item) => item.key === rankKey);
    const cert = state.certs[rankKey];

    $("certDownload").disabled = true;

    renderFullCanvas(rankKey, state.name)
      .then(
        (canvas) =>
          new Promise((resolve, reject) => {
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/jpeg", 0.96);
          }),
      )
      .then((blob) => blob.arrayBuffer())
      .then((buffer) => {
        const pdf = buildCertificatePdf(new Uint8Array(buffer), PDF_WIDTH, PDF_HEIGHT, "Typing Speed Test " + rank.label + " Certificate");

        downloadFile(pdf, "Typing-Speed-Test-" + rank.label + "-Certificate-" + cert.id + ".pdf");
      })
      .catch(() => {
        $("nameHint").textContent = "The PDF could not be created in this browser. Please try the Print option and choose Save as PDF.";
        $("nameHint").classList.add("error");
      })
      .then(() => {
        updateModalState();
      });
  }

  function printCertificate() {
    if (!modalRank || !saveName()) return;

    renderFullCanvas(modalRank, state.name).then((canvas) => {
      const sheet = $("printSheet");
      const image = sheet.querySelector("img");

      const finish = () => {
        document.body.classList.remove("printing");
        window.removeEventListener("afterprint", finish);
      };

      image.onload = () => {
        document.body.classList.add("printing");
        window.addEventListener("afterprint", finish);
        window.print();
      };

      image.src = canvas.toDataURL("image/jpeg", 0.95);
    });
  }

  // ------------------------------------------
  // Start
  // ------------------------------------------

  function init(settings) {
    options = settings || {};
    state = loadState();

    const open = () => {
      if (options.openCertificates) options.openCertificates();
    };

    if ($("openCerts")) $("openCerts").addEventListener("click", open);

    if ($("certClose")) $("certClose").addEventListener("click", closeCertificate);

    if ($("certModal")) {
      $("certModal").addEventListener("click", (event) => {
        if (event.target === $("certModal")) closeCertificate();
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !$("certModal").hidden) closeCertificate();
      });

      $("nameForm").addEventListener("submit", (event) => {
        event.preventDefault();

        if (saveName()) paintModal();
      });

      $("certName").addEventListener("input", () => {
        updateModalState();

        clearTimeout(previewTimer);
        previewTimer = setTimeout(paintModal, 150);
      });

      $("certDownload").addEventListener("click", downloadPdf);
      $("certPrint").addEventListener("click", printCertificate);
    }

    if ($("toastClose")) {
      $("toastClose").addEventListener("click", () => {
        $("toast").hidden = true;
      });
    }

    // Another tab changed the data
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) {
        state = loadState();

        if (options.refresh) options.refresh();
      }
    });
  }

  return {
    init,
    evaluate,
    renderRankCard,
    renderResult,
    hideResult,
    renderGrid,
    openCertificate,
    closeCertificate,
    thresholds,
    rankIndex,
    checkName,
    progress,
    RANKS,
    MIN_SECONDS,
    MIN_ACCURACY,
    getState: () => state,
    reload: () => {
      state = loadState();
    },
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { buildCertificatePdf };
}
