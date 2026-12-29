// ScienceLab 9 – Biology: Mendel Genetics Lab (Monohybrid & Dihybrid Punnett + Monte Carlo Simulation)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.genetics = (function () {
  function sortAlleles(pair) {
    return pair.split('').sort((a, b) => (a.toUpperCase() === b.toUpperCase() ? a.localeCompare(b) : a.toUpperCase().localeCompare(b.toUpperCase()))).join('');
  }

  function gametesOf(geno, dihybrid) {
    if (!dihybrid) return [geno[0], geno[1]];
    const g = [];
    for (const a of [geno[0], geno[1]]) {
      for (const b of [geno[2], geno[3]]) g.push(a + b);
    }
    return g;
  }

  function combine(g1, g2, dihybrid) {
    if (!dihybrid) return sortAlleles(g1 + g2);
    return sortAlleles(g1[0] + g2[0]) + sortAlleles(g1[1] + g2[1]);
  }

  function phenotypeOf(geno, dihybrid) {
    const domA = geno[0] === 'A' || geno[1] === 'A';
    if (!dihybrid) return domA ? 'Hoa Đỏ (A_)' : 'Hoa Trắng (aa)';
    const domB = geno[2] === 'B' || geno[3] === 'B';
    const c1 = domA ? 'Vàng' : 'Xanh';
    const c2 = domB ? 'Trơn' : 'Nhăn';
    return `${c1}, ${c2}`;
  }

  function phenoColor(pheno) {
    if (pheno.includes('Đỏ')) return '#fb7185';
    if (pheno.includes('Trắng')) return '#e2e8f0';
    if (pheno === 'Vàng, Trơn') return '#fbbf24';
    if (pheno === 'Vàng, Nhăn') return '#f59e0b';
    if (pheno === 'Xanh, Trơn') return '#34d399';
    return '#38bdf8';
  }

  function mount(container) {
    let dihybrid = false;
    let p1 = 'Aa';
    let p2 = 'Aa';
    let simResult = null;

    container.innerHTML = `
      <div class="chip-row" id="gen-tabs" style="margin-bottom:14px">
        <button class="chip active bio" data-d="0">Lai 1 cặp tính trạng (Monohybrid)</button>
        <button class="chip" data-d="1">Lai 2 cặp tính trạng (Dihybrid – Mendel)</button>
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel" style="padding:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <span class="badge badge-biology">Di truyền Mendel</span>
              <h3 style="font-size:17px;margin-top:4px" id="gen-cross-title">P: Aa × Aa</h3>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-biology" id="gen-sim-1000">🎲 Gieo ngẫu nhiên 1000 cá thể</button>
              <button class="btn btn-sm" id="gen-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
              <button class="btn btn-sm btn-ai" id="gen-ai">${ScienceLab.ui.icon('spark')} Hỏi AI</button>
            </div>
          </div>

          <div id="gen-gametes" class="formula-box biology" style="margin-bottom:16px"></div>

          <div style="overflow-x:auto;padding:8px 0">
            <div id="gen-punnett"></div>
          </div>

          <div style="margin-top:18px">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:8px">Biểu đồ xác suất Kiểu hình (%)</div>
            <div id="gen-chart"></div>
          </div>
          <div id="gen-sim-box" style="margin-top:14px"></div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--biology);text-transform:uppercase;margin-bottom:10px">Chọn kiểu gen Bố (P₁) &amp; Mẹ (P₂)</div>
            <div style="display:flex;flex-direction:column;gap:10px">
              <div class="control-group">
                <label class="control-label">Bố (♂) P₁</label>
                <select id="gen-p1"></select>
              </div>
              <div class="control-group">
                <label class="control-label">Mẹ (♀) P₂</label>
                <select id="gen-p2"></select>
              </div>
              <div class="chip-row" id="gen-presets"></div>
            </div>
          </div>
          <div class="card card-compact" id="gen-ratios"></div>
          <div class="card card-compact" id="gen-legend"></div>
        </div>
      </div>
    `;

    function populateSelectors() {
      const opts = dihybrid
        ? ['AABB', 'AABb', 'AAbb', 'AaBB', 'AaBb', 'Aabb', 'aaBB', 'aaBb', 'aabb']
        : ['AA', 'Aa', 'aa'];
      const s1 = container.querySelector('#gen-p1');
      const s2 = container.querySelector('#gen-p2');
      s1.innerHTML = opts.map((o) => `<option value="${o}" ${o === p1 ? 'selected' : ''}>${o}</option>`).join('');
      s2.innerHTML = opts.map((o) => `<option value="${o}" ${o === p2 ? 'selected' : ''}>${o}</option>`).join('');

      const pres = container.querySelector('#gen-presets');
      pres.innerHTML = dihybrid
        ? `<button class="chip" data-p="AaBb,AaBb">AaBb × AaBb (9:3:3:1)</button><button class="chip" data-p="AaBb,aabb">Lai phân tích</button>`
        : `<button class="chip" data-p="Aa,Aa">Aa × Aa (3:1)</button><button class="chip" data-p="Aa,aa">Lai phân tích (1:1)</button><button class="chip" data-p="AA,aa">Thuần chủng</button>`;
      pres.querySelectorAll('[data-p]').forEach((b) => {
        b.onclick = () => {
          const [a, c] = b.dataset.p.split(',');
          p1 = a; p2 = c; simResult = null;
          populateSelectors(); render();
        };
      });
    }

    function render() {
      const g1 = gametesOf(p1, dihybrid);
      const g2 = gametesOf(p2, dihybrid);
      const total = g1.length * g2.length;
      const genoCounts = {};
      const phenoCounts = {};
      const grid = [];

      g1.forEach((ga) => {
        const row = [];
        g2.forEach((gb) => {
          const child = combine(ga, gb, dihybrid);
          const ph = phenotypeOf(child, dihybrid);
          genoCounts[child] = (genoCounts[child] || 0) + 1;
          phenoCounts[ph] = (phenoCounts[ph] || 0) + 1;
          row.push({ geno: child, pheno: ph });
        });
        grid.push(row);
      });

      container.querySelector('#gen-cross-title').textContent = `P: ${p1}  ×  ${p2}`;
      const uniqG1 = [...new Set(g1)].join(', ');
      const uniqG2 = [...new Set(g2)].join(', ');
      container.querySelector('#gen-gametes').textContent = `Giao tử P₁ (♂): ${uniqG1}   |   Giao tử P₂ (♀): ${uniqG2}   →   ${total} tổ hợp con`;

      // Punnett table
      container.querySelector('#gen-punnett').innerHTML = `
        <table class="punnett-table">
          <thead>
            <tr>
              <th style="background:transparent;border:none;color:var(--text-muted)">♂ \\ ♀</th>
              ${g2.map((gb) => `<th>${gb}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${grid.map((row, r) => `
              <tr>
                <th>${g1[r]}</th>
                ${row.map((cell) => `
                  <td class="punnett-cell" title="${cell.pheno}">
                    <div style="font-family:var(--font-mono);font-weight:700;font-size:${dihybrid ? '12.5px' : '15px'};color:${phenoColor(cell.pheno)}">${cell.geno}</div>
                    <div style="font-size:${dihybrid ? '9.5px' : '10.5px'};color:var(--text-muted);margin-top:2px">${cell.pheno.split(' (')[0]}</div>
                  </td>
                `).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      // Phenotype chart
      const phenoItems = Object.entries(phenoCounts).map(([label, cnt]) => ({
        label: label.split(' (')[0],
        value: (cnt / total) * 100,
        color: phenoColor(label)
      }));
      container.querySelector('#gen-chart').innerHTML = ScienceLab.ui.barChartSVG(phenoItems, {
        width: 640, height: 145, maxVal: 100, format: (v) => v.toFixed(1) + '%'
      });

      // Ratios card
      container.querySelector('#gen-ratios').innerHTML = `
        <div style="font-size:12px;font-weight:700;color:var(--biology);text-transform:uppercase;margin-bottom:8px">Tỷ lệ phân li đời con (F₁)</div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px">Tỷ lệ Kiểu gen:</div>
        <div style="font-family:var(--font-mono);font-size:12.5px;margin-bottom:10px;color:var(--text-primary)">
          ${Object.entries(genoCounts).map(([k, v]) => `${v}/${total} ${k}`).join('  :  ')}
        </div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px">Tỷ lệ Kiểu hình:</div>
        <div style="font-size:12.5px;display:flex;flex-direction:column;gap:4px">
          ${Object.entries(phenoCounts).map(([k, v]) => `<div style="display:flex;justify-content:space-between"><span style="color:${phenoColor(k)}">● ${k}</span><strong style="font-family:var(--font-mono)">${v}/${total} (${((v / total) * 100).toFixed(2)}%)</strong></div>`).join('')}
        </div>
      `;

      container.querySelector('#gen-legend').innerHTML = dihybrid
        ? `<div class="sci-info" style="border-color:var(--biology-border)"><strong>Quy ước gen (Đậu Hà Lan):</strong><br/>A: Hạt vàng &gt; a: Hạt xanh<br/>B: Vỏ trơn &gt; b: Vỏ nhăn<br/><em>(Hai cặp gene phân li độc lập)</em></div>`
        : `<div class="sci-info" style="border-color:var(--biology-border)"><strong>Quy ước gen (Hoa đậu):</strong><br/>A: Hoa đỏ (trội hoàn toàn)<br/>a: Hoa trắng (lặn)</div>`;

      // Monte Carlo simulation box
      const simEl = container.querySelector('#gen-sim-box');
      if (simResult) {
        simEl.innerHTML = `
          <div class="mission-box completed">
            <strong>🎲 Kết quả thực nghiệm ngẫu nhiên (N = 1000 cá thể con):</strong><br/>
            <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-family:var(--font-mono);font-size:12px">
              ${Object.entries(simResult).map(([k, v]) => `<span style="color:${phenoColor(k)}">${k.split(' (')[0]}: <strong>${v}</strong> (${(v / 10).toFixed(1)}%)</span>`).join('')}
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px">So sánh với tỷ lệ lý thuyết Mendel phía trên — khi N lớn, tần suất thực nghiệm tiệm cận sát xác suất lý thuyết!</div>
          </div>
        `;
      } else {
        simEl.innerHTML = '';
      }

      ScienceLab.app.setLiveContext({
        route: 'biology', subject: 'biology', simName: `Di truyền Mendel (${p1} × ${p2})`,
        summary: `Phép lai ${dihybrid ? '2 cặp' : '1 cặp'} tính trạng cho ${Object.keys(phenoCounts).length} kiểu hình.`,
        params: { P: `${p1} × ${p2}`, 'Số tổ hợp': total }
      });
    }

    container.querySelectorAll('#gen-tabs .chip').forEach((b) => {
      b.onclick = () => {
        dihybrid = b.dataset.d === '1';
        p1 = dihybrid ? 'AaBb' : 'Aa';
        p2 = dihybrid ? 'AaBb' : 'Aa';
        simResult = null;
        container.querySelectorAll('#gen-tabs .chip').forEach((x) => {
          const act = x === b; x.classList.toggle('active', act); x.classList.toggle('bio', act);
        });
        populateSelectors(); render();
      };
    });
    container.querySelector('#gen-p1').onchange = (e) => { p1 = e.target.value; simResult = null; render(); };
    container.querySelector('#gen-p2').onchange = (e) => { p2 = e.target.value; simResult = null; render(); };
    container.querySelector('#gen-sim-1000').onclick = () => {
      const g1 = gametesOf(p1, dihybrid);
      const g2 = gametesOf(p2, dihybrid);
      simResult = {};
      for (let i = 0; i < 1000; i++) {
        const ga = g1[Math.floor(Math.random() * g1.length)];
        const gb = g2[Math.floor(Math.random() * g2.length)];
        const ph = phenotypeOf(combine(ga, gb, dihybrid), dihybrid);
        simResult[ph] = (simResult[ph] || 0) + 1;
      }
      render();
      ScienceLab.ui.toast('Đã mô phỏng ngẫu nhiên 1000 cá thể con F₁!');
    };
    container.querySelector('#gen-save').onclick = () => {
      ScienceLab.ui.openSaveNotebookModal({
        title: `Phép lai Mendel: ${p1} × ${p2}`, subject: 'biology', labId: 'genetics',
        params: { 'P₁': p1, 'P₂': p2, 'Loại': dihybrid ? '2 cặp' : '1 cặp' },
        results: { 'Số tổ hợp': gametesOf(p1, dihybrid).length * gametesOf(p2, dihybrid).length }
      });
    };
    container.querySelector('#gen-ai').onclick = () => ScienceLab.aiDrawer.open('Giải thích cách xác định giao tử và tỷ lệ phân li của phép lai hiện tại giúp mình!');

    populateSelectors();
    render();
    return () => {};
  }

  return { mount };
})();
