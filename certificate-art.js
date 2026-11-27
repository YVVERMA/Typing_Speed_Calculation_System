// ==========================================
// CERTIFICATE ARTWORK
//
// Draws the four certificates (A4 landscape, 297 x 210 mm).
// Everything is drawn in millimetres, so the same drawing is used
// for the small preview on the screen and for the print-quality
// PDF (300 DPI). That is why the preview and the PDF look the same.
// ==========================================

(function (root) {
  "use strict";

  const W = 297;
  const H = 210;
  const CX = W / 2;
  const TAU = Math.PI * 2;

  // Pixels per millimetre of the current drawing (used for shadows)
  let S = 1;

  const FONT = {
    title: '"CertCinzelBold", "Cinzel", Georgia, serif',
    caps: '"CertCinzel", "Cinzel", Georgia, serif',
    serif: '"CertGaramond", "Cormorant Garamond", Georgia, serif',
    italic: '"CertGaramondItalic", "Cormorant Garamond", Georgia, serif',
    number: '"CertPlayfair", "Playfair Display", Georgia, serif',
    script: '"CertScript", "Great Vibes", "Noto Sans Devanagari", "Nirmala UI", "Segoe Script", Georgia, serif',
  };

  const GOLD = [[0, "#8a6420"], [0.22, "#f3dc92"], [0.5, "#b8872b"], [0.74, "#f7e6a8"], [1, "#8a6420"]];
  const SILVER = [[0, "#8d96a5"], [0.22, "#f5f7fa"], [0.5, "#a7afbc"], [0.74, "#fcfdfe"], [1, "#8a94a3"]];
  const NAVY_METAL = [[0, "#0a2150"], [0.5, "#1b4aa0"], [1, "#0a2150"]];

  const RANKS = {
    beginner: { label: "BEGINNER", numeral: "I" },
    intermediate: { label: "INTERMEDIATE", numeral: "II" },
    advanced: { label: "ADVANCED", numeral: "III" },
    expert: { label: "EXPERT", numeral: "IV" },
  };

  // ------------------------------------------
  // Small drawing helpers
  // ------------------------------------------

  function gradient(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  }

  function radial(ctx, x, y, r0, r1, stops) {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  }

  // Text with space between the letters (used for capital letters)
  function spaced(ctx, text, x, y, spacing, align) {
    const chars = [...text];
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);

    let left = x;

    if (align === "center" || align === undefined) left = x - total / 2;
    if (align === "right") left = x - total;

    ctx.textAlign = "left";

    chars.forEach((c, i) => {
      ctx.fillText(c, left, y);
      left += widths[i] + spacing;
    });

    return total;
  }

  function spacedWidth(ctx, text, spacing) {
    const chars = [...text];
    return chars.reduce((sum, c) => sum + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
  }

  // Text along a circle (top text reads clockwise, bottom text reads left to right)
  function arcText(ctx, text, cx, cy, r, centerDeg, gapDeg, bottom) {
    const chars = [...text];
    const widths = chars.map((c) => ctx.measureText(c).width);
    const steps = widths.map((w) => w / r + (gapDeg * Math.PI) / 180);
    const total = steps.reduce((a, b) => a + b, 0);

    let angle = (centerDeg * Math.PI) / 180 + (bottom ? total / 2 : -total / 2);

    ctx.textAlign = "center";

    chars.forEach((c, i) => {
      const middle = bottom ? angle - steps[i] / 2 : angle + steps[i] / 2;

      ctx.save();
      ctx.translate(cx + r * Math.cos(middle), cy + r * Math.sin(middle));
      ctx.rotate(bottom ? middle - Math.PI / 2 : middle + Math.PI / 2);
      ctx.fillText(c, 0, 0);
      ctx.restore();

      angle += bottom ? -steps[i] : steps[i];
    });
  }

  function fitSize(ctx, text, family, max, min, maxWidth) {
    let size = max;

    ctx.font = size + "px " + family;

    while (ctx.measureText(text).width > maxWidth && size > min) {
      size -= 0.4;
      ctx.font = size + "px " + family;
    }

    return size;
  }

  function line(ctx, x0, y0, x1, y1, width, style) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineWidth = width;
    ctx.strokeStyle = style;
    ctx.stroke();
  }

  function rect(ctx, inset, width, style) {
    ctx.lineWidth = width;
    ctx.strokeStyle = style;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  }

  function diamond(ctx, x, y, size, style) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size, y);
    ctx.closePath();
    ctx.fillStyle = style;
    ctx.fill();
  }

  function star(ctx, x, y, outer, inner, style, points) {
    const n = points || 5;

    ctx.beginPath();

    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI * i) / n - Math.PI / 2;

      ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }

    ctx.closePath();
    ctx.fillStyle = style;
    ctx.fill();
  }

  // Rosette (wavy circle) used for seals
  function rosette(ctx, x, y, r, waves, depth) {
    ctx.beginPath();

    for (let i = 0; i <= 360; i++) {
      const a = (i / 360) * TAU;
      const rr = r + depth * Math.cos(a * waves);

      ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    }

    ctx.closePath();
  }

  // Fine overlapping circles (a security-print style pattern)
  function guilloche(ctx, x, y, r, offset, count, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;

    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;

      ctx.beginPath();
      ctx.arc(x + offset * Math.cos(a), y + offset * Math.sin(a), r, 0, TAU);
      ctx.stroke();
    }
  }

  // Fine wave lines
  function waves(ctx, x, y, w, h, count, amp, length, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;

    for (let i = 0; i < count; i++) {
      ctx.beginPath();

      for (let px = 0; px <= w; px += 0.8) {
        const py = y + (h / count) * i + amp * Math.sin((px / length) * TAU + i * 0.45);

        if (px === 0) ctx.moveTo(x + px, py);
        else ctx.lineTo(x + px, py);
      }

      ctx.stroke();
    }
  }

  // Laurel branches around a circle
  function laurel(ctx, x, y, r, leaves, size, style) {
    [-1, 1].forEach((side) => {
      for (let i = 0; i < leaves; i++) {
        const t = i / (leaves - 1);
        const a = Math.PI / 2 + side * (0.25 + t * 2.2);
        const px = x + r * Math.cos(a);
        const py = y + r * Math.sin(a);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a + (side > 0 ? 0.5 : -0.5) + Math.PI);

        for (const flip of [-1, 1]) {
          ctx.save();
          ctx.rotate(flip * 0.55);
          ctx.beginPath();
          ctx.ellipse(0, -size * 0.55, size * 0.28, size * 0.62, 0, 0, TAU);
          ctx.fillStyle = style;
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
      }
    });
  }

  // Quarter circles in a corner (x, y is the corner, sx and sy point to the inside)
  function cornerArcs(ctx, x, y, sx, sy, radii, widths, styles) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);

    radii.forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI / 2);
      ctx.lineWidth = widths[i];
      ctx.strokeStyle = styles[i];
      ctx.stroke();
    });

    ctx.restore();
  }

  // ------------------------------------------
  // Logo (same branding as the website)
  // ------------------------------------------

  function drawLogo(ctx, cx, cy, size, tile, keys, wordColor, wordFont, wordSize, spacing) {
    ctx.font = wordSize + "px " + wordFont;

    const text = "TYPING SPEED TEST";
    const textWidth = spacedWidth(ctx, text, spacing);
    const gap = size * 0.5;
    const total = size + gap + textWidth;
    const left = cx - total / 2;

    // Rounded tile
    const r = size * 0.24;

    ctx.beginPath();
    ctx.moveTo(left + r, cy - size / 2);
    ctx.arcTo(left + size, cy - size / 2, left + size, cy + size / 2, r);
    ctx.arcTo(left + size, cy + size / 2, left, cy + size / 2, r);
    ctx.arcTo(left, cy + size / 2, left, cy - size / 2, r);
    ctx.arcTo(left, cy - size / 2, left + size, cy - size / 2, r);
    ctx.closePath();
    ctx.fillStyle = tile;
    ctx.fill();

    // Keyboard keys
    const kw = size * 0.17;
    const kh = size * 0.15;
    const gapKey = size * 0.055;
    const rows = [4, 4, 3];

    rows.forEach((count, row) => {
      const rowWidth = count * kw + (count - 1) * gapKey;
      const ox = left + size / 2 - rowWidth / 2;
      const oy = cy - size * 0.24 + row * (kh + gapKey);

      for (let i = 0; i < count; i++) {
        ctx.fillStyle = keys;
        ctx.fillRect(ox + i * (kw + gapKey), oy, kw, kh);
      }
    });

    ctx.fillStyle = wordColor;
    ctx.font = wordSize + "px " + wordFont;
    ctx.textBaseline = "alphabetic";
    spaced(ctx, text, left + size + gap, cy + wordSize * 0.36, spacing, "left");
  }

  // ------------------------------------------
  // Seal (round badge) with ribbon
  // ------------------------------------------

  function drawSeal(ctx, x, y, R, o) {
    // Ribbon tails
    if (o.ribbon) {
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(x + side * R * 0.15, y + R * 0.5);
        ctx.lineTo(x + side * R * 0.9, y + R * 0.8);
        ctx.lineTo(x + side * R * 1.05, y + R * 1.5);
        ctx.lineTo(x + side * R * 0.68, y + R * 1.3);
        ctx.lineTo(x + side * R * 0.4, y + R * 1.52);
        ctx.lineTo(x + side * R * 0.1, y + R * 0.9);
        ctx.closePath();
        ctx.fillStyle = gradient(ctx, x - R, y, x + R, y + R * 2, o.ribbon);
        ctx.fill();
        ctx.lineWidth = 0.25;
        ctx.strokeStyle = o.ribbonEdge;
        ctx.stroke();
      });
    }

    if (o.laurel) laurel(ctx, x, y, R * 1.0, 13, R * 0.27, o.laurel);

    // Soft shadow and rosette
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = 1.6 * S;
    ctx.shadowOffsetY = 0.6 * S;
    rosette(ctx, x, y, R * 0.93, o.waves || 28, R * 0.06);
    ctx.fillStyle = gradient(ctx, x - R, y - R, x + R, y + R, o.rim);
    ctx.fill();
    ctx.restore();

    // Fine rim line
    rosette(ctx, x, y, R * 0.93, o.waves || 28, R * 0.06);
    ctx.lineWidth = 0.2;
    ctx.strokeStyle = o.rimLine;
    ctx.stroke();

    // Face
    ctx.beginPath();
    ctx.arc(x, y, R * 0.8, 0, TAU);
    ctx.fillStyle = Array.isArray(o.face) ? gradient(ctx, x - R, y - R, x + R, y + R, o.face) : o.face;
    ctx.fill();
    ctx.lineWidth = 0.35;
    ctx.strokeStyle = o.ring;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, R * 0.72, 0, TAU);
    ctx.lineWidth = 0.18;
    ctx.stroke();

    // Text around the seal
    ctx.fillStyle = o.text;
    ctx.textBaseline = "alphabetic";
    ctx.font = R * 0.125 + "px " + FONT.title;
    arcText(ctx, "TYPING SPEED TEST", x, y, R * 0.6, -90, 3.4, false);
    arcText(ctx, o.label, x, y, R * 0.6 + R * 0.09, 90, 3.4, true);

    // Small stars at the sides
    star(ctx, x - R * 0.6, y + R * 0.04, R * 0.07, R * 0.03, o.text, 5);
    star(ctx, x + R * 0.6, y + R * 0.04, R * 0.07, R * 0.03, o.text, 5);

    // Number of the rank
    ctx.font = R * 0.5 + "px " + FONT.title;
    ctx.fillStyle = o.numeralFill || o.text;
    ctx.textAlign = "center";
    ctx.fillText(o.numeral, x, y + R * 0.19);
  }

  // ------------------------------------------
  // The four designs (paper, borders and decorations)
  // ------------------------------------------

  const DESIGNS = {
    // 1. BEGINNER: elegant navy and white
    beginner: {
      ink: "#0c2557",
      accent: "#1d4fa3",
      body: "#3a4966",
      muted: "#74829b",
      line: "#c5cfe0",
      name: "#0c2557",
      logoTile: gradient2("#0c2557", "#1d4fa3"),
      logoKeys: "#ffffff",
      titleFont: FONT.title,

      paper(ctx) {
        ctx.fillStyle = "#fdfdfb";
        ctx.fillRect(0, 0, W, H);

        // Faint pattern behind the text
        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 14, W - 28, H - 28);
        ctx.clip();
        guilloche(ctx, CX, 105, 58, 26, 90, "rgba(12, 37, 87, 0.035)", 0.18);
        waves(ctx, 14, 14, W - 28, 12, 7, 1.2, 14, "rgba(12, 37, 87, 0.07)", 0.18);
        waves(ctx, 14, H - 26, W - 28, 12, 7, 1.2, 14, "rgba(12, 37, 87, 0.07)", 0.18);
        ctx.restore();
      },

      frame(ctx) {
        rect(ctx, 7, 1.5, "#0c2557");
        rect(ctx, 10.5, 0.4, "#0c2557");
        rect(ctx, 12.2, 0.22, "#8da2c8");

        [[12.2, 12.2, 1, 1], [W - 12.2, 12.2, -1, 1], [12.2, H - 12.2, 1, -1], [W - 12.2, H - 12.2, -1, -1]].forEach(([x, y, sx, sy]) => {
          cornerArcs(ctx, x, y, sx, sy, [13, 9.5, 6], [0.5, 0.3, 0.2], ["#0c2557", "#1d4fa3", "#8da2c8"]);
          ctx.fillStyle = "#0c2557";
          ctx.fillRect(x - (sx > 0 ? 0 : 3.2), y - (sy > 0 ? 0 : 3.2), 3.2, 3.2);
        });
      },

      seal: {
        rim: NAVY_METAL, rimLine: "#06173a", face: "#0c2557", ring: "#d9e2f3", text: "#ffffff", numeralFill: "#ffffff",
        ribbon: null,
      },
    },

    // 2. INTERMEDIATE: premium silver
    intermediate: {
      ink: "#1f2a3a",
      accent: "#4a5f7a",
      body: "#3d4757",
      muted: "#7d8798",
      line: "#b9c0cc",
      name: "#1f2a3a",
      logoTile: gradient2("#2a3547", "#6d7c93"),
      logoKeys: "#f3f6fa",
      titleFont: FONT.title,

      paper(ctx) {
        ctx.fillStyle = gradient(ctx, 0, 0, W, H, [[0, "#fafbfc"], [0.5, "#eceff3"], [1, "#f9fafb"]]);
        ctx.fillRect(0, 0, W, H);

        // Fine diagonal lines (brushed metal feel)
        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 14, W - 28, H - 28);
        ctx.clip();
        ctx.strokeStyle = "rgba(90, 105, 130, 0.07)";
        ctx.lineWidth = 0.12;

        for (let i = -H; i < W; i += 1.6) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + H, H);
          ctx.stroke();
        }

        guilloche(ctx, CX, 105, 62, 30, 100, "rgba(70, 90, 120, 0.06)", 0.16);
        ctx.restore();
      },

      frame(ctx) {
        // Metallic silver frame
        rect(ctx, 6.6, 3.2, gradient(ctx, 0, 0, W, H, SILVER));
        rect(ctx, 5, 0.3, "#5d6879");
        rect(ctx, 8.3, 0.3, "#5d6879");
        rect(ctx, 11.2, 0.55, "#2a3547");
        rect(ctx, 12.9, 0.25, gradient(ctx, 0, 0, W, H, SILVER));

        // Corner pieces
        [[12.9, 12.9, 1, 1], [W - 12.9, 12.9, -1, 1], [12.9, H - 12.9, 1, -1], [W - 12.9, H - 12.9, -1, -1]].forEach(([x, y, sx, sy]) => {
          cornerArcs(ctx, x, y, sx, sy, [15, 12, 9], [0.6, 0.3, 0.3], ["#2a3547", gradient(ctx, 0, 0, W, H, SILVER), "#2a3547"]);

          diamond(ctx, x + sx * 3.4, y + sy * 3.4, 2.6, gradient(ctx, x - 4, y - 4, x + 4, y + 4, SILVER));
          ctx.lineWidth = 0.25;
          ctx.strokeStyle = "#2a3547";
          ctx.beginPath();
          ctx.moveTo(x + sx * 3.4, y + sy * 0.8);
          ctx.lineTo(x + sx * 6, y + sy * 3.4);
          ctx.lineTo(x + sx * 3.4, y + sy * 6);
          ctx.lineTo(x + sx * 0.8, y + sy * 3.4);
          ctx.closePath();
          ctx.stroke();
        });

        // Small diamonds in the middle of each side
        [[CX, 11.2], [CX, H - 11.2]].forEach(([x, y]) => diamond(ctx, x, y, 1.6, "#2a3547"));
        [[11.2, H / 2], [W - 11.2, H / 2]].forEach(([x, y]) => diamond(ctx, x, y, 1.6, "#2a3547"));
      },

      seal: {
        rim: SILVER, rimLine: "#59647a", face: [[0, "#ffffff"], [0.5, "#dde2ea"], [1, "#b4bcc9"]], ring: "#59647a", text: "#2a3547", numeralFill: "#2a3547",
        ribbon: [[0, "#3b475c"], [1, "#1c2433"]], ribbonEdge: "#aab3c2", waves: 32,
      },
    },

    // 3. ADVANCED: royal gold
    advanced: {
      ink: "#10264f",
      accent: "#9a6f1d",
      body: "#3d4358",
      muted: "#857a62",
      line: "#cdb67a",
      name: "#10264f",
      logoTile: gradient2("#10264f", "#27468a"),
      logoKeys: "#f3dc92",
      titleFont: FONT.title,

      paper(ctx) {
        ctx.fillStyle = radial(ctx, CX, 105, 20, 190, [[0, "#fffaf0"], [0.7, "#f8f0da"], [1, "#eadcb4"]]);
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 14, W - 28, H - 28);
        ctx.clip();
        guilloche(ctx, CX, 105, 64, 30, 110, "rgba(154, 111, 29, 0.07)", 0.17);
        waves(ctx, 14, 14, W - 28, 10, 6, 1, 12, "rgba(154, 111, 29, 0.1)", 0.17);
        waves(ctx, 14, H - 24, W - 28, 10, 6, 1, 12, "rgba(154, 111, 29, 0.1)", 0.17);
        ctx.restore();
      },

      frame(ctx) {
        rect(ctx, 5.2, 0.6, "#10264f");

        // Gold band with a small pattern
        rect(ctx, 8.6, 3.4, gradient(ctx, 0, 0, W, H, GOLD));

        ctx.fillStyle = "#10264f";

        for (let x = 12; x < W - 11; x += 4.2) {
          [8.6, H - 8.6].forEach((y) => diamond(ctx, x, y, 0.75, "#10264f"));
        }

        for (let y = 12; y < H - 11; y += 4.2) {
          [8.6, W - 8.6].forEach((x) => diamond(ctx, x, y, 0.75, "#10264f"));
        }

        rect(ctx, 11.6, 0.7, "#10264f");
        rect(ctx, 13.2, 0.35, gradient(ctx, 0, 0, W, H, GOLD));

        // Corner fans
        [[8.6, 8.6, 1, 1], [W - 8.6, 8.6, -1, 1], [8.6, H - 8.6, 1, -1], [W - 8.6, H - 8.6, -1, -1]].forEach(([x, y, sx, sy]) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(sx, sy);

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 19, 0, Math.PI / 2);
          ctx.closePath();
          ctx.fillStyle = gradient(ctx, 0, 0, 19, 19, GOLD);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 14.2, 0, Math.PI / 2);
          ctx.closePath();
          ctx.fillStyle = "#10264f";
          ctx.fill();

          ctx.strokeStyle = "rgba(243, 220, 146, 0.8)";
          ctx.lineWidth = 0.22;

          for (let i = 1; i < 7; i++) {
            const a = (i / 7) * (Math.PI / 2);

            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
            ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(0, 0, 9.5, 0, Math.PI / 2);
          ctx.stroke();

          ctx.restore();
        });
      },

      seal: {
        rim: GOLD, rimLine: "#7a5410", face: [[0, "#fff4cf"], [0.5, "#e9c866"], [1, "#b8872b"]], ring: "#7a5410", text: "#10264f", numeralFill: "#10264f",
        ribbon: [[0, "#8b1d3a"], [1, "#5c0f26"]], ribbonEdge: "#d9b45a", waves: 26,
      },
    },

    // 4. EXPERT: luxury black and gold
    expert: {
      ink: "#f0d98c",
      accent: "#f0d98c",
      body: "#d9d3c1",
      muted: "#a79c7c",
      line: "#6b5a2c",
      name: "#ffffff",
      logoTile: gradient2("#f3dc92", "#a8761f"),
      logoKeys: "#0a0a0c",
      titleFont: FONT.title,

      paper(ctx) {
        ctx.fillStyle = radial(ctx, CX, 100, 10, 200, [[0, "#1a1a1f"], [0.6, "#0d0d10"], [1, "#050506"]]);
        ctx.fillRect(0, 0, W, H);

        // Fine gold stripes
        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 14, W - 28, H - 28);
        ctx.clip();
        ctx.strokeStyle = "rgba(240, 217, 140, 0.05)";
        ctx.lineWidth = 0.12;

        for (let x = 14; x < W - 14; x += 1.3) {
          ctx.beginPath();
          ctx.moveTo(x, 14);
          ctx.lineTo(x, H - 14);
          ctx.stroke();
        }

        // Rays behind the seal
        ctx.strokeStyle = "rgba(240, 217, 140, 0.07)";
        ctx.lineWidth = 0.18;

        for (let i = 0; i < 90; i++) {
          const a = Math.PI + (i / 89) * Math.PI;

          ctx.beginPath();
          ctx.moveTo(CX + Math.cos(a) * 20, 164 + Math.sin(a) * 20);
          ctx.lineTo(CX + Math.cos(a) * 190, 164 + Math.sin(a) * 190);
          ctx.stroke();
        }

        guilloche(ctx, CX, 105, 62, 32, 110, "rgba(240, 217, 140, 0.05)", 0.16);
        ctx.restore();
      },

      frame(ctx) {
        const gold = gradient(ctx, 0, 0, W, H, GOLD);

        rect(ctx, 5.6, 2.4, gold);
        rect(ctx, 9.2, 0.45, gold);
        rect(ctx, 11.2, 1.1, gold);
        rect(ctx, 13, 0.25, "rgba(240, 217, 140, 0.55)");

        // Art deco corners (stepped blocks and fan lines)
        [[5.6, 5.6, 1, 1], [W - 5.6, 5.6, -1, 1], [5.6, H - 5.6, 1, -1], [W - 5.6, H - 5.6, -1, -1]].forEach(([x, y, sx, sy]) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(sx, sy);

          ctx.fillStyle = gold;
          ctx.fillRect(-1.2, -1.2, 24, 3.4);
          ctx.fillRect(-1.2, -1.2, 3.4, 24);
          ctx.fillRect(4.4, 4.4, 14, 1.2);
          ctx.fillRect(4.4, 4.4, 1.2, 14);
          ctx.fillRect(8.4, 8.4, 6, 0.9);
          ctx.fillRect(8.4, 8.4, 0.9, 6);

          // Fan
          ctx.strokeStyle = "rgba(240, 217, 140, 0.75)";
          ctx.lineWidth = 0.22;

          for (let i = 0; i <= 8; i++) {
            const a = (i / 8) * (Math.PI / 2);

            ctx.beginPath();
            ctx.moveTo(10 + Math.cos(a) * 3, 10 + Math.sin(a) * 3);
            ctx.lineTo(10 + Math.cos(a) * 9, 10 + Math.sin(a) * 9);
            ctx.stroke();
          }

          ctx.restore();
        });

        // Ornaments in the middle of each side
        [[CX, 9.2], [CX, H - 9.2]].forEach(([x, y]) => {
          line(ctx, x - 40, y, x - 5, y, 0.3, gold);
          line(ctx, x + 5, y, x + 40, y, 0.3, gold);
          diamond(ctx, x, y, 2.6, gold);
          diamond(ctx, x, y, 1.2, "#0a0a0c");
          diamond(ctx, x - 44, y, 1, gold);
          diamond(ctx, x + 44, y, 1, gold);
        });

        [[9.2, H / 2], [W - 9.2, H / 2]].forEach(([x, y]) => {
          line(ctx, x, y - 22, x, y - 4, 0.3, gold);
          line(ctx, x, y + 4, x, y + 22, 0.3, gold);
          diamond(ctx, x, y, 2.2, gold);
          diamond(ctx, x, y, 1, "#0a0a0c");
        });
      },

      seal: {
        rim: GOLD, rimLine: "#6f4c10", face: [[0, "#1b1b20"], [1, "#050506"]], ring: "#f0d98c", text: "#f0d98c", numeralFill: "#f3dc92",
        ribbon: [[0, "#1a1a1f"], [1, "#050506"]], ribbonEdge: "#f0d98c", waves: 36, laurel: "#e7c76e",
      },
    },
  };

  function gradient2(a, b) {
    return { a, b, isTile: true };
  }

  function tileStyle(ctx, tile, x0, y0, x1, y1) {
    return tile && tile.isTile ? gradient(ctx, x0, y0, x1, y1, [[0, tile.a], [1, tile.b]]) : tile;
  }

  // ------------------------------------------
  // The text on the certificate
  // ------------------------------------------

  function drawContent(ctx, key, d, data) {
    const rank = RANKS[key];
    const expert = key === "expert";

    ctx.textBaseline = "alphabetic";

    // Colors that change with the design
    const titleFill = expert ? gradient(ctx, CX - 110, 0, CX + 110, 0, GOLD) : d.ink;
    const rankFill = expert ? gradient(ctx, CX - 60, 0, CX + 60, 0, GOLD) : key === "advanced" ? gradient(ctx, CX - 60, 0, CX + 60, 0, [[0, "#7a5410"], [0.5, "#b8872b"], [1, "#7a5410"]]) : key === "intermediate" ? gradient(ctx, CX - 60, 0, CX + 60, 0, [[0, "#2a3547"], [0.5, "#5b6b84"], [1, "#2a3547"]]) : d.accent;

    // Logo and platform name
    const tile = tileStyle(ctx, d.logoTile, CX - 42, 18, CX - 30, 30);
    drawLogo(ctx, CX, 24, 9, tile, d.logoKeys, expert ? "#f0d98c" : d.ink, FONT.title, 4.2, 1.3);

    // Title
    ctx.fillStyle = titleFill;
    ctx.font = "10.4px " + FONT.title;
    spaced(ctx, "CERTIFICATE OF ACHIEVEMENT", CX, 48, 1.55, "center");

    // Divider
    const lineColor = expert ? gradient(ctx, CX - 50, 0, CX + 50, 0, GOLD) : key === "advanced" ? gradient(ctx, CX - 50, 0, CX + 50, 0, GOLD) : d.line;

    line(ctx, CX - 52, 54, CX - 5, 54, 0.35, lineColor);
    line(ctx, CX + 5, 54, CX + 52, 54, 0.35, lineColor);
    diamond(ctx, CX, 54, 1.6, expert || key === "advanced" ? gradient(ctx, CX - 2, 52, CX + 2, 56, GOLD) : d.accent);

    // Presented to
    ctx.fillStyle = d.muted;
    ctx.font = "5.4px " + FONT.italic;
    ctx.textAlign = "center";
    ctx.fillText("This certificate is proudly presented to", CX, 65);

    // Name
    const name = (data.name || "").trim();

    if (name) {
      const size = fitSize(ctx, name, FONT.script, 18, 8, 190);

      ctx.font = size + "px " + FONT.script;
      ctx.fillStyle = d.name;
      ctx.textAlign = "center";
      ctx.fillText(name, CX, 85);
    }

    line(ctx, CX - 78, 89.5, CX + 78, 89.5, 0.3, expert ? "rgba(240, 217, 140, 0.55)" : d.line);

    // Statement
    ctx.fillStyle = d.body;
    ctx.font = "4.8px " + FONT.serif;
    ctx.textAlign = "center";
    ctx.fillText("for successfully completing a timed typing assessment", CX, 100);
    ctx.fillText("and achieving the rank of", CX, 106.5);

    // Rank
    ctx.font = "12px " + FONT.title;
    ctx.fillStyle = rankFill;

    const rankWidth = spaced(ctx, rank.label, CX, 122, 2.2, "center");

    const starStyle = expert || key === "advanced" ? gradient(ctx, 0, 112, 0, 124, GOLD) : d.accent;

    [-1, 1].forEach((side) => {
      const x = CX + side * (rankWidth / 2 + 11);

      star(ctx, x, 118.4, 2.2, 0.9, starStyle, 5);
      line(ctx, x + side * 4, 118.4, x + side * 17, 118.4, 0.3, lineColor);
    });

    // Results
    const cols = [
      { label: "TYPING SPEED", value: String(data.wpm) + " WPM", x: CX - 62 },
      { label: "ACCURACY", value: String(data.accuracy) + "%", x: CX },
      { label: "LANGUAGE", value: data.language || "English", x: CX + 62 },
    ];

    cols.forEach((col) => {
      ctx.fillStyle = d.muted;
      ctx.font = "2.7px " + FONT.caps;
      spaced(ctx, col.label, col.x, 131.5, 0.9, "center");

      ctx.fillStyle = expert ? "#ffffff" : d.ink;
      ctx.font = "8.2px " + FONT.number;
      ctx.textAlign = "center";
      ctx.fillText(col.value, col.x, 141);
    });

    line(ctx, CX - 31, 128.5, CX - 31, 142.5, 0.3, d.line);
    line(ctx, CX + 31, 128.5, CX + 31, 142.5, 0.3, d.line);

    // Date (left)
    ctx.fillStyle = expert ? "#ffffff" : d.ink;
    ctx.font = "5.2px " + FONT.serif;
    ctx.textAlign = "center";
    ctx.fillText(data.dateText || "", 62, 164);
    line(ctx, 36, 167, 88, 167, 0.3, expert ? "rgba(240, 217, 140, 0.6)" : d.ink);
    ctx.fillStyle = d.muted;
    ctx.font = "2.6px " + FONT.caps;
    spaced(ctx, "DATE OF ISSUE", 62, 172, 0.9, "center");

    // Signature (right)
    ctx.fillStyle = expert ? "#f0d98c" : d.ink;
    ctx.font = "9px " + FONT.script;
    ctx.textAlign = "center";
    ctx.fillText("Typing Speed Test", 235, 164.5);
    line(ctx, 209, 167, 261, 167, 0.3, expert ? "rgba(240, 217, 140, 0.6)" : d.ink);
    ctx.fillStyle = d.muted;
    ctx.font = "2.6px " + FONT.caps;
    spaced(ctx, "AUTHORISED SIGNATORY", 235, 172, 0.9, "center");

    // Seal
    const sealOptions = Object.assign({ numeral: rank.numeral, label: rank.label }, d.seal);

    drawSeal(ctx, CX, 164, expert ? 15.5 : 15, sealOptions);

    // Certificate ID and note
    ctx.fillStyle = d.muted;
    ctx.font = "2.7px " + FONT.caps;
    spaced(ctx, "CERTIFICATE ID  " + (data.id || ""), CX, 190.2, 0.8, "center");

    ctx.font = "3px " + FONT.italic;
    ctx.textAlign = "center";
    ctx.fillText("Issued by the Typing Speed Test platform. This is not an accredited or institutional qualification.", CX, 194.6);
  }

  // ------------------------------------------
  // Main function
  // ------------------------------------------

  // data: { rank, name, wpm, accuracy, language, dateText, id }
  function drawCertificate(ctx, pixelWidth, data) {
    const key = DESIGNS[data.rank] ? data.rank : "beginner";
    const design = DESIGNS[key];

    S = pixelWidth / W;

    ctx.save();
    ctx.setTransform(S, 0, 0, S, 0, 0);

    design.paper(ctx);
    design.frame(ctx);
    drawContent(ctx, key, design, data);

    ctx.restore();
  }

  const api = { drawCertificate, RANKS, WIDTH_MM: W, HEIGHT_MM: H };

  if (typeof module !== "undefined" && module.exports) module.exports = api;

  root.CertificateArt = api;
})(typeof window !== "undefined" ? window : globalThis);
