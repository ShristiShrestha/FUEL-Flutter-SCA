/* Publication dashboard kit — dependency-free helpers, icons, SVG charts, tables,
   sub-tabs and a small Markdown renderer.
   Source of truth: 0__dashboard-kit/kit.js. Copied into each
   {project}/dashboard/site/assets/ by 0__dashboard-kit/sync-kit.sh. */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";

  /* ---------------- DOM helpers ---------------- */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    setAttrs(el, attrs);
    append(el, children);
    return el;
  }
  function s(tag, attrs, ...children) {
    const el = document.createElementNS(SVGNS, tag);
    setAttrs(el, attrs);
    append(el, children);
    return el;
  }
  function setAttrs(el, attrs) {
    if (!attrs) return;
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") el.setAttribute("class", v);
      else if (k === "text") el.textContent = v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
  }
  function append(el, children) {
    for (const c of children.flat(Infinity)) {
      if (c === undefined || c === null || c === false) continue;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  /* ---------------- icons (24×24 stroke icons drawn for this kit) ---------------- */
  const ICONS = {
    apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    docs: '<path d="M8 7V5a2 2 0 0 1 2-2h6l4 4v10a2 2 0 0 1-2 2h-2"/><path d="M12 7H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8z"/><path d="M7 14h6M7 17h4"/>',
    summary: '<path d="M4 6h16M4 10h16M4 14h11M4 18h7"/><path d="M18 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
    sample: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.3c2 .8 3.5 3 3.5 5.7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.2 9.6"/>',
    cross: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 10.5V9a1.5 1.5 0 0 1 3 0v2M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-4.6-2.5L4.3 14.6a1.5 1.5 0 0 1 2.4-1.8L9 15"/>',
    alert: '<path d="M10.3 4.2L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 10v4M12 17.2v.1"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',
    a11y: '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5M12 14.5L9 21M12 14.5l3 6.5"/>',
    usability: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M13 8l4 2-1.7.6-.6 1.7z"/>',
    wrench: '<path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-2 2-1.5-1.5-6.8 6.8a2.1 2.1 0 0 1-3-3l6.8-6.8L13 9l2-2z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    bars: '<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/>',
    line: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
    agree: '<path d="M2 13l4 4 8-8M11 16l1 1 9-9"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.3"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    prompt: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    chart: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 16v-4M12 16V8M17 16v-6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11z"/><path d="M5 13v7h14v-7"/>',
    reddit: '<circle cx="12" cy="14" r="7"/><path d="M12 7l1.5-4 4 1"/><circle cx="18.5" cy="4.5" r="1.5"/><path d="M9 13v.1M15 13v.1M9.5 16.5c1.5 1 3.5 1 5 0"/>',
    policy: '<path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    split: '<path d="M6 3v6a6 6 0 0 0 6 6h0a6 6 0 0 0 6-6V3M12 15v6"/>',
  };
  function icon(name, opts = {}) {
    const svg = s("svg", { class: "icon " + (opts.class || ""), viewBox: "0 0 24 24", "aria-hidden": opts.label ? null : "true", role: opts.label ? "img" : null, "aria-label": opts.label || null, focusable: "false" });
    svg.innerHTML = (ICONS[name] || ICONS.info) + (opts.label ? `<title>${opts.label.replace(/[<&]/g, "")}</title>` : "");
    return svg;
  }
  /** Icon-only yes/no marker with an accessible name (no visible "Yes"/"No" text). */
  function yesNo(v, labels = ["Yes", "No"]) {
    if (v === true || v === 1) return h("span", { class: "yn yes" }, icon("check", { label: labels[0] }));
    if (v === false || v === 0) return h("span", { class: "yn no" }, icon("cross", { label: labels[1] }));
    return h("span", { class: "muted", "aria-label": "Not recorded", text: "–" });
  }

  /* ---------------- formatting ---------------- */
  const nf = new Intl.NumberFormat("en-US");
  function fmt(v, digits) {
    if (v === null || v === undefined || v === "" || Number.isNaN(v)) return "–";
    if (typeof v !== "number") return String(v);
    if (digits !== undefined) return v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return Number.isInteger(v) ? nf.format(v) : v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  function pct(v, digits = 0) { return v === null || v === undefined ? "–" : (v * 100).toFixed(digits) + "%"; }
  function compact(v) {
    const a = Math.abs(v);
    if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
    if (a >= 1e4) return (v / 1e3).toFixed(0) + "K";
    return fmt(v);
  }

  let measureCtx;
  function textWidth(str, size = 12, weight = 400) {
    if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
    measureCtx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    return measureCtx.measureText(String(str)).width;
  }
  /** Greedy word wrap to maxW pixels; never truncates. Long words are split. */
  function wrapText(str, maxW, size = 12) {
    const words = String(str).split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (let w of words) {
      while (textWidth(w, size) > maxW && w.length > 1) {
        let k = w.length - 1;
        while (k > 1 && textWidth(w.slice(0, k), size) > maxW) k--;
        if (cur) { lines.push(cur); cur = ""; }
        lines.push(w.slice(0, k));
        w = w.slice(k);
      }
      const next = cur ? cur + " " + w : w;
      if (textWidth(next, size) <= maxW) cur = next;
      else { if (cur) lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [""];
  }
  function multiText(x, y, lines, attrs, lh = 15) {
    const t = s("text", Object.assign({ x, y }, attrs));
    lines.forEach((ln, i) => t.appendChild(s("tspan", { x, dy: i === 0 ? 0 : lh, text: ln })));
    return t;
  }

  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
    return 10 * p;
  }
  function ticks(min, max, n = 5) {
    const span = max - min;
    const raw = span / n;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((st) => span / st <= n) || raw;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }
  const seriesColor = (i) => `var(--s${(i % 8) + 1})`;

  /* ---------------- tooltip ---------------- */
  let tipEl;
  function tip() {
    if (!tipEl) { tipEl = h("div", { class: "tooltip", role: "status", "aria-live": "polite" }); document.body.appendChild(tipEl); }
    return tipEl;
  }
  function showTip(evt, title, rows) {
    const t = tip();
    clear(t);
    t.appendChild(h("div", { class: "tt-title", text: title }));
    for (const r of rows) {
      t.appendChild(h("div", { class: "tt-row" },
        r.color ? h("span", { class: "swatch", style: { background: r.color } }) : null,
        h("span", { text: r.label }), h("b", { text: r.value })));
    }
    t.classList.add("show");
    let x, y;
    if (evt && evt.type && evt.type.startsWith("mouse")) { x = evt.clientX; y = evt.clientY; }
    else { const r = evt.target.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; }
    const w = t.offsetWidth, ht = t.offsetHeight;
    let left = x + 14, top = y - ht - 10;
    if (left + w > window.innerWidth - 8) left = x - w - 14;
    if (top < 8) top = y + 16;
    t.style.left = Math.max(8, left) + "px";
    t.style.top = top + "px";
  }
  function hideTip() { if (tipEl) tipEl.classList.remove("show"); }
  function bindTip(el, title, rows) {
    const on = (e) => showTip(e, title, typeof rows === "function" ? rows() : rows);
    el.addEventListener("mousemove", on);
    el.addEventListener("focus", on);
    el.addEventListener("mouseleave", hideTip);
    el.addEventListener("blur", hideTip);
  }

  /* ---------------- chart frame ---------------- */
  function frame(container, opts, legendItems, tableSpec, draw) {
    const fig = h("figure", { class: "chart-figure" });
    const toggle = h("button", { class: "btn chart-toggle", type: "button", "aria-pressed": "false" }, icon("table"), h("span", { text: "Table" }));
    fig.appendChild(h("div", { class: "chart-head" },
      h("div", null,
        opts.title ? h("figcaption", { class: "chart-title", text: opts.title }) : null,
        opts.subtitle ? h("p", { class: "chart-sub", text: opts.subtitle }) : null),
      tableSpec ? toggle : null));
    if (legendItems && legendItems.length > 1 && opts.legend !== false) {
      fig.appendChild(h("ul", { class: "legend", "aria-label": "Legend" },
        legendItems.map((it) => h("li", null,
          it.line ? h("span", { class: "line-key", style: { background: it.color } }) : h("span", { class: "swatch", style: { background: it.color } }),
          it.name))));
    }
    const host = h("div", { class: "chart-host" });
    const tableHost = h("div", { class: "chart-table", hidden: true });
    fig.append(host, tableHost);
    if (opts.note) fig.appendChild(h("p", { class: "chart-note", text: opts.note }));
    toggle.addEventListener("click", () => {
      const on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(on));
      clear(toggle).append(icon(on ? "chart" : "table"), h("span", { text: on ? "Chart" : "Table" }));
      host.hidden = on; tableHost.hidden = !on;
      if (on && !tableHost.firstChild) table(tableHost, Object.assign({ pageSize: 50, search: false }, tableSpec));
    });
    container.appendChild(fig);
    let lastW = 0;
    const render = () => {
      const w = host.clientWidth;
      if (!w || Math.abs(w - lastW) < 2) return; // hidden (inactive sub-tab) or unchanged
      lastW = w;
      clear(host);
      host.appendChild(draw(Math.max(260, w)));
    };
    requestAnimationFrame(render);
    if (window.ResizeObserver) {
      let raf;
      new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }).observe(host);
    }
    return fig;
  }

  function roundedBarPath(x, y, w, hgt, r) {
    if (w <= 0) return "";
    r = Math.min(r, w, hgt / 2);
    return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + hgt - r}Q${x + w},${y + hgt} ${x + w - r},${y + hgt}H${x}Z`;
  }
  function roundedColPath(x, y, w, hgt, r) {
    if (hgt <= 0) return "";
    r = Math.min(r, hgt, w / 2);
    return `M${x},${y + hgt}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + hgt}Z`;
  }
  /** Category labels go left of the bars when they fit, otherwise on their own line(s) above the bar. */
  function labelLayout(cats, W, o, fs = 12) {
    const widest = Math.max(0, ...cats.map((c) => textWidth(c, fs))) + 12;
    const leftMax = Math.min(W * 0.4, o.labelWidth || 300);
    if (o.labelMode !== "above" && widest <= leftMax) return { mode: "left", left: widest, lines: cats.map((c) => [c]) };
    return { mode: "above", left: 0 };
  }

  /* ---------------- horizontal bar chart (single or grouped) ---------------- */
  function barChart(container, o) {
    const series = o.series;
    const cats = o.categories;
    const f = o.format || ((v) => fmt(v));
    const colors = series.map((sr, i) => sr.color || seriesColor(i));
    const max = o.max !== undefined ? o.max : niceMax(Math.max(0, ...series.flatMap((sr) => sr.values.filter((v) => v != null))));
    const tableSpec = {
      columns: [{ key: "c", label: o.categoryLabel || "Category" }].concat(series.map((sr, i) => ({ key: "v" + i, label: sr.name, num: true, format: f }))),
      rows: cats.map((c, ci) => Object.assign({ c }, ...series.map((sr, i) => ({ ["v" + i]: sr.values[ci] })))),
    };
    return frame(container, o, series.map((sr, i) => ({ name: sr.name, color: colors[i] })), tableSpec, (W) => {
      const fs = 12;
      const L = labelLayout(cats, W, o, fs);
      const valW = Math.max(...series.flatMap((sr) => sr.values.map((v) => textWidth(f(v), fs)))) + 10;
      const barH = Math.min(o.barHeight || 18, series.length > 1 ? 14 : 18);
      const gap = 2, pad = o.bandPad || 10;
      const left = L.left, right = valW + 4, top = 22;
      const plotW = Math.max(60, W - left - right);
      const lines = L.mode === "above" ? cats.map((c) => wrapText(c, W - 4, fs)) : L.lines;
      const labelH = (ci) => (L.mode === "above" ? lines[ci].length * 15 + 3 : 0);
      const barsH = series.length * barH + (series.length - 1) * gap;
      const bandH = cats.map((_, ci) => labelH(ci) + barsH + pad);
      const y0s = bandH.reduce((acc, b, i) => { acc.push(i ? acc[i - 1] + bandH[i - 1] : top); return acc; }, []);
      const Hh = top + bandH.reduce((a, b) => a + b, 0) + 2;
      const x = (v) => (Math.max(0, v) / max) * plotW;
      const svg = s("svg", { class: "chart-svg", width: W, height: Hh, viewBox: `0 0 ${W} ${Hh}`, role: "img", "aria-label": o.ariaLabel || o.title || "Bar chart" });
      const g = s("g", { class: "grid" });
      for (const t of ticks(0, max, Math.max(2, Math.floor(plotW / 90)))) {
        const xx = left + x(t);
        g.appendChild(s("line", { x1: xx, x2: xx, y1: top - 4, y2: Hh - 2 }));
        svg.appendChild(s("text", { x: xx, y: 12, "text-anchor": t === 0 && left === 0 ? "start" : "middle", text: (o.tickFormat || compact)(t) }));
      }
      svg.insertBefore(g, svg.firstChild);
      cats.forEach((c, ci) => {
        const by = y0s[ci] + pad / 2 + labelH(ci);
        if (L.mode === "left") svg.appendChild(s("text", { class: "cat", x: left - 8, y: by + barsH / 2 + 4, "text-anchor": "end", text: c }));
        else svg.appendChild(multiText(0, y0s[ci] + pad / 2 + 11, lines[ci], { class: "cat" }));
        series.forEach((sr, si) => {
          const v = sr.values[ci];
          const y = by + si * (barH + gap);
          const w = v == null ? 0 : x(v);
          svg.appendChild(s("path", { class: "mark", d: roundedBarPath(left, y, Math.max(w, v > 0 ? 2 : 0), barH, 4), fill: colors[si] }));
          const hit = s("rect", { class: "hit mark", x: left, y: y - 1, width: plotW, height: barH + 2, tabindex: o.focusable === false ? null : 0,
            "aria-label": `${c}${series.length > 1 ? ", " + sr.name : ""}: ${f(v)}` });
          bindTip(hit, c, series.map((s2, i2) => ({ label: s2.name, value: f(s2.values[ci]), color: colors[i2] })));
          svg.appendChild(hit);
          if (o.valueLabels !== false && v != null) svg.appendChild(s("text", { class: "val", x: left + w + 6, y: y + barH / 2 + 4, text: f(v) }));
        });
      });
      (o.refLines || []).forEach((r) => {
        const xx = left + x(r.value);
        svg.appendChild(s("line", { class: "ref", x1: xx, x2: xx, y1: top - 4, y2: Hh - 2 }));
        svg.appendChild(s("text", { x: xx + 4, y: Hh - 6, text: `${r.label} ${f(r.value)}` }));
      });
      if (L.mode === "left") svg.appendChild(s("line", { x1: left, x2: left, y1: top - 4, y2: Hh - 2, stroke: "var(--axis)" }));
      return svg;
    });
  }

  /* ---------------- vertical column chart (single series) ---------------- */
  function columnChart(container, o) {
    const cats = o.categories, vals = o.values;
    const f = o.format || ((v) => fmt(v));
    const color = o.color || seriesColor(0);
    const max = o.max !== undefined ? o.max : niceMax(Math.max(0, ...vals));
    const tableSpec = { columns: [{ key: "c", label: o.categoryLabel || "Category" }, { key: "v", label: o.valueLabel || "Value", num: true, format: f }], rows: cats.map((c, i) => ({ c, v: vals[i] })) };
    return frame(container, o, null, tableSpec, (W) => {
      const left = 36, right = 8, top = 18;
      const plotW = W - left - right;
      const band = plotW / cats.length;
      const lines = cats.map((c) => wrapText(c, band - 6, 12));
      const maxLines = Math.max(...lines.map((l) => l.length));
      const bottom = 12 + maxLines * 15 + (o.xTitle ? 18 : 0);
      const Hh = (o.height || 200) + (maxLines - 1) * 15;
      const plotH = Hh - top - bottom;
      const bw = Math.min(24, band * 0.7);
      const y = (v) => top + plotH - (v / max) * plotH;
      const svg = s("svg", { class: "chart-svg", width: W, height: Hh, role: "img", "aria-label": o.title || "Column chart" });
      const g = s("g", { class: "grid" });
      for (const t of ticks(0, max, 4)) {
        g.appendChild(s("line", { x1: left, x2: W - right, y1: y(t), y2: y(t) }));
        svg.appendChild(s("text", { x: left - 6, y: y(t) + 4, "text-anchor": "end", text: compact(t) }));
      }
      svg.insertBefore(g, svg.firstChild);
      cats.forEach((c, i) => {
        const cx = left + band * i + band / 2;
        const v = vals[i] || 0;
        svg.appendChild(s("path", { class: "mark", d: roundedColPath(cx - bw / 2, y(v), bw, top + plotH - y(v), 4), fill: color }));
        if (o.valueLabels !== false && v > 0) svg.appendChild(s("text", { class: "val", x: cx, y: y(v) - 5, "text-anchor": "middle", text: f(v) }));
        svg.appendChild(multiText(cx, top + plotH + 16, lines[i], { "text-anchor": "middle" }));
        const hit = s("rect", { class: "hit mark", x: cx - band / 2, y: top, width: band, height: plotH, tabindex: 0, "aria-label": `${c}: ${f(v)}` });
        bindTip(hit, (o.xTitle ? o.xTitle + ": " : "") + c, [{ label: o.valueLabel || "Value", value: f(v), color }]);
        svg.appendChild(hit);
      });
      svg.appendChild(s("line", { x1: left, x2: W - right, y1: top + plotH, y2: top + plotH, stroke: "var(--axis)" }));
      if (o.xTitle) svg.appendChild(s("text", { x: left + plotW / 2, y: Hh - 4, "text-anchor": "middle", text: o.xTitle }));
      return svg;
    });
  }

  /* ---------------- horizontal stacked bar (optionally normalised to 100%) ---------------- */
  function stackedBar(container, o) {
    const cats = o.categories, series = o.series;
    const colors = series.map((sr, i) => sr.color || seriesColor(i));
    const norm = o.normalize !== false;
    const totals = cats.map((_, ci) => series.reduce((a, sr) => a + (sr.values[ci] || 0), 0));
    const f = o.format || ((v) => fmt(v));
    const tableSpec = {
      columns: [{ key: "c", label: o.categoryLabel || "Category" }].concat(series.map((sr, i) => ({ key: "v" + i, label: sr.name, num: true }))).concat([{ key: "t", label: "Total", num: true }]),
      rows: cats.map((c, ci) => Object.assign({ c, t: totals[ci] }, ...series.map((sr, i) => ({ ["v" + i]: sr.values[ci] })))),
    };
    const max = norm ? 1 : niceMax(Math.max(...totals));
    return frame(container, o, series.map((sr, i) => ({ name: sr.name, color: colors[i] })), tableSpec, (W) => {
      const fs = 12;
      const L = labelLayout(cats, W, o, fs);
      const barH = o.barHeight || 20, pad = 10, top = 22, right = norm ? 8 : 44;
      const labelW = L.left;
      const plotW = Math.max(60, W - labelW - right);
      const lines = L.mode === "above" ? cats.map((c) => wrapText(c, W - 4, fs)) : null;
      const labelH = (ci) => (L.mode === "above" ? lines[ci].length * 15 + 3 : 0);
      const bandH = cats.map((_, ci) => labelH(ci) + barH + pad);
      const y0s = bandH.reduce((acc, b, i) => { acc.push(i ? acc[i - 1] + bandH[i - 1] : top); return acc; }, []);
      const Hh = top + bandH.reduce((a, b) => a + b, 0) + 2;
      const svg = s("svg", { class: "chart-svg", width: W, height: Hh, role: "img", "aria-label": o.title || "Stacked bar chart" });
      const g = s("g", { class: "grid" });
      for (const t of ticks(0, max, Math.max(2, Math.floor(plotW / 90)))) {
        const xx = labelW + (t / max) * plotW;
        g.appendChild(s("line", { x1: xx, x2: xx, y1: top - 4, y2: Hh - 2 }));
        svg.appendChild(s("text", { x: xx, y: 12, "text-anchor": t === 0 && labelW === 0 ? "start" : t === max && labelW === 0 && norm ? "end" : "middle", text: norm ? Math.round(t * 100) + "%" : compact(t) }));
      }
      svg.appendChild(g);
      cats.forEach((c, ci) => {
        const y = y0s[ci] + pad / 2 + labelH(ci);
        if (L.mode === "left") svg.appendChild(s("text", { class: "cat", x: labelW - 8, y: y + barH / 2 + 4, "text-anchor": "end", text: c }));
        else svg.appendChild(multiText(0, y0s[ci] + pad / 2 + 11, lines[ci], { class: "cat" }));
        let acc = 0;
        const tot = totals[ci] || 1;
        const rows = series.map((sr, i) => ({ label: sr.name, value: `${f(sr.values[ci] || 0)}${norm ? " (" + pct((sr.values[ci] || 0) / tot) + ")" : ""}`, color: colors[i] }));
        const visible = series.map((sr, si) => si).filter((si) => (series[si].values[ci] || 0) > 0);
        visible.forEach((si, k) => {
          const v = series[si].values[ci] || 0;
          const share = norm ? v / tot : v / max;
          const x0 = labelW + acc * plotW;
          const wFull = share * plotW;
          const w = Math.max(1, wFull - (k < visible.length - 1 ? 2 : 0));
          const r = 4, first = k === 0, last = k === visible.length - 1;
          const rl = first ? Math.min(r, w / 2) : 0, rr = last ? Math.min(r, w / 2) : 0;
          const d = `M${x0 + rl},${y}H${x0 + w - rr}${rr ? `Q${x0 + w},${y} ${x0 + w},${y + rr}` : ""}V${y + barH - rr}${rr ? `Q${x0 + w},${y + barH} ${x0 + w - rr},${y + barH}` : ""}H${x0 + rl}${rl ? `Q${x0},${y + barH} ${x0},${y + barH - rl}` : ""}V${y + rl}${rl ? `Q${x0},${y} ${x0 + rl},${y}` : ""}Z`;
          const mark = s("path", { class: "mark", d, fill: colors[si], tabindex: 0, "aria-label": `${c}, ${series[si].name}: ${rows[si].value}` });
          bindTip(mark, c, rows);
          svg.appendChild(mark);
          const lbl = norm ? pct(share) : f(v);
          const ink = series[si].ink || "#fff";
          if (o.inlineLabels !== false && textWidth(lbl, 11) + 10 < w) svg.appendChild(s("text", { x: x0 + 5, y: y + barH / 2 + 4, style: `fill:${ink};font-size:11px;font-weight:600;pointer-events:none`, text: lbl }));
          acc += share;
        });
        if (!norm) svg.appendChild(s("text", { class: "val", x: labelW + acc * plotW + 6, y: y + barH / 2 + 4, text: f(totals[ci]) }));
      });
      return svg;
    });
  }

  /* ---------------- line chart (ordinal x) ---------------- */
  function lineChart(container, o) {
    const xs = o.x, series = o.series;
    const colors = series.map((sr, i) => sr.color || seriesColor(i));
    const f = o.format || ((v) => fmt(v));
    const all = series.flatMap((sr) => sr.values).concat((o.refLines || []).map((r) => r.value)).filter((v) => v != null);
    const yMin = o.yMin !== undefined ? o.yMin : 0;
    const yMax = o.yMax !== undefined ? o.yMax : niceMax(Math.max(...all));
    const tableSpec = {
      columns: [{ key: "x", label: o.xTitle || "x" }].concat(series.map((sr, i) => ({ key: "v" + i, label: sr.name, num: true, format: f }))),
      rows: xs.map((x, xi) => Object.assign({ x }, ...series.map((sr, i) => ({ ["v" + i]: sr.values[xi] })))),
    };
    return frame(container, o, series.map((sr, i) => ({ name: sr.name, color: colors[i], line: true })), tableSpec, (W) => {
      const left = 44, top = 14, bottom = o.xTitle ? 46 : 30;
      const refLabelW = Math.max(0, ...(o.refLines || []).map((r) => textWidth(`${r.label} ${f(r.value)}`, 11) + 10));
      const right = Math.max(16, refLabelW);
      const Hh = o.height || 240;
      const plotW = W - left - right, plotH = Hh - top - bottom;
      const step = xs.length > 1 ? plotW / (xs.length - 1) : 0;
      const xp = (i) => left + (xs.length > 1 ? i * step : plotW / 2);
      const yp = (v) => top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;
      const svg = s("svg", { class: "chart-svg", width: W, height: Hh, role: "img", "aria-label": o.title || "Line chart" });
      const g = s("g", { class: "grid" });
      for (const t of ticks(yMin, yMax, 4)) {
        g.appendChild(s("line", { x1: left, x2: left + plotW, y1: yp(t), y2: yp(t) }));
        svg.appendChild(s("text", { x: left - 8, y: yp(t) + 4, "text-anchor": "end", text: (o.tickFormat || f)(t) }));
      }
      svg.appendChild(g);
      xs.forEach((x, i) => svg.appendChild(s("text", { x: xp(i), y: top + plotH + 18, "text-anchor": "middle", text: x })));
      if (o.xTitle) svg.appendChild(s("text", { x: left + plotW / 2, y: Hh - 6, "text-anchor": "middle", text: o.xTitle }));
      (o.refLines || []).forEach((r) => {
        svg.appendChild(s("line", { class: "ref", x1: left, x2: left + plotW, y1: yp(r.value), y2: yp(r.value) }));
        svg.appendChild(s("text", { x: left + plotW + 6, y: yp(r.value) + 4, style: "font-size:11px", text: `${r.label} ${f(r.value)}` }));
      });
      series.forEach((sr, si) => {
        let d = "";
        sr.values.forEach((v, i) => { if (v == null) return; d += (d ? "L" : "M") + xp(i) + "," + yp(v); });
        svg.appendChild(s("path", { d, fill: "none", stroke: colors[si], "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
      });
      series.forEach((sr, si) => sr.values.forEach((v, i) => {
        if (v == null) return;
        svg.appendChild(s("circle", { cx: xp(i), cy: yp(v), r: 4.5, fill: colors[si], stroke: "var(--surface)", "stroke-width": 2 }));
      }));
      const cross = s("line", { x1: 0, x2: 0, y1: top, y2: top + plotH, stroke: "var(--axis)", "stroke-width": 1, visibility: "hidden" });
      svg.appendChild(cross);
      xs.forEach((x, i) => {
        const w = xs.length > 1 ? step : plotW;
        const hit = s("rect", { class: "hit mark", x: xp(i) - w / 2, y: top, width: w, height: plotH, tabindex: 0,
          "aria-label": `${x}: ` + series.map((sr) => `${sr.name} ${f(sr.values[i])}`).join(", ") });
        bindTip(hit, (o.xTitle ? o.xTitle + " " : "") + x, () => series.map((sr, si) => ({ label: sr.name, value: f(sr.values[i]), color: colors[si] })));
        hit.addEventListener("mouseenter", () => { cross.setAttribute("x1", xp(i)); cross.setAttribute("x2", xp(i)); cross.setAttribute("visibility", "visible"); });
        hit.addEventListener("mouseleave", () => cross.setAttribute("visibility", "hidden"));
        svg.appendChild(hit);
      });
      return svg;
    });
  }

  /* ---------------- heatmap (an HTML table, so it is accessible as-is) ---------------- */
  function heatmap(container, o) {
    const max = o.max !== undefined ? o.max : Math.max(1, ...o.values.flat().filter((v) => typeof v === "number"));
    const f = o.format || ((v) => fmt(v));
    const fig = h("figure", { class: "chart-figure" });
    fig.appendChild(h("div", { class: "chart-head" }, h("div", null,
      o.title ? h("figcaption", { class: "chart-title", text: o.title }) : null,
      o.subtitle ? h("p", { class: "chart-sub", text: o.subtitle }) : null)));
    const steps = Math.min(5, max);
    fig.appendChild(h("div", { class: "heat-legend", "aria-hidden": "true" }, h("span", { text: o.legendLabel ?? "Fewer" }),
      Array.from({ length: steps + 1 }, (_, i) => { const v = Math.round((i / steps) * max); return h("span", { class: "heat-key", style: { background: heatColor(v / max), color: v / max > 0.55 ? "var(--seq-ink)" : "var(--text)" }, text: f(v) }); }),
      h("span", { text: o.legendLabelHigh ?? "More" })));
    const tbl = h("table", { class: "heat" });
    if (o.title) tbl.appendChild(h("caption", { class: "visually-hidden", text: o.title }));
    tbl.appendChild(h("thead", null, h("tr", null, h("th", { scope: "col", text: o.rowLabel || "" }), o.cols.map((c) => h("th", { scope: "col", text: c })),
      o.rowTotals ? h("th", { scope: "col", class: "tot", text: o.rowTotals.label }) : null)));
    tbl.appendChild(h("tbody", null, o.rows.map((r, ri) => h("tr", null, h("th", { scope: "row", text: r }),
      o.cols.map((c, ci) => {
        const v = o.values[ri][ci];
        const t = (v || 0) / max;
        return h("td", { style: { background: heatColor(t), color: t > 0.55 ? "var(--seq-ink)" : "var(--text)" }, title: `${r} · ${c}: ${f(v)}${o.unit ? " " + o.unit : ""}` }, f(v));
      }),
      o.rowTotals ? h("td", { class: "tot", text: o.rowTotals.format ? o.rowTotals.format(o.rowTotals.values[ri]) : f(o.rowTotals.values[ri]) }) : null))));
    fig.appendChild(h("div", { class: "table-wrap" }, tbl));
    if (o.note) fig.appendChild(h("p", { class: "chart-note", text: o.note }));
    container.appendChild(fig);
    return fig;
  }
  function heatColor(t) {
    if (!t) return "var(--surface-2)";
    return `color-mix(in oklab, var(--seq) ${Math.round(12 + t * 88)}%, var(--surface))`;
  }

  /* ---------------- data table ---------------- */
  function table(container, o) {
    const cols = o.columns;
    let rows = o.rows.slice();
    let sortKey = o.sortKey || null, sortDir = o.sortDir || 1, page = 0, query = "";
    const pageSize = o.pageSize || 25;
    const root = h("div", { class: "table-block" });
    const search = o.search !== false ? h("input", { type: "search", placeholder: o.searchPlaceholder || "Search…", "aria-label": "Search table" }) : null;
    const filters = (o.filters || []).map((fl) => {
      const sel = h("select", { "aria-label": fl.label }, h("option", { value: "" }, "All"),
        fl.options.map((op) => h("option", { value: op }, op)));
      sel.addEventListener("change", () => { fl.value = sel.value; page = 0; render(); });
      return h("label", { class: "field" }, fl.label, sel);
    });
    if (search || filters.length) {
      root.appendChild(h("div", { class: "controls" }, filters, search ? h("label", { class: "field grow" }, "Search", search) : null));
      if (search) search.addEventListener("input", () => { query = search.value.toLowerCase(); page = 0; render(); });
    }
    const wrap = h("div", { class: "table-wrap", tabindex: 0, role: "region", "aria-label": o.caption || "Data table" });
    const tbl = h("table", { class: "data" });
    if (o.caption) tbl.appendChild(h("caption", { class: "visually-hidden", text: o.caption }));
    const thead = h("thead"), tbody = h("tbody");
    tbl.append(thead, tbody);
    wrap.appendChild(tbl);
    const status = h("div", { class: "table-bar" });
    root.append(wrap, status);
    container.appendChild(root);

    function headRow() {
      clear(thead);
      thead.appendChild(h("tr", null, cols.map((c) => {
        const sorted = sortKey === c.key;
        const th = h("th", { class: [c.num ? "num" : "", c.center ? "center" : ""].join(" ").trim() || null, scope: "col", "aria-sort": sorted ? (sortDir > 0 ? "ascending" : "descending") : null });
        if (c.sortable === false) th.textContent = c.label;
        else th.appendChild(h("button", { type: "button", onclick: () => { if (sortKey === c.key) sortDir = -sortDir; else { sortKey = c.key; sortDir = c.num ? -1 : 1; } render(); } },
          c.label, h("span", { "aria-hidden": "true", text: sorted ? (sortDir > 0 ? "▲" : "▼") : "" })));
        return th;
      })));
    }
    function render() {
      headRow();
      let view = rows.filter((r) => (o.filters || []).every((fl) => !fl.value || String(r[fl.key]) === fl.value));
      if (query) view = view.filter((r) => cols.some((c) => String(c.text ? c.text(r) : r[c.key] ?? "").toLowerCase().includes(query)));
      if (sortKey) {
        const c = cols.find((x) => x.key === sortKey);
        const val = (r) => (c && c.sortValue ? c.sortValue(r) : r[sortKey]);
        view.sort((a, b) => {
          const va = val(a), vb = val(b);
          if (va == null && vb == null) return 0; if (va == null) return 1; if (vb == null) return -1;
          return (typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), undefined, { numeric: true })) * sortDir;
        });
      }
      const pages = Math.max(1, Math.ceil(view.length / pageSize));
      page = Math.min(page, pages - 1);
      clear(tbody);
      const slice = view.slice(page * pageSize, (page + 1) * pageSize);
      if (!slice.length) tbody.appendChild(h("tr", null, h("td", { colspan: cols.length, class: "empty", text: "No matching rows." })));
      for (const r of slice) {
        const tr = h("tr", { class: o.onRowClick ? "clickable" : null });
        if (o.isSelected && o.isSelected(r)) tr.setAttribute("aria-selected", "true");
        for (const c of cols) {
          const td = h("td", { class: [c.num ? "num" : "", c.wrap ? "wrap" : "", c.center ? "center" : ""].join(" ").trim() || null });
          const v = r[c.key];
          if (c.render) append(td, [c.render(r)]);
          else td.textContent = c.format ? c.format(v, r) : v == null ? "" : typeof v === "number" ? fmt(v) : String(v);
          tr.appendChild(td);
        }
        if (o.onRowClick) {
          tr.tabIndex = 0;
          tr.addEventListener("click", () => o.onRowClick(r));
          tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); o.onRowClick(r); } });
        }
        tbody.appendChild(tr);
      }
      clear(status);
      status.appendChild(h("span", { text: `${fmt(view.length)} row${view.length === 1 ? "" : "s"}${view.length !== rows.length ? ` (of ${fmt(rows.length)})` : ""}` }));
      if (pages > 1) {
        status.appendChild(h("div", { class: "pager" },
          h("button", { class: "btn", type: "button", disabled: page === 0, onclick: () => { page--; render(); } }, "Previous"),
          h("span", { text: `Page ${page + 1} of ${pages}` }),
          h("button", { class: "btn", type: "button", disabled: page >= pages - 1, onclick: () => { page++; render(); } }, "Next")));
      }
    }
    render();
    return { setRows(r) { rows = r.slice(); page = 0; render(); }, refresh: render };
  }

  /* ---------------- sub-tabs ---------------- */
  const subState = new Map();
  /** tabs: [{id, label, icon, render(el)}]; panels render lazily on first open. key remembers the open tab. */
  function subtabs(container, tabs, opts = {}) {
    const key = opts.key || tabs.map((t) => t.id).join("|");
    const wrap = h("div", { class: "subtabs" });
    const list = h("div", { class: "subtab-list", role: "tablist", "aria-label": opts.label || "Views" });
    const panels = h("div", { class: "subtab-panels" });
    wrap.append(list, panels);
    container.appendChild(wrap);
    const btns = [], pans = [], done = new Set();
    const uid = "st" + Math.random().toString(36).slice(2, 8);
    tabs.forEach((t, i) => {
      const b = h("button", { type: "button", role: "tab", id: `${uid}-t${i}`, "aria-controls": `${uid}-p${i}`, "aria-selected": "false", tabindex: "-1" },
        t.icon ? icon(t.icon) : null, h("span", { text: t.label }), t.count != null ? h("span", { class: "count", text: fmt(t.count) }) : null);
      b.addEventListener("click", () => select(i, true));
      b.addEventListener("keydown", (e) => {
        const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) { e.preventDefault(); const j = (i + n + tabs.length) % tabs.length; select(j, true); btns[j].focus(); }
      });
      const p = h("div", { role: "tabpanel", id: `${uid}-p${i}`, "aria-labelledby": `${uid}-t${i}`, hidden: true, class: "subtab-panel stack" });
      btns.push(b); pans.push(p);
      list.appendChild(b); panels.appendChild(p);
    });
    function select(i, user) {
      btns.forEach((b, j) => { b.setAttribute("aria-selected", String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      pans.forEach((p, j) => { p.hidden = i !== j; });
      if (!done.has(i)) { done.add(i); tabs[i].render(pans[i]); }
      subState.set(key, tabs[i].id);
      if (user && opts.onChange) opts.onChange(tabs[i].id);
    }
    const want = opts.initial || subState.get(key);
    select(Math.max(0, tabs.findIndex((t) => t.id === want)), false);
    return { select: (id) => select(Math.max(0, tabs.findIndex((t) => t.id === id)), false) };
  }

  /* ---------------- Markdown (safe: built with DOM nodes, no innerHTML) ---------------- */
  function inline(text, opts) {
    const out = [];
    const re = /(`[^`]+`)|(!\[([^\]]*)\]\(([^)\s]+)\))|(\[([^\]]+)\]\(([^)\s]+)\))|(\*\*([^*]+)\*\*)|(\*([^*\s][^*]*)\*)|(https?:\/\/[^\s)]+)/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      if (m[1]) out.push(h("code", { text: m[1].slice(1, -1) }));
      else if (m[2]) {
        const src = opts.img ? opts.img(m[4]) : m[4];
        if (src) out.push(h("img", { src, alt: m[3], loading: "lazy" }));
      } else if (m[5]) {
        const href = opts.link ? opts.link(m[7]) : m[7];
        out.push(href ? h("a", { href, target: /^https?:/.test(href) ? "_blank" : null, rel: /^https?:/.test(href) ? "noopener noreferrer" : null }, inline(m[6], opts)) : h("span", { class: "md-ref" }, inline(m[6], opts)));
      } else if (m[8]) out.push(h("strong", null, inline(m[9], opts)));
      else if (m[10]) out.push(h("em", null, inline(m[11], opts)));
      else if (m[12]) out.push(h("a", { href: m[12], target: "_blank", rel: "noopener noreferrer", text: m[12] }));
      last = re.lastIndex;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function markdown(src, opts = {}) {
    const root = h("div", { class: "md" });
    const lines = String(src).replace(/\r\n?/g, "\n").split("\n");
    let para = [], stack = [];
    const target = () => (stack.length ? stack[stack.length - 1].list.lastChild || root : root);
    const flush = () => { if (para.length) { target().appendChild(h("p", null, inline(para.join(" "), opts))); para = []; } };
    const closeLists = () => { stack = []; };
    // indented block content belongs to the innermost list item that is less indented than it
    const attach = (indent) => { while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop(); };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const indent = line.match(/^\s*/)[0].replace(/\t/g, "    ").length;
      const t = line.trim();
      if (/^```/.test(t)) {
        flush();
        const body = [];
        for (i++; i < lines.length && !/^\s*```/.test(lines[i]); i++) body.push(lines[i]);
        const strip = Math.min(...body.filter((b) => b.trim()).map((b) => b.match(/^\s*/)[0].length), 99);
        const pre = h("pre", { class: "code text", text: body.map((b) => b.slice(strip === 99 ? 0 : strip)).join("\n") });
        if (indent > 0 && stack.length) attach(indent); else closeLists();
        target().appendChild(pre);
        continue;
      }
      if (!t) { flush(); continue; }
      const hm = t.match(/^(#{1,6})\s+(.*)$/);
      if (hm) { flush(); closeLists(); root.appendChild(h("h" + Math.min(6, hm[1].length + (opts.headingOffset ?? 1)), null, inline(hm[2], opts))); continue; }
      const lm = line.match(/^(\s*)([-*+]|(\d+)[.)])\s+(.*)$/);
      if (lm) {
        flush();
        const ordered = !!lm[3];
        while (stack.length && stack[stack.length - 1].indent > indent) stack.pop();
        let top = stack[stack.length - 1];
        if (!top || top.indent < indent) {
          const list = h(ordered ? "ol" : "ul", ordered && lm[3] !== "1" ? { start: lm[3] } : null);
          (top ? top.list.lastChild || root : root).appendChild(list);
          stack.push({ indent, list });
          top = stack[stack.length - 1];
        }
        top.list.appendChild(h("li", null, inline(lm[4], opts)));
        continue;
      }
      if (stack.length && indent > 0) { if (!para.length) attach(indent); para.push(t); continue; }
      if (stack.length && indent === 0) { flush(); closeLists(); }
      para.push(t);
    }
    flush();
    return root;
  }

  /** Turn a plain-text ReadMe ("1- item", "  * sub", "\ta- sub") into Markdown. */
  function plainToMarkdown(txt) {
    return String(txt).replace(/\r\n?/g, "\n").replace(/\uFFFD/g, "’").split("\n").map((ln) => {
      const m = ln.match(/^(\s*)(?:(\d+)\s*[-.)]|([a-z])\s*[-.)]|[*•-])\s+(.*)$/);
      if (!m) return ln.trim();
      const nested = m[1].length > 0 || !!m[3];
      return (nested ? "    " : "") + (m[2] ? m[2] + ". " : "- ") + m[4];
    }).join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* ---------------- small components ---------------- */
  /** items: [{label, value, note, icon}] — note sits on the same line as the value. */
  function tiles(container, items) {
    container.appendChild(h("div", { class: "tiles" }, items.map((t) =>
      h("div", { class: "tile" },
        h("div", { class: "label" }, t.icon ? icon(t.icon) : null, h("span", { text: t.label })),
        h("div", { class: "value-row" }, h("span", { class: "value", text: typeof t.value === "number" ? fmt(t.value) : t.value }), t.note ? h("span", { class: "note", text: t.note }) : null)))));
  }
  function card(title, ...children) {
    return h("section", { class: "card" }, title ? h("h3", { text: title }) : null, ...children);
  }
  function chips(list, cls) {
    return h("div", { class: "chips" }, (list || []).map((t) => h("span", { class: "chip " + (cls || ""), text: t })));
  }
  function select(label, options, value, onChange) {
    const sel = h("select", null, options.map((op) => {
      const [v, t] = Array.isArray(op) ? op : [op, op];
      return h("option", { value: v, selected: String(v) === String(value) }, t);
    }));
    sel.addEventListener("change", () => onChange(sel.value));
    return h("label", { class: "field" }, label, sel);
  }
  function segmented(label, options, value, onChange) {
    const wrap = h("div", { class: "seg", role: "group", "aria-label": label });
    options.forEach((op) => {
      const [v, t] = Array.isArray(op) ? op : [op, op];
      const b = h("button", { type: "button", "aria-pressed": String(String(v) === String(value)) }, t);
      b.addEventListener("click", () => { wrap.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", "true"); onChange(v); });
      wrap.appendChild(b);
    });
    return h("div", { class: "field" }, label, wrap);
  }
  function docList(items) {
    return h("ul", { class: "doc-list" }, items.map(([t, href, ic]) => {
      const zip = /\.zip$/.test(href), pdf = /\.pdf$/.test(href);
      return h("li", null, h("span", { class: "doc-name" }, icon(ic || (pdf ? "doc" : zip ? "folder" : "file")), h("span", { text: t })),
        h("a", { class: "btn", href, target: pdf ? "_blank" : null, download: pdf ? null : true }, icon(pdf ? "eye" : "download"), pdf ? "Open" : "Download"));
    }));
  }
  function countBy(arr, fn) {
    const m = new Map();
    for (const x of arr) for (const k of [].concat(fn(x))) if (k !== undefined && k !== null && k !== "") m.set(k, (m.get(k) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }
  const mean = (a) => { const v = a.filter((x) => typeof x === "number"); return v.length ? v.reduce((p, c) => p + c, 0) / v.length : null; };

  /* ---------------- app shell: theme + hash-routed sections ---------------- */
  function initTheme() {
    const btn = document.getElementById("theme-toggle");
    const stored = localStorage.getItem("dash-theme");
    if (stored) document.documentElement.dataset.theme = stored;
    const current = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const sync = () => {
      if (!btn) return;
      const dark = current() === "dark";
      btn.setAttribute("aria-pressed", String(dark));
      clear(btn).append(icon(dark ? "sun" : "moon"), h("span", { text: dark ? "Light mode" : "Dark mode" }));
    };
    if (btn) btn.addEventListener("click", () => { const next = current() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = next; localStorage.setItem("dash-theme", next); sync(); });
    sync();
  }

  async function boot(cfg) {
    initTheme();
    document.querySelectorAll("[data-icon]").forEach((el) => el.prepend(icon(el.dataset.icon)));
    const nav = document.getElementById("tabs");
    const main = document.getElementById("main");
    const cache = {};
    const load = async (name) => {
      if (!cache[name]) cache[name] = fetch(`data/${name}.json`).then((r) => { if (!r.ok) throw new Error(`data/${name}.json: HTTP ${r.status}`); return r.json(); });
      return cache[name];
    };
    cfg.sections.forEach((sec) => nav.appendChild(h("a", { href: "#" + sec.id, "data-id": sec.id }, sec.icon ? icon(sec.icon) : null, h("span", { text: sec.label }))));
    let lastId = null;
    async function route() {
      const id = (location.hash || "").slice(1).split("/")[0];
      const sec = cfg.sections.find((x) => x.id === id) || cfg.sections[0];
      nav.querySelectorAll("a").forEach((a) => a.removeAttribute("aria-current"));
      nav.querySelector(`a[data-id="${sec.id}"]`).setAttribute("aria-current", "page");
      document.title = `${sec.label} · ${cfg.title}`;
      if (sec.id === lastId && sec.keepOnSubroute) return;
      lastId = sec.id;
      clear(main);
      main.appendChild(h("p", { class: "loading", text: "Loading…" }));
      try {
        const data = {};
        for (const n of sec.data || []) data[n] = await load(n);
        clear(main);
        main.appendChild(h("h2", { class: "visually-hidden", text: sec.heading || sec.label }));
        if (sec.intro) main.appendChild(h("p", { class: "section-intro", text: sec.intro }));
        const body = h("div", { class: "stack" });
        main.appendChild(body);
        await sec.render(body, data);
      } catch (err) {
        clear(main);
        main.appendChild(h("div", { class: "card" }, h("h2", { text: "Could not load data" }),
          h("p", { text: String(err.message || err) }),
          h("p", { class: "muted", text: "Run the build step first: ./dashboards.sh build <project> (see dashboard/README.md)." })));
        console.error(err);
      }
    }
    window.addEventListener("hashchange", () => { route(); });
    route();
  }

  window.Kit = { h, s, clear, icon, yesNo, fmt, pct, compact, wrapText, barChart, columnChart, stackedBar, lineChart, heatmap, table, tiles, card, chips, select, segmented, subtabs, markdown, plainToMarkdown, docList, countBy, mean, boot, seriesColor, bindTip };
})();
