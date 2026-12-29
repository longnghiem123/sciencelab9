// ScienceLab 9 – Chemistry: Hydrocarbon Homologous Comparator & Interactive Molecular Builder
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.hydrocarbon = (function () {
  const MAX_VALENCE = { C: 4, H: 1, O: 2 };
  const MASS = { C: 12, H: 1, O: 16 };
  const COLOR = { C: '#475569', H: '#e2e8f0', O: '#ef4444' };

  function mount(container) {
    let mode = 'builder'; // builder | compare
    let tool = 'C'; // C | H | O | bond1 | bond2 | delete
    let selectedAtom = null;
    let atoms = [];
    let bonds = [];
    let nextId = 1;

    function loadPreset(name) {
      selectedAtom = null;
      if (name === 'ch4') {
        atoms = [
          { id: 1, el: 'C', x: 370, y: 195 },
          { id: 2, el: 'H', x: 370, y: 105 },
          { id: 3, el: 'H', x: 370, y: 285 },
          { id: 4, el: 'H', x: 280, y: 195 },
          { id: 5, el: 'H', x: 460, y: 195 }
        ];
        bonds = [
          { a: 1, b: 2, order: 1 }, { a: 1, b: 3, order: 1 },
          { a: 1, b: 4, order: 1 }, { a: 1, b: 5, order: 1 }
        ];
        nextId = 6;
      } else if (name === 'c2h4') {
        atoms = [
          { id: 1, el: 'C', x: 315, y: 195 },
          { id: 2, el: 'C', x: 425, y: 195 },
          { id: 3, el: 'H', x: 245, y: 125 },
          { id: 4, el: 'H', x: 245, y: 265 },
          { id: 5, el: 'H', x: 495, y: 125 },
          { id: 6, el: 'H', x: 495, y: 265 }
        ];
        bonds = [
          { a: 1, b: 2, order: 2 },
          { a: 1, b: 3, order: 1 }, { a: 1, b: 4, order: 1 },
          { a: 2, b: 5, order: 1 }, { a: 2, b: 6, order: 1 }
        ];
        nextId = 7;
      } else {
        atoms = []; bonds = []; nextId = 1;
      }
    }
    loadPreset('c2h4');

    container.innerHTML = `
      <div class="chip-row" id="hc-tabs" style="margin-bottom:14px">
        <button class="chip active chem" data-m="builder">Molecular Builder (Tự lắp phân tử &amp; Kiểm tra hóa trị)</button>
        <button class="chip" data-m="compare">So sánh dãy đồng đẳng Alkane &amp; Alkene</button>
      </div>
      <div id="hc-body"></div>
    `;

    const body = container.querySelector('#hc-body');

    function analyzeMolecule() {
      const counts = { C: 0, H: 0, O: 0 };
      const valenceUsed = {};
      atoms.forEach((a) => { counts[a.el] = (counts[a.el] || 0) + 1; valenceUsed[a.id] = 0; });
      bonds.forEach((b) => {
        valenceUsed[b.a] = (valenceUsed[b.a] || 0) + b.order;
        valenceUsed[b.b] = (valenceUsed[b.b] || 0) + b.order;
      });
      const issues = [];
      atoms.forEach((a) => {
        const target = MAX_VALENCE[a.el];
        const used = valenceUsed[a.id] || 0;
        if (used > target) issues.push(`${a.el}#${a.id} vượt hóa trị (${used}/${target})`);
        else if (used < target) issues.push(`${a.el}#${a.id} thiếu liên kết (${used}/${target})`);
      });
      const formula = `${counts.C ? 'C' + (counts.C > 1 ? counts.C : '') : ''}${counts.H ? 'H' + (counts.H > 1 ? counts.H : '') : ''}${counts.O ? 'O' + (counts.O > 1 ? counts.O : '') : ''}` || '—';
      const mass = counts.C * 12 + counts.H * 1 + counts.O * 16;
      const doubleBonds = bonds.filter((b) => b.order === 2).length;
      const isValid = atoms.length > 0 && issues.length === 0;

      // Recognize common Grade 9 molecules
      const known = {
        CH4: 'Methane (Metan – Alkane)',
        C2H6: 'Ethane (Etan – Alkane)',
        C3H8: 'Propane (Propan – Alkane)',
        C2H4: 'Ethylene (Etilen – Alkene)',
        C3H6: 'Propylene (Propilen – Alkene)',
        C2H6O: 'Ethanol (C₂H₅OH) hoặc Dimethyl ether',
        C2H4O2: 'Acetic acid (CH₃COOH)',
        CH2O: 'Formaldehyde (HCHO)',
        CO2: 'Carbon dioxide (CO₂)',
        H2O: 'Nước (H₂O)',
        O2: 'Oxygen (O₂)',
        H2: 'Hydrogen (H₂)'
      };
      return { counts, valenceUsed, issues, formula, mass, doubleBonds, isValid, recognized: isValid ? (known[formula] || 'Phân tử hợp lệ!') : null };
    }

    function renderBuilder() {
      body.innerHTML = `
        <div class="lab-shell">
          <div class="lab-main-panel">
            <div class="canvas-header">
              <div class="canvas-title">
                <span class="badge badge-chemistry">Molecular Builder</span>
                <span>Kéo thả nguyên tử &amp; Tạo liên kết</span>
              </div>
              <div class="chip-row">
                <button class="chip" id="hc-p-ch4">Nạp CH₄</button>
                <button class="chip" id="hc-p-c2h4">Nạp C₂H₄</button>
                <button class="chip" id="hc-p-clear">Xóa trống</button>
              </div>
            </div>
            <div style="padding:10px 14px;border-bottom:1px solid var(--border-subtle);background:rgba(10,22,40,0.45);display:flex;gap:6px;flex-wrap:wrap;align-items:center" id="hc-tools">
              <span style="font-size:11.5px;color:var(--text-muted);margin-right:4px">Công cụ:</span>
              <button class="chip ${tool === 'C' ? 'active chem' : ''}" data-t="C">+ Carbon (C, HT IV)</button>
              <button class="chip ${tool === 'H' ? 'active chem' : ''}" data-t="H">+ Hydrogen (H, HT I)</button>
              <button class="chip ${tool === 'O' ? 'active chem' : ''}" data-t="O">+ Oxygen (O, HT II)</button>
              <button class="chip ${tool === 'bond1' ? 'active chem' : ''}" data-t="bond1">Liên kết đơn (–)</button>
              <button class="chip ${tool === 'bond2' ? 'active chem' : ''}" data-t="bond2">Liên kết đôi (=)</button>
              <button class="chip ${tool === 'delete' ? 'active chem' : ''}" data-t="delete">Xóa nguyên tử</button>
            </div>
            <div class="canvas-stage" style="padding:0;min-height:390px">
              <canvas id="hc-canvas" width="760" height="390" style="cursor:crosshair"></canvas>
            </div>
            <div class="canvas-footer">
              <span style="font-size:12px;color:var(--text-muted)">Chọn nguyên tử (C/H/O) rồi click lên vùng vẽ để thêm; chọn (–) hoặc (=) rồi click lần lượt 2 nguyên tử để nối!</span>
              <button class="btn btn-sm" id="hc-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
            </div>
          </div>

          <div class="lab-side-panel">
            <div class="card card-compact">
              <div style="font-size:12px;font-weight:700;color:var(--chemistry);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Phân tích hóa trị tự động</div>
              <div id="hc-analysis"></div>
            </div>
            <div class="mission-box" id="hc-mission">
              <strong>🎯 Nhiệm vụ:</strong> Hãy tự lắp một phân tử <strong>Ethanol (C₂H₆O)</strong> hoặc <strong>Methane (CH₄)</strong> sao cho không có lỗi hóa trị nào!
            </div>
            <div class="sci-note">
              <span>${ScienceLab.ui.icon('info')}</span>
              <span>Mô hình kiểm tra hóa trị cơ bản (C = 4, O = 2, H = 1) theo chương trình KHTN 9. Chưa xét liên kết ba hoặc điện tích ion.</span>
            </div>
          </div>
        </div>
      `;

      const canvas = body.querySelector('#hc-canvas');
      const ctx = canvas.getContext('2d');
      const analysisEl = body.querySelector('#hc-analysis');

      function draw() {
        const info = analyzeMolecule();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw bonds
        bonds.forEach((b) => {
          const a1 = atoms.find((x) => x.id === b.a);
          const a2 = atoms.find((x) => x.id === b.b);
          if (!a1 || !a2) return;
          const dx = a2.x - a1.x, dy = a2.y - a1.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len, ny = dx / len;
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          if (b.order === 2) {
            ctx.beginPath(); ctx.moveTo(a1.x + nx * 5, a1.y + ny * 5); ctx.lineTo(a2.x + nx * 5, a2.y + ny * 5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(a1.x - nx * 5, a1.y - ny * 5); ctx.lineTo(a2.x - nx * 5, a2.y - ny * 5); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke();
          }
        });

        // Draw atoms
        atoms.forEach((a) => {
          const r = a.el === 'H' ? 18 : 26;
          const used = info.valenceUsed[a.id] || 0;
          const ok = used === MAX_VALENCE[a.el];
          const over = used > MAX_VALENCE[a.el];

          if (selectedAtom === a.id) {
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(a.x, a.y, r + 6, 0, Math.PI * 2); ctx.stroke();
          }

          ctx.fillStyle = COLOR[a.el];
          ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = over ? '#fb7185' : ok ? '#34d399' : '#fbbf24';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.fillStyle = a.el === 'H' ? '#0f172a' : '#fff';
          ctx.font = '700 15px "Be Vietnam Pro"';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(a.el, a.x, a.y);

          ctx.fillStyle = ok ? '#34d399' : over ? '#fb7185' : '#fbbf24';
          ctx.font = '600 10.5px "JetBrains Mono"';
          ctx.fillText(`${used}/${MAX_VALENCE[a.el]}`, a.x, a.y + r + 12);
        });
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

        analysisEl.innerHTML = `
          <div class="metric-grid" style="margin-bottom:10px">
            <div class="metric-box"><div class="metric-label">Công thức phân tử</div><div class="metric-value" style="color:var(--chemistry)">${info.formula}</div></div>
            <div class="metric-box"><div class="metric-label">Khối lượng mol (M)</div><div class="metric-value">${info.mass} g/mol</div></div>
            <div class="metric-box"><div class="metric-label">Số nguyên tử</div><div class="metric-value">${atoms.length}</div></div>
            <div class="metric-box"><div class="metric-label">Liên kết đôi (=)</div><div class="metric-value">${info.doubleBonds}</div></div>
          </div>
          ${info.isValid
            ? `<div class="sci-info" style="border-color:rgba(52,211,153,0.45);color:#d1fae5"><strong>✅ Hợp lệ theo quy tắc hóa trị!</strong><br/>Nhận diện: <strong>${info.recognized}</strong></div>`
            : `<div class="sci-note" style="color:#fecdd3;border-color:rgba(251,113,133,0.35);background:rgba(251,113,133,0.08)"><span>⚠️</span><span><strong>Chưa hợp lệ:</strong> ${info.issues.length ? info.issues.slice(0, 4).join('; ') : 'Hãy thêm nguyên tử.'}</span></div>`
          }
        `;
        ScienceLab.app.setLiveContext({
          route: 'chemistry', subject: 'chemistry', simName: 'Molecular Builder',
          summary: info.isValid ? `Đã tạo phân tử hợp lệ ${info.formula}: ${info.recognized}` : `Đang lắp ghép ${info.formula}, còn lỗi hóa trị.`,
          params: { 'Công thức': info.formula, 'M': info.mass + ' g/mol', 'Trạng thái': info.isValid ? 'Hợp lệ' : 'Chưa hợp lệ' }
        });
      }

      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvas.width / rect.width);
        const y = (e.clientY - rect.top) * (canvas.height / rect.height);
        const hit = atoms.find((a) => Math.hypot(a.x - x, a.y - y) < (a.el === 'H' ? 24 : 30));

        if (tool === 'C' || tool === 'H' || tool === 'O') {
          if (!hit) {
            atoms.push({ id: nextId++, el: tool, x, y });
            draw();
          }
        } else if (tool === 'delete') {
          if (hit) {
            atoms = atoms.filter((a) => a.id !== hit.id);
            bonds = bonds.filter((b) => b.a !== hit.id && b.b !== hit.id);
            selectedAtom = null;
            draw();
          }
        } else if (tool === 'bond1' || tool === 'bond2') {
          const order = tool === 'bond2' ? 2 : 1;
          if (!hit) { selectedAtom = null; draw(); return; }
          if (selectedAtom == null) { selectedAtom = hit.id; draw(); return; }
          if (selectedAtom === hit.id) { selectedAtom = null; draw(); return; }
          const existing = bonds.findIndex((b) => (b.a === selectedAtom && b.b === hit.id) || (b.a === hit.id && b.b === selectedAtom));
          if (existing >= 0) {
            if (bonds[existing].order === order) bonds.splice(existing, 1);
            else bonds[existing].order = order;
          } else {
            bonds.push({ a: selectedAtom, b: hit.id, order });
          }
          selectedAtom = null;
          draw();
        }
      });

      body.querySelectorAll('#hc-tools .chip').forEach((b) => {
        b.onclick = () => {
          tool = b.dataset.t; selectedAtom = null;
          body.querySelectorAll('#hc-tools .chip').forEach((x) => {
            const act = x === b; x.classList.toggle('active', act); x.classList.toggle('chem', act);
          });
          draw();
        };
      });
      body.querySelector('#hc-p-ch4').onclick = () => { loadPreset('ch4'); draw(); };
      body.querySelector('#hc-p-c2h4').onclick = () => { loadPreset('c2h4'); draw(); };
      body.querySelector('#hc-p-clear').onclick = () => { loadPreset('clear'); draw(); };
      body.querySelector('#hc-save').onclick = () => {
        const info = analyzeMolecule();
        ScienceLab.ui.openSaveNotebookModal({
          title: `Molecular Builder: ${info.formula}`, subject: 'chemistry', labId: 'hc-builder',
          params: { C: info.counts.C, H: info.counts.H, O: info.counts.O },
          results: { 'Công thức': info.formula, 'M': info.mass + ' g/mol', 'Trạng thái': info.isValid ? 'Hợp lệ' : 'Chưa hợp lệ' }
        });
      };

      draw();
    }

    function renderCompare() {
      const series = ScienceLab.data.MOLECULES.filter((m) => m.category === 'alkane' || m.category === 'alkene');
      body.innerHTML = `
        <div class="grid-2" style="margin-bottom:16px">
          <div class="card">
            <h3 style="font-size:15.5px;color:var(--chemistry);margin-bottom:8px">Alkane (CₙH₂ₙ₊₂) – Chỉ liên kết đơn</h3>
            <p style="font-size:13px;color:var(--text-secondary)">Liên kết đơn C–C và C–H bền vững, cấu trúc tứ diện (109.5°). Phản ứng đặc trưng: <strong>phản ứng thế</strong> với halogen (Cl₂, ánh sáng) và phản ứng cháy (n(H₂O) &gt; n(CO₂)).</p>
          </div>
          <div class="card">
            <h3 style="font-size:15.5px;color:var(--amber);margin-bottom:8px">Alkene (CₙH₂ₙ) – Có 1 liên kết đôi C=C</h3>
            <p style="font-size:13px;color:var(--text-secondary)">Chứa 1 liên kết kém bền trong nối đôi C=C phẳng (120°). Phản ứng đặc trưng: <strong>phản ứng cộng làm mất màu dung dịch Br₂</strong>, trùng hợp tạo polymer và cháy (n(CO₂) = n(H₂O)).</p>
          </div>
        </div>
        <div class="card" style="margin-bottom:16px">
          <h4 style="font-size:14px;margin-bottom:10px">Bảng so sánh dãy đồng đẳng Alkane &amp; Alkene</h4>
          <div style="overflow-x:auto">
            <table class="sci-table">
              <thead><tr><th>Tên chất</th><th>Công thức</th><th>Dãy</th><th>Cấu tạo</th><th>M (g/mol)</th><th>t° sôi (°C)</th><th>Phản ứng với Br₂</th></tr></thead>
              <tbody>
                ${series.map((m) => `
                  <tr>
                    <td><strong>${m.name}</strong></td>
                    <td style="font-family:var(--font-mono);color:var(--chemistry)">${m.formula}</td>
                    <td><span class="badge ${m.category === 'alkene' ? 'badge-amber' : 'badge-chemistry'}">${m.category}</span></td>
                    <td style="font-family:var(--font-mono);font-size:12px">${m.structural.split('  ')[0]}</td>
                    <td style="font-family:var(--font-mono)">${m.mass}</td>
                    <td style="font-family:var(--font-mono)">${m.bp}°C</td>
                    <td>${m.category === 'alkene' ? '<span style="color:var(--chemistry)">✓ Mất màu ngay</span>' : '<span style="color:var(--text-dim)">✗ Không phản ứng</span>'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <h4 style="font-size:14px;margin-bottom:8px">So sánh Khối lượng mol M (g/mol)</h4>
          ${ScienceLab.ui.barChartSVG(series.map((m) => ({
            label: m.formula, value: m.mass, color: m.category === 'alkene' ? '#fbbf24' : '#34d399'
          })), { width: 700, height: 150, format: (v) => v + ' g' })}
        </div>
      `;
    }

    container.querySelectorAll('#hc-tabs .chip').forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.m;
        container.querySelectorAll('#hc-tabs .chip').forEach((x) => {
          const act = x === btn; x.classList.toggle('active', act); x.classList.toggle('chem', act);
        });
        if (mode === 'builder') renderBuilder(); else renderCompare();
      };
    });

    renderBuilder();
    return () => {};
  }

  return { mount };
})();
