/* ===== Tiny canvas charts (no libraries) ===== */
const Charts = (() => {
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  /** Prepare a canvas for sharp drawing on retina screens. */
  function setup(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, w, h };
  }

  /** Doughnut with hover: shows the hovered language in the centre. */
  function donut(canvas, items, onHover) {
    let hover = -1;
    const total = items.reduce((s, i) => s + i.value, 0);
    function draw() {
      const { g, w, h } = setup(canvas), cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 6, r = R * 0.62;
      g.clearRect(0, 0, w, h);
      let a = -Math.PI / 2;
      items.forEach((it, i) => {
        const ang = total ? it.value / total * Math.PI * 2 : 0, rr = i === hover ? R + 5 : R;
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rr, a, a + ang); g.closePath(); g.fillStyle = it.color; g.fill();
        a += ang;
      });
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
      g.textAlign = 'center'; g.fillStyle = css('--text');
      const it = items[hover];
      g.font = '700 22px system-ui'; g.fillText(it ? Math.round(it.value / total * 100) + '%' : String(total), cx, cy + 2);
      g.font = '12px system-ui'; g.fillStyle = css('--muted'); g.fillText(it ? it.label : 'repos', cx, cy + 22);
    }
    function pick(e) {
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
      const d = Math.hypot(x, y), R = Math.min(b.width, b.height) / 2;
      if (d > R || d < R * 0.55) return -1;
      let ang = Math.atan2(y, x) + Math.PI / 2; if (ang < 0) ang += Math.PI * 2;
      let a = 0; for (let i = 0; i < items.length; i++) { a += items[i].value / total * Math.PI * 2; if (ang <= a) return i; }
      return -1;
    }
    canvas.onmousemove = e => { const i = pick(e); if (i !== hover) { hover = i; draw(); onHover && onHover(i); } };
    canvas.onmouseleave = () => { hover = -1; draw(); onHover && onHover(-1); };
    draw(); return draw;
  }

  /** Simple rounded bar chart with value labels. */
  function bars(canvas, data) {
    const { g, w, h } = setup(canvas);
    g.clearRect(0, 0, w, h);
    if (!data.length) return;
    const max = Math.max(...data.map(d => d.value), 1), pad = { l: 8, r: 8, t: 22, b: 28 };
    const bw = (w - pad.l - pad.r) / data.length, inner = Math.min(bw * 0.62, 44);
    g.textAlign = 'center';
    data.forEach((d, i) => {
      const bh = (h - pad.t - pad.b) * d.value / max, x = pad.l + i * bw + (bw - inner) / 2, y = h - pad.b - bh;
      const grad = g.createLinearGradient(0, y, 0, h - pad.b); grad.addColorStop(0, css('--accent')); grad.addColorStop(1, css('--accent2'));
      g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, inner, Math.max(bh, 2), 6); g.fill();
      g.fillStyle = css('--text'); g.font = '600 12px system-ui'; g.fillText(d.value, x + inner / 2, y - 6);
      g.fillStyle = css('--muted'); g.font = '11px system-ui'; g.fillText(d.label, x + inner / 2, h - 9);
    });
  }
  return { donut, bars };
})();
