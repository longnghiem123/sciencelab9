// ScienceLab 9 – Reusable UI Component & Chart Helpers
window.ScienceLab = window.ScienceLab || {};

ScienceLab.ui = (function () {
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
    physics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>',
    chemistry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3"/><path d="M7.5 15h9"/></svg>',
    biology: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="M17 6l-2.5-2.5"/><path d="M14 8l-1-1"/><path d="M7 18l2.5 2.5"/><path d="M10 16l1 1"/><path d="M2 9c6.667 6 13.333 0 20 6"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    challenges: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>',
    notebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="8" x2="16" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>'
  };

  function icon(name) {
    return ICONS[name] || '';
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function subjectLabel(s) {
    if (s === 'physics') return 'Vật lý';
    if (s === 'chemistry') return 'Hóa học';
    if (s === 'biology') return 'Sinh học';
    return 'Khoa học';
  }

  function subjectColor(s) {
    if (s === 'physics') return '#38bdf8';
    if (s === 'chemistry') return '#34d399';
    if (s === 'biology') return '#a78bfa';
    return '#38bdf8';
  }

  function toast(message, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    const borderColor = type === 'error' ? '#fb7185' : type === 'info' ? '#38bdf8' : '#34d399';
    el.style.borderLeftColor = borderColor;
    el.innerHTML = `<span style="color:${borderColor}">${type === 'info' ? icon('info') : icon('check')}</span><span>${esc(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2900);
  }

  function openSaveNotebookModal(defaults) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const paramsRows = Object.entries(defaults.params || {})
      .map(([k, v]) => `<tr><td style="color:var(--text-muted)">${esc(k)}</td><td style="font-family:var(--font-mono)">${esc(v)}</td></tr>`)
      .join('');
    const resultRows = Object.entries(defaults.results || {})
      .map(([k, v]) => `<tr><td style="color:var(--text-muted)">${esc(k)}</td><td style="font-family:var(--font-mono);color:var(--chemistry)">${esc(v)}</td></tr>`)
      .join('');

    root.innerHTML = `
      <div class="modal-backdrop" id="nb-modal-bg">
        <div class="modal-card" style="max-width:560px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <div>
              <span class="badge badge-${esc(defaults.subject || 'physics')}">${subjectLabel(defaults.subject)}</span>
              <h3 style="font-size:18px;margin-top:6px;">Lưu vào Sổ tay thí nghiệm</h3>
            </div>
            <button class="btn btn-sm btn-ghost" id="nb-modal-close">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="control-group">
              <label class="control-label">Tên thí nghiệm / lần thử</label>
              <input type="text" id="nb-title" value="${esc(defaults.title || 'Thí nghiệm')}" />
            </div>
            <div class="grid-2" style="gap:10px">
              <div class="card card-compact" style="background:rgba(7,16,31,0.55)">
                <div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:6px">THÔNG SỐ ĐẦU VÀO</div>
                <table class="sci-table" style="font-size:12px">${paramsRows || '<tr><td colspan="2">Tự do</td></tr>'}</table>
              </div>
              <div class="card card-compact" style="background:rgba(7,16,31,0.55)">
                <div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:6px">KẾT QUẢ ĐO ĐƯỢC</div>
                <table class="sci-table" style="font-size:12px">${resultRows || '<tr><td colspan="2">—</td></tr>'}</table>
              </div>
            </div>
            <div class="control-group">
              <label class="control-label">Nhận xét &amp; Quan sát của bạn</label>
              <textarea id="nb-note" rows="2" placeholder="Ví dụ: Khi tăng vận tốc lên gấp đôi, động năng tăng gấp 4 lần..."></textarea>
            </div>
            <div class="control-group">
              <label class="control-label">Kết luận khoa học</label>
              <input type="text" id="nb-conclusion" placeholder="Rút ra quy luật từ kết quả thí nghiệm..." />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">
              <button class="btn" id="nb-modal-cancel">Hủy</button>
              <button class="btn btn-primary" id="nb-modal-save">${icon('save')} Lưu kết quả</button>
            </div>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('nb-modal-close').onclick = close;
    document.getElementById('nb-modal-cancel').onclick = close;
    document.getElementById('nb-modal-bg').onclick = (e) => { if (e.target.id === 'nb-modal-bg') close(); };
    document.getElementById('nb-modal-save').onclick = () => {
      ScienceLab.storage.addNotebookEntry({
        title: document.getElementById('nb-title').value.trim() || defaults.title,
        subject: defaults.subject,
        labId: defaults.labId,
        params: defaults.params,
        results: defaults.results,
        note: document.getElementById('nb-note').value.trim(),
        conclusion: document.getElementById('nb-conclusion').value.trim()
      });
      close();
      toast('Đã lưu thí nghiệm vào Sổ tay!');
    };
  }

  // Crisp SVG bar chart generator
  function barChartSVG(items, opts) {
    opts = opts || {};
    const w = opts.width || 320;
    const h = opts.height || 140;
    const padL = 36, padB = 26, padT = 18, padR = 12;
    const maxVal = Math.max(opts.maxVal || 0, ...items.map((x) => x.value), 0.001);
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const bw = Math.min(48, (plotW / Math.max(items.length, 1)) * 0.62);
    const step = plotW / Math.max(items.length, 1);

    const bars = items.map((item, i) => {
      const cx = padL + step * i + step / 2;
      const bh = Math.max(2, (item.value / maxVal) * plotH);
      const y = padT + plotH - bh;
      const labelVal = opts.format ? opts.format(item.value) : Number(item.value.toFixed(1));
      return `
        <rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="${item.color || '#38bdf8'}" opacity="0.92"/>
        <text x="${cx}" y="${y - 4}" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-family="JetBrains Mono, monospace">${esc(labelVal)}</text>
        <text x="${cx}" y="${h - 8}" text-anchor="middle" fill="#94a3b8" font-size="10.5">${esc(item.label)}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.3)"/>
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.2)"/>
        <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" fill="#64748b" font-size="9.5" font-family="JetBrains Mono, monospace">${esc(opts.format ? opts.format(maxVal) : maxVal.toFixed(0))}</text>
        <text x="${padL - 5}" y="${padT + plotH + 3}" text-anchor="end" fill="#64748b" font-size="9.5">0</text>
        ${bars}
      </svg>
    `;
  }

  // Crisp SVG line chart generator
  function lineChartSVG(series, opts) {
    opts = opts || {};
    const w = opts.width || 320;
    const h = opts.height || 135;
    const padL = 38, padB = 24, padT = 14, padR = 14;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const allVals = series.flatMap((s) => s.points.map((p) => p.y));
    const maxY = Math.max(opts.maxY || 0, ...allVals, 1);
    const maxX = Math.max(opts.maxX || 0, ...series.flatMap((s) => s.points.map((p) => p.x)), 1);
    const minX = opts.minX || 0;
    const spanX = Math.max(maxX - minX, 1e-5);

    const grid = [0, 0.5, 1].map((t) => {
      const y = padT + plotH * (1 - t);
      return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 3"/>
        <text x="${padL - 5}" y="${y + 3}" text-anchor="end" fill="#64748b" font-size="9.5" font-family="JetBrains Mono, monospace">${(maxY * t).toFixed(0)}</text>`;
    }).join('');

    const lines = series.map((s) => {
      if (!s.points.length) return '';
      const d = s.points.map((p, idx) => {
        const px = padL + ((p.x - minX) / spanX) * plotW;
        const py = padT + plotH - (p.y / maxY) * plotH;
        return `${idx === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
      }).join(' ');
      let marker = '';
      if (opts.markerX != null && s.points.length) {
        const closest = s.points.reduce((best, p) => (Math.abs(p.x - opts.markerX) < Math.abs(best.x - opts.markerX) ? p : best), s.points[0]);
        const mx = padL + ((closest.x - minX) / spanX) * plotW;
        const my = padT + plotH - (closest.y / maxY) * plotH;
        marker = `<circle cx="${mx}" cy="${my}" r="4.5" fill="${s.color}" stroke="#fff" stroke-width="1.5"/>`;
      }
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>${marker}`;
    }).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        ${grid}
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.35)"/>
        <text x="${w / 2}" y="${h - 4}" text-anchor="middle" fill="#94a3b8" font-size="10">${esc(opts.xLabel || '')}</text>
        <text x="${padL + 4}" y="${padT + 9}" fill="#94a3b8" font-size="9.5">${esc(opts.yLabel || '')}</text>
        ${lines}
      </svg>
    `;
  }

  return {
    icon,
    esc,
    subjectLabel,
    subjectColor,
    toast,
    openSaveNotebookModal,
    barChartSVG,
    lineChartSVG
  };
})();
