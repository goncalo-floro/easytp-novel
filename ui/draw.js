"use strict";
// Desenhos feitos de formas. O mesmo desenho sai em SVG, para o browser, ou em pontos, para um PNG. Não precisa de mais nada.
globalThis.Draw = (() => {
  const n = v => Math.round(v * 10) / 10, K = .5523;
  const ellipse = (x, y, rx, ry = rx) => `M${n(x - rx)} ${n(y)}C${n(x - rx)} ${n(y - ry * K)} ${n(x - rx * K)} ${n(y - ry)} ${n(x)} ${n(y - ry)}C${n(x + rx * K)} ${n(y - ry)} ${n(x + rx)} ${n(y - ry * K)} ${n(x + rx)} ${n(y)}C${n(x + rx)} ${n(y + ry * K)} ${n(x + rx * K)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - rx * K)} ${n(y + ry)} ${n(x - rx)} ${n(y + ry * K)} ${n(x - rx)} ${n(y)}Z`;
  const box = (x, y, w, h, r = 0) => { r = Math.min(r, w / 2, h / 2); return r ? `M${n(x + r)} ${n(y)}L${n(x + w - r)} ${n(y)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}L${n(x + w)} ${n(y + h - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}L${n(x + r)} ${n(y + h)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}L${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z` : `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`; };
  const poly = (...p) => p.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("") + "Z";
  const parts = d => [...d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)].map(m => [m[1], (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number)]);
  /** Move, aumenta ou vira um caminho. */
  const move = (d, { x = 0, y = 0, k = 1, kx = k, ky = k, turn = 0, cx = 0, cy = 0 }) => { const c = Math.cos(turn), s = Math.sin(turn); return parts(d).map(([t, v]) => t + v.map((_, i) => { if (i % 2) return null; const a = (v[i] - cx) * kx, b = (v[i + 1] - cy) * ky; return `${n(a * c - b * s + cx + x)} ${n(a * s + b * c + cy + y)}`; }).filter(Boolean).join(" ")).join(""); };
  const mirror = (d, axis) => parts(d).map(([t, v]) => t + v.map((q, i) => n(i % 2 ? q : 2 * axis - q)).join(" ")).join("");
  const rgb = c => { const h = c.replace("#", ""), f = h.length === 3 ? [...h].map(x => x + x).join("") : h; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); }, hex = v => "#" + v.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
  /** Um degradê de cima para baixo (ou de um ponto a outro): [[0, "#fff"], [1, "#000"]]. */
  const grade = (stops, x1, y1, x2, y2) => ({ stops: stops.map((s, i) => Array.isArray(s) ? s : [i / (stops.length - 1), s]), x1, y1, x2, y2 });

  // ---------- SVG ----------
  /** shapes: [{ d, fill, a, line, w, clip }], por ordem. fill e line são cores ou degradês. */
  function svg({ w, h, shapes }, { id = "", attrs = "" } = {}) {
    const defs = [], seen = new Map(), paint = f => { if (typeof f !== "object") return f; const key = JSON.stringify(f); if (!seen.has(key)) { const name = `${id}g${seen.size}`; seen.set(key, name); defs.push(`<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="${n(f.x1)}" y1="${n(f.y1)}" x2="${n(f.x2)}" y2="${n(f.y2)}">${f.stops.map(([at, c, o]) => `<stop offset="${n(at * 100)}%" stop-color="${c}"${o !== undefined ? ` stop-opacity="${o}"` : ""}/>`).join("")}</linearGradient>`); } return `url(#${seen.get(key)})`; }, clip = c => { const key = `c${c}`; if (!seen.has(key)) { const name = `${id}c${seen.size}`; seen.set(key, name); defs.push(`<clipPath id="${name}"><path d="${c}"/></clipPath>`); } return seen.get(key); };
    const body = shapes.map(s => `<path d="${s.d}"${s.fill ? ` fill="${paint(s.fill)}"` : ' fill="none"'}${s.line ? ` stroke="${paint(s.line)}" stroke-width="${s.w ?? 3}"` : ""}${s.a !== undefined && s.a !== 1 ? ` opacity="${n(s.a * 100) / 100}"` : ""}${s.clip ? ` clip-path="url(#${clip(s.clip)})"` : ""}/>`).join("\n");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" stroke-linecap="round" stroke-linejoin="round"${attrs}>${defs.length ? `<defs>${defs.join("")}</defs>` : ""}\n${body}\n</svg>\n`;
  }

  /** O mesmo, desenhado já num canvas do browser. k é o tamanho, e o resto é o bocado que se quer. Custa uma vez, e não cada vez que aparece. */
  function canvas({ w, h, shapes }, k = 1, [x, y, cw, ch] = [0, 0, w, h]) {
    const c = document.createElement("canvas"); c.width = Math.round(cw * k); c.height = Math.round(ch * k); const g = c.getContext("2d"); g.scale(c.width / cw, c.height / ch); g.translate(-x, -y); g.lineCap = g.lineJoin = "round";
    const paint = f => { if (typeof f !== "object") return f; const q = g.createLinearGradient(f.x1, f.y1, f.x2, f.y2); for (const [at, color, o] of f.stops) q.addColorStop(at, o === undefined ? color : `rgb(${rgb(color).join(" ")} / ${o})`); return q; };
    for (const s of shapes) { const d = new Path2D(s.d); g.save(); if (s.clip) g.clip(new Path2D(s.clip)); g.globalAlpha = s.a ?? 1; if (s.fill) { g.fillStyle = paint(s.fill); g.fill(d); } if (s.line) { g.strokeStyle = paint(s.line); g.lineWidth = s.w ?? 3; g.stroke(d); } g.restore(); } return c;
  }

  // ---------- pontos ----------
  /** Um caminho passa a linhas direitas, já no tamanho certo. */
  function flat(d, k) {
    const out = []; let now = null, x = 0, y = 0; const go = (a, b) => { x = a; y = b; now.push([a * k, b * k]); };
    for (const [t, v] of parts(d)) {
      if (t === "M") { now = []; out.push(now); go(v[0], v[1]); for (let i = 2; i < v.length; i += 2) go(v[i], v[i + 1]); }
      if (t === "L") for (let i = 0; i < v.length; i += 2) go(v[i], v[i + 1]);
      if (t === "C") for (let i = 0; i < v.length; i += 6) { const [a, b, c, e, f, g] = v.slice(i, i + 6), X = x, Y = y, steps = Math.max(4, Math.min(40, Math.ceil(Math.sqrt((Math.hypot(a - X, b - Y) + Math.hypot(c - a, e - b) + Math.hypot(f - c, g - e)) * k) * 1.1))); for (let j = 1; j <= steps; j++) { const q = j / steps, p = 1 - q; go(p * p * p * X + 3 * p * p * q * a + 3 * p * q * q * c + q * q * q * f, p * p * p * Y + 3 * p * p * q * b + 3 * p * q * q * e + q * q * q * g); } }
      if (t === "Q") for (let i = 0; i < v.length; i += 4) { const [a, b, c, e] = v.slice(i, i + 4), X = x, Y = y, steps = Math.max(3, Math.min(30, Math.ceil(Math.sqrt((Math.hypot(a - X, b - Y) + Math.hypot(c - a, e - b)) * k)))); for (let j = 1; j <= steps; j++) { const q = j / steps, p = 1 - q; go(p * p * X + 2 * p * q * a + q * q * c, p * p * Y + 2 * p * q * b + q * q * e); } }
      if (t === "Z" && now?.length) { const [a, b] = now[0]; x = a / k; y = b / k; now.closed = true; }
    }
    return out;
  }
  /** O contorno de uma linha grossa, com as pontas redondas: um quadrado por pedaço e uma bola em cada canto. */
  function thick(lines, r) {
    const out = [], ball = (x, y) => { const c = [], m = Math.max(8, Math.ceil(r * 3)); for (let i = 0; i < m; i++) c.push([x + r * Math.cos(i / m * 2 * Math.PI), y + r * Math.sin(i / m * 2 * Math.PI)]); out.push(c); };
    for (const l of lines) { const p = l.closed ? [...l, l[0]] : l; for (let i = 0; i < p.length; i++) { ball(...p[i]); if (!i) continue; const [a, b] = p[i - 1], [c, e] = p[i], len = Math.hypot(c - a, e - b); if (len < .01) continue; const X = -(e - b) / len * r, Y = (c - a) / len * r; out.push([[a - X, b - Y], [c - X, e - Y], [c + X, e + Y], [a + X, b + Y]]); } }
    return out;
  }
  const SUB = 4;
  /** Quanto de cada ponto fica dentro das linhas, de 0 a 1: { x0, y0, w, h, a }. */
  function cover(lines, W, H) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0; for (const l of lines) for (const [x, y] of l) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1) + 1); y1 = Math.min(H, Math.ceil(y1) + 1); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return null;
    const a = new Float32Array(w * h), rows = Array.from({ length: h * SUB }, () => []);
    for (const l of lines) for (let i = 0; i < l.length; i++) { const [ax, ay] = l[i], [bx, by] = l[(i + 1) % l.length]; if (ay === by) continue; const dir = ay < by ? 1 : -1, top = Math.min(ay, by), low = Math.max(ay, by), from = Math.max(0, Math.ceil((top - y0) * SUB - .5)), to = Math.min(h * SUB - 1, Math.ceil((low - y0) * SUB - .5) - 1); for (let r = from; r <= to; r++) { const y = y0 + (r + .5) / SUB; rows[r].push([ax + (bx - ax) * (y - ay) / (by - ay) - x0, dir]); } }
    for (let r = 0; r < rows.length; r++) { const line = rows[r]; if (line.length < 2) continue; line.sort((p, q) => p[0] - q[0]); const at = (r / SUB | 0) * w; let wind = 0; for (let i = 0; i < line.length - 1; i++) { wind += line[i][1]; if (!wind) continue; let p = Math.max(0, line[i][0]), q = Math.min(w, line[i + 1][0]); if (q <= p) continue; const P = p | 0, Q = Math.min(w - 1, q | 0); if (P === Q) a[at + P] += (q - p) / SUB; else { a[at + P] += (P + 1 - p) / SUB; for (let x = P + 1; x < Q; x++) a[at + x] += 1 / SUB; a[at + Q] += (q - Q) / SUB; } } }
    return { x0, y0, w, h, a };
  }
  /** O desenho em pontos: { w, h, data } com RGBA. k é o tamanho. */
  function pixels({ w, h, shapes }, k = 1) {
    const W = Math.round(w * k), H = Math.round(h * k), C = new Float32Array(W * H * 3), A = new Float32Array(W * H), masks = new Map();
    const lay = (m, paint, alpha, clip) => {
      if (!m) return; const g = typeof paint === "object" ? paint : null, flatColor = g ? null : rgb(paint), stops = g?.stops.map(([t, c, o = 1]) => [t, ...rgb(c), o]), dx = g ? (g.x2 - g.x1) * k : 0, dy = g ? (g.y2 - g.y1) * k : 0, len = dx * dx + dy * dy || 1;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        let c = m.a[y * m.w + x]; if (c < .004) continue; const X = x + m.x0, Y = y + m.y0, i = Y * W + X; if (clip) { c *= clip[i]; if (c < .004) continue; } let R, G, B; if (c > 1) c = 1;
        if (flatColor) [R, G, B] = flatColor; else { const t = Math.max(0, Math.min(1, ((X + .5 - g.x1 * k) * dx + (Y + .5 - g.y1 * k) * dy) / len)); let j = 1; while (j < stops.length - 1 && t > stops[j][0]) j++; const p = stops[j - 1], q = stops[j], f = Math.max(0, Math.min(1, (t - p[0]) / (q[0] - p[0] || 1))); R = p[1] + (q[1] - p[1]) * f; G = p[2] + (q[2] - p[2]) * f; B = p[3] + (q[3] - p[3]) * f; c *= p[4] + (q[4] - p[4]) * f; }
        c *= alpha; const old = A[i], now = c + old * (1 - c); if (now <= 0) continue; const f = old * (1 - c); C[i * 3] = (R * c + C[i * 3] * f) / now; C[i * 3 + 1] = (G * c + C[i * 3 + 1] * f) / now; C[i * 3 + 2] = (B * c + C[i * 3 + 2] * f) / now; A[i] = now;
      }
    };
    const maskOf = d => { if (!masks.has(d)) { const m = cover(flat(d, k), W, H), all = new Float32Array(W * H); if (m) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) all[(y + m.y0) * W + x + m.x0] = Math.min(1, m.a[y * m.w + x]); masks.set(d, all); } return masks.get(d); };
    for (const s of shapes) { const lines = flat(s.d, k), clip = s.clip ? maskOf(s.clip) : null; if (s.fill) lay(cover(lines, W, H), s.fill, s.a ?? 1, clip); if (s.line) lay(cover(thick(lines, (s.w ?? 3) * k / 2), W, H), s.line, s.a ?? 1, clip); }
    const data = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) { data[i * 4] = C[i * 3]; data[i * 4 + 1] = C[i * 3 + 1]; data[i * 4 + 2] = C[i * 3 + 2]; data[i * 4 + 3] = A[i] * 255; }
    return { w: W, h: H, data };
  }
  return { canvas, ellipse, box, poly, move, mirror, mix, grade, svg, pixels, rgb, hex };
})();
