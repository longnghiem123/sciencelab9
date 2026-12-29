// ScienceLab 9 – Physics: Optics Lab (Reflection, Refraction, Convex/Concave Lens, Prism Dispersion)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.optics = (function () {
  function drawArrow(ctx, x1, y1, x2, y2, color, lw) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw || 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const hl = 10;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(ang - 0.36), y2 - hl * Math.sin(ang - 0.36));
    ctx.lineTo(x2 - hl * Math.cos(ang + 0.36), y2 - hl * Math.sin(ang + 0.36));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function mount(container, initialMode) {
    let mode = initialMode || 'reflection';
    const state = {
      angleInc: 40,
      n1: 1.0,
      n2: 1.5,
      fConvex: 12,
      dConvex: 28,
      hObj: 5,
      fConcave: 12,
      dConcave: 22,
      prismAngle: 60,
      prismInc: 48
    };
    let animPhase = 0;
    let rafId = null;

    const SUB_TABS = [
      { id: 'reflection', label: 'Phản xạ' },
      { id: 'refraction', label: 'Khúc xạ (Snell)' },
      { id: 'convex', label: 'Thấu kính hội tụ' },
      { id: 'concave', label: 'Thấu kính phân kỳ' },
      { id: 'prism', label: 'Tán sắc lăng kính' }
    ];

    container.innerHTML = `
      <div class="chip-row" id="opt-tabs" style="margin-bottom:14px">
        ${SUB_TABS.map((t) => `<button class="chip ${t.id === mode ? 'active' : ''}" data-m="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-physics">Quang học</span>
              <span id="opt-title">Phản xạ ánh sáng</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm" id="opt-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
              <button class="btn btn-sm btn-ai" id="opt-ai">${ScienceLab.ui.icon('spark')} Hỏi AI</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0">
            <canvas id="opt-canvas" width="760" height="430" style="cursor:crosshair"></canvas>
          </div>
          <div class="canvas-footer">
            <span id="opt-hint" style="font-size:12px;color:var(--text-muted)">Kéo trực tiếp trên mô phỏng hoặc dùng thanh trượt để thay đổi thông số.</span>
            <button class="btn btn-sm" id="opt-lesson">Xem bài học lý thuyết →</button>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--physics);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">Thông số điều khiển</div>
            <div id="opt-controls" style="display:flex;flex-direction:column;gap:12px"></div>
          </div>
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Kết quả đo &amp; Phân tích</div>
            <div id="opt-metrics" class="metric-grid"></div>
            <div id="opt-formula" class="formula-box" style="margin-top:10px"></div>
            <div id="opt-explain" class="sci-info" style="margin-top:10px"></div>
          </div>
          <div id="opt-mission" class="mission-box"></div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span id="opt-assumption">Mô hình quang hình học lý tưởng: bỏ qua tán xạ, hấp thụ và sai sắc (trừ mô phỏng tán sắc).</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#opt-canvas');
    const ctx = canvas.getContext('2d');
    const controlsEl = container.querySelector('#opt-controls');
    const metricsEl = container.querySelector('#opt-metrics');
    const formulaEl = container.querySelector('#opt-formula');
    const explainEl = container.querySelector('#opt-explain');
    const missionEl = container.querySelector('#opt-mission');
    const titleEl = container.querySelector('#opt-title');

    let lastSnapshot = { title: '', params: {}, results: {} };

    function renderControls() {
      const slider = (id, label, min, max, step, val, unit) => `
        <div class="control-group">
          <div class="control-label"><span>${label}</span><span class="control-val" id="val-${id}">${val}${unit}</span></div>
          <input type="range" id="ctrl-${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
        </div>
      `;
      if (mode === 'reflection') {
        titleEl.textContent = 'Phản xạ ánh sáng (Reflection)';
        controlsEl.innerHTML = slider('angleInc', 'Góc tới (i)', 0, 82, 1, state.angleInc, '°');
      } else if (mode === 'refraction') {
        titleEl.textContent = 'Khúc xạ ánh sáng (Snell\'s Law)';
        controlsEl.innerHTML = `
          ${slider('angleInc', 'Góc tới (i)', 0, 85, 1, state.angleInc, '°')}
          ${slider('n1', 'Chiết suất môi trường 1 (n₁)', 1.0, 2.42, 0.01, state.n1, '')}
          ${slider('n2', 'Chiết suất môi trường 2 (n₂)', 1.0, 2.42, 0.01, state.n2, '')}
          <div class="chip-row">
            <button class="chip" data-preset="1,1.33">Không khí → Nước</button>
            <button class="chip" data-preset="1,1.5">Không khí → Thủy tinh</button>
            <button class="chip" data-preset="1.5,1">Thủy tinh → Không khí</button>
            <button class="chip" data-preset="1.33,1">Nước → Không khí</button>
          </div>
        `;
        controlsEl.querySelectorAll('[data-preset]').forEach((b) => {
          b.onclick = () => {
            const [a, c] = b.dataset.preset.split(',').map(Number);
            state.n1 = a; state.n2 = c;
            renderControls(); updateReadouts();
          };
        });
      } else if (mode === 'convex') {
        titleEl.textContent = 'Thấu kính hội tụ (Converging Lens)';
        controlsEl.innerHTML = `
          ${slider('dConvex', 'Khoảng cách vật (d)', 4, 48, 0.5, state.dConvex, ' cm')}
          ${slider('fConvex', 'Tiêu cự (f)', 6, 22, 0.5, state.fConvex, ' cm')}
          ${slider('hObj', 'Chiều cao vật (h)', 2, 8, 0.5, state.hObj, ' cm')}
          <div class="chip-row">
            <button class="chip" data-d="${(state.fConvex * 2.6).toFixed(1)}">d &gt; 2f</button>
            <button class="chip" data-d="${(state.fConvex * 1.45).toFixed(1)}">f &lt; d &lt; 2f</button>
            <button class="chip" data-d="${(state.fConvex * 0.6).toFixed(1)}">d &lt; f (Ảnh ảo)</button>
          </div>
        `;
        controlsEl.querySelectorAll('[data-d]').forEach((b) => {
          b.onclick = () => { state.dConvex = Number(b.dataset.d); renderControls(); updateReadouts(); };
        });
      } else if (mode === 'concave') {
        titleEl.textContent = 'Thấu kính phân kỳ (Diverging Lens)';
        controlsEl.innerHTML = `
          ${slider('dConcave', 'Khoảng cách vật (d)', 4, 45, 0.5, state.dConcave, ' cm')}
          ${slider('fConcave', 'Độ lớn tiêu cự (|f|)', 6, 22, 0.5, state.fConcave, ' cm')}
          ${slider('hObj', 'Chiều cao vật (h)', 2, 8, 0.5, state.hObj, ' cm')}
        `;
      } else {
        titleEl.textContent = 'Tán sắc ánh sáng qua lăng kính (Prism)';
        controlsEl.innerHTML = `
          ${slider('prismAngle', 'Góc chiết quang (A)', 35, 72, 1, state.prismAngle, '°')}
          ${slider('prismInc', 'Góc tới mặt bên (i₁)', 28, 75, 1, state.prismInc, '°')}
        `;
      }

      controlsEl.querySelectorAll('input[type="range"]').forEach((inp) => {
        const key = inp.id.replace('ctrl-', '');
        inp.addEventListener('input', () => {
          state[key] = Number(inp.value);
          const unit = key.includes('angle') || key.includes('Angle') || key.includes('Inc') ? '°' : key.startsWith('n') ? '' : ' cm';
          const lbl = document.getElementById('val-' + key);
          if (lbl) lbl.textContent = state[key] + unit;
          updateReadouts();
        });
      });
    }

    function computeOptics() {
      if (mode === 'reflection') {
        return {
          i: state.angleInc,
          r: state.angleInc,
          glance: 90 - state.angleInc
        };
      }
      if (mode === 'refraction') {
        const sinI = Math.sin(state.angleInc * Math.PI / 180);
        const sinR = (state.n1 / state.n2) * sinI;
        const tir = sinR >= 1;
        const r = tir ? null : Math.asin(Math.max(-1, Math.min(1, sinR))) * 180 / Math.PI;
        const crit = state.n1 > state.n2 ? Math.asin(state.n2 / state.n1) * 180 / Math.PI : null;
        return { i: state.angleInc, r, tir, crit };
      }
      if (mode === 'convex') {
        const f = state.fConvex, d = state.dConvex;
        if (Math.abs(d - f) < 0.25) return { atFocus: true, f, d };
        const dp = (f * d) / (d - f);
        const k = -dp / d;
        const hp = k * state.hObj;
        return { f, d, dp, k, hp, isReal: dp > 0 };
      }
      if (mode === 'concave') {
        const f = -state.fConcave, d = state.dConcave;
        const dp = (f * d) / (d - f);
        const k = -dp / d;
        const hp = k * state.hObj;
        return { f, d, dp, k, hp, isReal: false };
      }
      return { A: state.prismAngle, i1: state.prismInc };
    }

    function updateReadouts() {
      const res = computeOptics();
      if (mode === 'reflection') {
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Góc tới (i)</div><div class="metric-value" style="color:var(--physics)">${res.i.toFixed(0)}°</div></div>
          <div class="metric-box"><div class="metric-label">Góc phản xạ (i')</div><div class="metric-value" style="color:var(--amber)">${res.r.toFixed(0)}°</div></div>
          <div class="metric-box"><div class="metric-label">Góc hợp mặt gương</div><div class="metric-value">${res.glance.toFixed(0)}°</div></div>
          <div class="metric-box"><div class="metric-label">Góc lệch tia sáng</div><div class="metric-value">${(180 - 2 * res.i).toFixed(0)}°</div></div>
        `;
        formulaEl.textContent = "Định luật phản xạ:  i' = i";
        explainEl.innerHTML = `Tia tới và tia phản xạ đối xứng qua <strong>pháp tuyến N</strong>. Góc giữa tia tới và mặt gương là <strong>${res.glance}°</strong>.`;
        const ok = res.i === 55;
        missionEl.className = 'mission-box' + (ok ? ' completed' : '');
        missionEl.innerHTML = `<strong>${ok ? '✅ Hoàn thành nhiệm vụ!' : '🎯 Nhiệm vụ thí nghiệm:'}</strong> Điều chỉnh góc tới sao cho tia tới hợp với mặt gương góc 35° (i = 55°).`;
        lastSnapshot = { title: 'Phản xạ ánh sáng', params: { 'Góc tới i': res.i + '°' }, results: { 'Góc phản xạ i\'': res.r + '°', 'Góc hợp gương': res.glance + '°' } };
      } else if (mode === 'refraction') {
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Góc tới (i)</div><div class="metric-value" style="color:var(--physics)">${res.i.toFixed(0)}°</div></div>
          <div class="metric-box"><div class="metric-label">Góc khúc xạ (r)</div><div class="metric-value" style="color:${res.tir ? 'var(--rose)' : 'var(--chemistry)'}">${res.tir ? 'PXTP!' : res.r.toFixed(1) + '°'}</div></div>
          <div class="metric-box"><div class="metric-label">Tỉ số n₁ / n₂</div><div class="metric-value">${(state.n1 / state.n2).toFixed(2)}</div></div>
          <div class="metric-box"><div class="metric-label">Góc giới hạn i_gh</div><div class="metric-value">${res.crit ? res.crit.toFixed(1) + '°' : 'Không có'}</div></div>
        `;
        formulaEl.textContent = 'n₁ · sin(i) = n₂ · sin(r)';
        explainEl.innerHTML = res.tir
          ? `<strong style="color:var(--rose)">Phản xạ toàn phần xảy ra!</strong> Vì n₁ > n₂ và góc tới i (${res.i}°) ≥ i_gh (${res.crit.toFixed(1)}°), toàn bộ ánh sáng bị phản xạ ngược lại môi trường 1.`
          : state.n1 < state.n2
            ? `Ánh sáng truyền vào môi trường chiết quang hơn (n₂ > n₁) nên tia khúc xạ <strong>bị lệch gần pháp tuyến hơn</strong> (r < i).`
            : `Ánh sáng truyền vào môi trường chiết quang kém hơn (n₂ < n₁) nên tia khúc xạ <strong>lệch xa pháp tuyến hơn</strong> (r > i).`;
        const ok = !!res.tir;
        missionEl.className = 'mission-box' + (ok ? ' completed' : '');
        missionEl.innerHTML = `<strong>${ok ? '✅ Đã tạo Phản xạ toàn phần!' : '🎯 Nhiệm vụ thí nghiệm:'}</strong> Chọn môi trường Thủy tinh → Không khí và tăng góc tới i để gây hiện tượng <strong>phản xạ toàn phần</strong>.`;
        lastSnapshot = { title: 'Khúc xạ ánh sáng (Snell)', params: { 'i': res.i + '°', 'n₁': state.n1, 'n₂': state.n2 }, results: { 'r': res.tir ? 'Phản xạ toàn phần' : res.r.toFixed(1) + '°' } };
      } else if (mode === 'convex') {
        if (res.atFocus) {
          metricsEl.innerHTML = `<div class="metric-box" style="grid-column:1/-1"><div class="metric-label">Vị trí ảnh</div><div class="metric-value" style="color:var(--amber)">Ở vô cực (d' → ∞)</div></div>`;
          explainEl.innerHTML = `Vật đặt đúng tại tiêu điểm <strong>F (d = f)</strong>: chùm tia ló song song nhau nên ảnh ở vô cực.`;
          lastSnapshot = { title: 'Thấu kính hội tụ', params: { d: state.dConvex + ' cm', f: state.fConvex + ' cm' }, results: { 'Ảnh': 'Ở vô cực' } };
        } else {
          const nature = res.isReal ? 'Ảnh thật, ngược chiều' : 'Ảnh ảo, cùng chiều';
          const size = Math.abs(Math.abs(res.k) - 1) < 0.05 ? 'bằng vật' : Math.abs(res.k) > 1 ? 'lớn hơn vật' : 'nhỏ hơn vật';
          metricsEl.innerHTML = `
            <div class="metric-box"><div class="metric-label">Vị trí ảnh (d')</div><div class="metric-value" style="color:${res.isReal ? 'var(--chemistry)' : 'var(--biology)'}">${res.dp.toFixed(1)} cm</div></div>
            <div class="metric-box"><div class="metric-label">Độ phóng đại (k)</div><div class="metric-value">${res.k.toFixed(2)}</div></div>
            <div class="metric-box"><div class="metric-label">Chiều cao ảnh (h')</div><div class="metric-value">${Math.abs(res.hp).toFixed(1)} cm</div></div>
            <div class="metric-box"><div class="metric-label">Loại ảnh</div><div class="metric-value" style="font-size:12.5px">${res.isReal ? 'Ảnh thật' : 'Ảnh ảo'}</div></div>
          `;
          explainEl.innerHTML = `<strong>Tính chất ảnh:</strong> ${nature}, ${size}. ${!res.isReal ? 'Ứng dụng: kính lúp quan sát vật nhỏ.' : ''}`;
          const ok = !res.isReal && Math.abs(res.k) >= 2;
          missionEl.className = 'mission-box' + (ok ? ' completed' : '');
          missionEl.innerHTML = `<strong>${ok ? '✅ Tuyệt vời! Đã tạo ảnh ảo phóng đại ≥ 2×' : '🎯 Nhiệm vụ thí nghiệm:'}</strong> Kéo vật vào trong khoảng tiêu cự OF để tạo <strong>ảnh ảo lớn gấp ít nhất 2 lần vật</strong>.`;
          lastSnapshot = { title: 'Thấu kính hội tụ', params: { d: state.dConvex + ' cm', f: state.fConvex + ' cm', h: state.hObj + ' cm' }, results: { "d'": res.dp.toFixed(1) + ' cm', k: res.k.toFixed(2), 'Loại': nature + ', ' + size } };
        }
        formulaEl.textContent = "1/f = 1/d + 1/d'   |   k = -d'/d";
      } else if (mode === 'concave') {
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Vị trí ảnh (d')</div><div class="metric-value" style="color:var(--biology)">${res.dp.toFixed(1)} cm</div></div>
          <div class="metric-box"><div class="metric-label">Độ phóng đại (k)</div><div class="metric-value">${res.k.toFixed(2)}</div></div>
          <div class="metric-box"><div class="metric-label">Chiều cao ảnh (h')</div><div class="metric-value">${Math.abs(res.hp).toFixed(1)} cm</div></div>
          <div class="metric-box"><div class="metric-label">Loại ảnh</div><div class="metric-value" style="font-size:12.5px">Ảnh ảo</div></div>
        `;
        formulaEl.textContent = "f < 0  |  1/f = 1/d + 1/d'  |  |d'| < |f|";
        explainEl.innerHTML = `Thấu kính phân kỳ <strong>luôn tạo ảnh ảo, cùng chiều, nhỏ hơn vật</strong> và nằm trong khoảng tiêu cự OF (ứng dụng làm kính chữa cận thị).`;
        missionEl.className = 'mission-box completed';
        missionEl.innerHTML = `<strong>🔬 Khám phá:</strong> Thử kéo vật đi rất xa rồi lại gần thấu kính — ảnh có bao giờ vượt qua tiêu điểm F không?`;
        lastSnapshot = { title: 'Thấu kính phân kỳ', params: { d: state.dConcave + ' cm', f: '-' + state.fConcave + ' cm' }, results: { "d'": res.dp.toFixed(1) + ' cm', k: res.k.toFixed(2) } };
      } else {
        const colors = [
          { name: 'Đỏ', n: 1.512 }, { name: 'Cam', n: 1.520 }, { name: 'Vàng', n: 1.528 },
          { name: 'Lục', n: 1.540 }, { name: 'Lam', n: 1.554 }, { name: 'Chàm', n: 1.566 }, { name: 'Tím', n: 1.578 }
        ];
        const calcD = (n) => {
          const i1 = state.prismInc * Math.PI / 180;
          const A = state.prismAngle * Math.PI / 180;
          const sinr1 = Math.sin(i1) / n;
          if (Math.abs(sinr1) >= 1) return null;
          const r1 = Math.asin(sinr1);
          const r2 = A - r1;
          const sini2 = n * Math.sin(r2);
          if (Math.abs(sini2) >= 1) return null;
          const i2 = Math.asin(sini2);
          return (i1 + i2 - A) * 180 / Math.PI;
        };
        const dRed = calcD(colors[0].n);
        const dViolet = calcD(colors[6].n);
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Góc lệch tia Đỏ</div><div class="metric-value" style="color:#fb7185">${dRed != null ? dRed.toFixed(1) + '°' : 'PXTP'}</div></div>
          <div class="metric-box"><div class="metric-label">Góc lệch tia Tím</div><div class="metric-value" style="color:#a78bfa">${dViolet != null ? dViolet.toFixed(1) + '°' : 'PXTP'}</div></div>
          <div class="metric-box"><div class="metric-label">Độ rộng góc phổ</div><div class="metric-value">${dRed != null && dViolet != null ? (dViolet - dRed).toFixed(1) + '°' : '—'}</div></div>
          <div class="metric-box"><div class="metric-label">Thứ tự lệch</div><div class="metric-value" style="font-size:12px">Đỏ &lt; Tím</div></div>
        `;
        formulaEl.textContent = 'D = i₁ + i₂ - A   (n_tím > n_đỏ)';
        explainEl.innerHTML = `Ánh sáng trắng gồm vô số ánh sáng đơn sắc. Chiết suất thủy tinh với tia <strong>Tím</strong> lớn hơn tia <strong>Đỏ</strong> nên tia tím bị lệch về phía đáy lăng kính nhiều nhất.`;
        missionEl.className = 'mission-box' + (state.prismAngle >= 65 ? ' completed' : '');
        missionEl.innerHTML = `<strong>🎯 Nhiệm vụ:</strong> Tăng góc chiết quang A ≥ 65° để quan sát độ tán sắc giữa tia Đỏ và Tím mở rộng ra.`;
        lastSnapshot = { title: 'Tán sắc lăng kính', params: { A: state.prismAngle + '°', i1: state.prismInc + '°' }, results: { 'D_đỏ': dRed != null ? dRed.toFixed(1) + '°' : 'PXTP', 'D_tím': dViolet != null ? dViolet.toFixed(1) + '°' : 'PXTP' } };
      }

      ScienceLab.app.setLiveContext({
        route: 'physics',
        subject: 'physics',
        simName: titleEl.textContent,
        summary: explainEl.textContent,
        params: { ...lastSnapshot.params, ...lastSnapshot.results }
      });
    }

    function drawFrame() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      animPhase = (animPhase + 0.04) % (Math.PI * 2);

      if (mode === 'reflection') {
        const cx = w / 2, cy = h * 0.68, len = 250;
        // Mirror surface
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.fillRect(cx - 260, cy, 520, 14);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 260, cy); ctx.lineTo(cx + 260, cy); ctx.stroke();
        // Hatch lines under mirror
        ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 1.5;
        for (let x = cx - 250; x <= cx + 250; x += 18) {
          ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x - 10, cy + 12); ctx.stroke();
        }
        // Normal
        ctx.save(); ctx.setLineDash([7, 6]);
        ctx.strokeStyle = 'rgba(203,213,225,0.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(cx, cy - 230); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#cbd5e1'; ctx.font = '600 12px "Be Vietnam Pro"';
        ctx.fillText('Pháp tuyến (N)', cx + 8, cy - 216);

        const rad = state.angleInc * Math.PI / 180;
        const sx = cx - Math.sin(rad) * len, sy = cy - Math.cos(rad) * len;
        const rx = cx + Math.sin(rad) * len, ry = cy - Math.cos(rad) * len;

        // Angle arcs
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 54, -Math.PI / 2 - rad, -Math.PI / 2); ctx.stroke();
        ctx.strokeStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(cx, cy, 66, -Math.PI / 2, -Math.PI / 2 + rad); ctx.stroke();

        // Rays with glow
        drawArrow(ctx, sx, sy, cx, cy, '#38bdf8', 3.5);
        drawArrow(ctx, cx, cy, rx, ry, '#fbbf24', 3.5);

        // Moving photons
        const p = (animPhase / (Math.PI * 2));
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.arc(sx + (cx - sx) * p, sy + (cy - sy) * p, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.arc(cx + (rx - cx) * p, cy + (ry - cy) * p, 4.5, 0, Math.PI * 2); ctx.fill();

        // Laser pointer source
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.PI / 2 - rad);
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.fillRect(-12, -8, 28, 16); ctx.strokeRect(-12, -8, 28, 16);
        ctx.restore();

        // Labels
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillStyle = '#38bdf8'; ctx.fillText(`i = ${state.angleInc}°`, cx - 64, cy - 72);
        ctx.fillStyle = '#fbbf24'; ctx.fillText(`i' = ${state.angleInc}°`, cx + 18, cy - 78);
        ctx.fillStyle = '#94a3b8'; ctx.font = '600 12px "Be Vietnam Pro"';
        ctx.fillText('Tia tới', sx - 20, sy - 16);
        ctx.fillText('Tia phản xạ', rx - 24, ry - 16);
        ctx.fillText('Gương phẳng', cx - 44, cy + 36);
      } else if (mode === 'refraction') {
        const cx = w / 2, cy = h / 2, len = 195;
        // Medium 1 & 2 shading
        ctx.fillStyle = state.n1 > 1.05 ? `rgba(56,189,248,${Math.min(0.26, (state.n1 - 1) * 0.2)})` : 'rgba(15,23,42,0.25)';
        ctx.fillRect(0, 0, w, cy);
        ctx.fillStyle = state.n2 > 1.05 ? `rgba(52,211,153,${Math.min(0.28, (state.n2 - 1) * 0.22)})` : 'rgba(15,23,42,0.25)';
        ctx.fillRect(0, cy, w, cy);
        // Interface
        ctx.strokeStyle = 'rgba(226,232,240,0.65)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
        // Normal
        ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(203,213,225,0.5)';
        ctx.beginPath(); ctx.moveTo(cx, 22); ctx.lineTo(cx, h - 22); ctx.stroke(); ctx.restore();

        ctx.fillStyle = '#cbd5e1'; ctx.font = '600 12px "Be Vietnam Pro"';
        ctx.fillText(`Môi trường 1: n₁ = ${state.n1.toFixed(2)}`, 18, 28);
        ctx.fillText(`Môi trường 2: n₂ = ${state.n2.toFixed(2)}`, 18, cy + 28);

        const res = computeOptics();
        const radI = state.angleInc * Math.PI / 180;
        const sx = cx - Math.sin(radI) * len, sy = cy - Math.cos(radI) * len;
        drawArrow(ctx, sx, sy, cx, cy, '#38bdf8', 3.5);

        // Partial reflection ray
        const rfx = cx + Math.sin(radI) * len, rfy = cy - Math.cos(radI) * len;
        ctx.save(); ctx.globalAlpha = res.tir ? 1 : 0.28;
        drawArrow(ctx, cx, cy, rfx, rfy, res.tir ? '#fb7185' : '#94a3b8', res.tir ? 3.5 : 2);
        ctx.restore();

        if (!res.tir) {
          const radR = res.r * Math.PI / 180;
          const ex = cx + Math.sin(radR) * len, ey = cy + Math.cos(radR) * len;
          drawArrow(ctx, cx, cy, ex, ey, '#34d399', 3.5);
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, 48, Math.PI / 2 - radR, Math.PI / 2); ctx.stroke();
          ctx.fillStyle = '#34d399'; ctx.font = '700 13px "JetBrains Mono", monospace';
          ctx.fillText(`r = ${res.r.toFixed(1)}°`, cx + 14, cy + 72);
        } else {
          ctx.fillStyle = '#fb7185'; ctx.font = '700 14px "Be Vietnam Pro"';
          ctx.fillText('PHẢN XẠ TOÀN PHẦN (TIR)!', cx - 98, cy + 56);
        }

        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 48, -Math.PI / 2 - radI, -Math.PI / 2); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText(`i = ${state.angleInc}°`, cx - 64, cy - 60);
      } else if (mode === 'convex' || mode === 'concave') {
        const isConvex = mode === 'convex';
        const ox = w / 2, oy = h / 2 + 12;
        const pxPerCm = 7.2;
        const fMag = isConvex ? state.fConvex : state.fConcave;
        const d = isConvex ? state.dConvex : state.dConcave;
        const hObjPx = state.hObj * 14;
        const fPx = fMag * pxPerCm;

        // Principal axis
        ctx.strokeStyle = 'rgba(203,213,225,0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(20, oy); ctx.lineTo(w - 20, oy); ctx.stroke();

        // Lens symbol
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ox, oy - 165); ctx.lineTo(ox, oy + 165); ctx.stroke();
        if (isConvex) {
          ctx.beginPath(); ctx.moveTo(ox - 10, oy - 150); ctx.lineTo(ox, oy - 165); ctx.lineTo(ox + 10, oy - 150); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ox - 10, oy + 150); ctx.lineTo(ox, oy + 165); ctx.lineTo(ox + 10, oy + 150); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(ox - 11, oy - 172); ctx.lineTo(ox, oy - 158); ctx.lineTo(ox + 11, oy - 172); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ox - 11, oy + 172); ctx.lineTo(ox, oy + 158); ctx.lineTo(ox + 11, oy + 172); ctx.stroke();
        }

        // Focal markers F, F', 2F, 2F'
        const marks = [
          { x: ox - fPx, lbl: isConvex ? 'F' : "F'" },
          { x: ox + fPx, lbl: isConvex ? "F'" : 'F' },
          { x: ox - 2 * fPx, lbl: '2F' },
          { x: ox + 2 * fPx, lbl: "2F'" }
        ];
        marks.forEach((m) => {
          if (m.x < 16 || m.x > w - 16) return;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(m.x, oy, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#94a3b8'; ctx.font = '600 11.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center'; ctx.fillText(m.lbl, m.x, oy + 20);
        });
        ctx.textAlign = 'left';
        ctx.fillStyle = '#cbd5e1'; ctx.fillText('O', ox + 6, oy + 16);

        // Object AB
        const ax = ox - d * pxPerCm, ay = oy - hObjPx;
        drawArrow(ctx, ax, oy, ax, ay, '#34d399', 4);
        ctx.fillStyle = '#34d399'; ctx.font = '700 13px "Be Vietnam Pro"';
        ctx.fillText('B', ax - 14, ay - 6); ctx.fillText('A', ax - 14, oy + 16);

        const res = computeOptics();

        if (isConvex) {
          // Ray 1: parallel to axis -> passes through F'
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ox, ay); ctx.stroke();
          const slope1 = (oy - ay) / fPx;
          ctx.beginPath(); ctx.moveTo(ox, ay); ctx.lineTo(w - 10, ay + slope1 * (w - 10 - ox)); ctx.stroke();

          // Ray 2: through optical center O -> straight
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
          const slope2 = (oy - ay) / (ox - ax);
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(w - 10, ay + slope2 * (w - 10 - ax)); ctx.stroke();

          if (!res.atFocus) {
            const ix = ox + res.dp * pxPerCm;
            const iy = oy - res.hp * 14;
            if (!res.isReal) {
              // Dashed virtual extensions backward
              ctx.save(); ctx.setLineDash([6, 5]);
              ctx.strokeStyle = 'rgba(251,191,36,0.75)';
              ctx.beginPath(); ctx.moveTo(ox, ay); ctx.lineTo(ix, iy); ctx.stroke();
              ctx.strokeStyle = 'rgba(56,189,248,0.75)';
              ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ix, iy); ctx.stroke();
              ctx.restore();
            }
            // Image arrow
            ctx.save();
            if (!res.isReal) ctx.setLineDash([5, 4]);
            drawArrow(ctx, ix, oy, ix, iy, res.isReal ? '#fb7185' : '#a78bfa', 3.6);
            ctx.restore();
            ctx.fillStyle = res.isReal ? '#fb7185' : '#a78bfa';
            ctx.font = '700 12.5px "Be Vietnam Pro"';
            ctx.fillText(res.isReal ? "Ảnh thật A'B'" : "Ảnh ảo A'B'", ix - 36, res.hp < 0 ? iy + 18 : iy - 12);
          }
        } else {
          // Diverging lens rays
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ox, ay); ctx.stroke();
          // Emerging ray appears to come from F' (left side)
          const slope1 = (ay - oy) / fPx;
          ctx.beginPath(); ctx.moveTo(ox, ay); ctx.lineTo(w - 10, ay + slope1 * (w - 10 - ox)); ctx.stroke();
          ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(251,191,36,0.75)';
          ctx.beginPath(); ctx.moveTo(ox, ay); ctx.lineTo(ox - fPx, oy); ctx.stroke(); ctx.restore();

          // Ray through O
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
          const slope2 = (oy - ay) / (ox - ax);
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(w - 10, ay + slope2 * (w - 10 - ax)); ctx.stroke();

          const ix = ox + res.dp * pxPerCm;
          const iy = oy - res.hp * 14;
          ctx.save(); ctx.setLineDash([5, 4]);
          drawArrow(ctx, ix, oy, ix, iy, '#a78bfa', 3.6);
          ctx.restore();
          ctx.fillStyle = '#a78bfa'; ctx.font = '700 12.5px "Be Vietnam Pro"';
          ctx.fillText("Ảnh ảo A'B'", ix - 30, iy - 12);
        }
      } else {
        // Prism dispersion
        const cx = w * 0.44, cy = h * 0.47;
        const side = 195;
        const halfA = (state.prismAngle / 2) * Math.PI / 180;
        const top = { x: cx, y: cy - 118 };
        const baseY = top.y + side * Math.cos(halfA);
        const halfW = side * Math.sin(halfA);
        const left = { x: cx - halfW, y: baseY };
        const right = { x: cx + halfW, y: baseY };

        // Glass prism fill
        const pGrad = ctx.createLinearGradient(left.x, top.y, right.x, baseY);
        pGrad.addColorStop(0, 'rgba(125,211,252,0.16)');
        pGrad.addColorStop(0.5, 'rgba(186,230,253,0.09)');
        pGrad.addColorStop(1, 'rgba(167,139,250,0.15)');
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = 'rgba(186,230,253,0.75)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(right.x, right.y); ctx.lineTo(left.x, left.y); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Exact 2D vector Snell's law prism dispersion
        const entryT = 0.54;
        const ex = top.x + (left.x - top.x) * entryT;
        const ey = top.y + (left.y - top.y) * entryT;

        // Edge tangent vectors (pointing downward along each side from apex)
        const lLen = Math.hypot(left.x - top.x, left.y - top.y);
        const ltx = (left.x - top.x) / lLen, lty = (left.y - top.y) / lLen;
        // True outward normal on left face points UP-LEFT
        const ln1x = lty, ln1y = -ltx; // (-0.87, -0.5)
        // Check outward sign (must have negative x)
        const n1x = ln1x < 0 ? ln1x : -ln1x;
        const n1y = ln1x < 0 ? ln1y : -ln1y;

        // Incoming white light from lower-left hitting left face at angle i1 to normal
        const i1 = state.prismInc * Math.PI / 180;
        const n1Ang = Math.atan2(n1y, n1x);
        // Ray arrives from below normal (ccw on left side) -> source direction = n1Ang - i1
        const srcAng = n1Ang - i1;
        const sx = ex + Math.cos(srcAng) * 230;
        const sy = ey + Math.sin(srcAng) * 230;
        const dInX = (ex - sx) / 230;
        const dInY = (ey - sy) / 230;

        // Draw incoming normal (dashed)
        ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(203,213,225,0.45)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ex - n1x * 45, ey - n1y * 45); ctx.lineTo(ex + n1x * 55, ey + n1y * 55); ctx.stroke();
        ctx.restore();

        // Incoming white light beam
        ctx.save();
        ctx.shadowColor = 'rgba(255,255,255,0.65)'; ctx.shadowBlur = 12;
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '600 12px "Be Vietnam Pro"';
        ctx.fillText('Ánh sáng trắng', Math.max(14, (sx + ex) / 2 - 70), Math.max(24, Math.min(sy, ey) - 18));

        // Right face outward normal (points UP-RIGHT)
        const rLen = Math.hypot(right.x - top.x, right.y - top.y);
        const rtx = (right.x - top.x) / rLen, rty = (right.y - top.y) / rLen;
        const rn2x = -rty, rn2y = rtx;
        const n2x = rn2x > 0 ? rn2x : -rn2x;
        const n2y = rn2x > 0 ? rn2y : -rn2y;

        // Vector Snell helper: refract unit dir (ix,iy) across normal (nx,ny) with ratio eta = nA / nB
        const refractVec = (ix, iy, nx, ny, eta) => {
          // Ensure normal opposes incoming ray
          let nnx = nx, nny = ny;
          let cosi = -(nnx * ix + nny * iy);
          if (cosi < 0) { nnx = -nnx; nny = -nny; cosi = -cosi; }
          const k = 1 - eta * eta * (1 - cosi * cosi);
          if (k < 0) return null; // Total internal reflection
          const sqrtK = Math.sqrt(k);
          return { x: eta * ix + (eta * cosi - sqrtK) * nnx, y: eta * iy + (eta * cosi - sqrtK) * nny };
        };

        const spectrum = [
          { name: 'Đỏ', c: '#ef4444', n: 1.48 },
          { name: 'Cam', c: '#f97316', n: 1.505 },
          { name: 'Vàng', c: '#eab308', n: 1.53 },
          { name: 'Lục', c: '#22c55e', n: 1.558 },
          { name: 'Lam', c: '#0ea5e9', n: 1.588 },
          { name: 'Chàm', c: '#6366f1', n: 1.62 },
          { name: 'Tím', c: '#a855f7', n: 1.655 }
        ];

        const screenX = w - 68;
        ctx.fillStyle = 'rgba(226,232,240,0.18)';
        ctx.fillRect(screenX, 28, 10, h - 56);
        ctx.fillStyle = '#94a3b8'; ctx.font = '600 11px "Be Vietnam Pro"';
        ctx.fillText('Màn hứng', screenX - 24, 20);

        spectrum.forEach((sp) => {
          // First refraction: air (1.0) -> glass (sp.n)
          const r1 = refractVec(dInX, dInY, n1x, n1y, 1.0 / sp.n);
          if (!r1) return;
          // Intersect ray ex,ey + t*r1 with right edge (top -> right)
          const e2x = right.x - top.x, e2y = right.y - top.y;
          const det = r1.x * e2y - r1.y * e2x;
          if (Math.abs(det) < 1e-4) return;
          const t = ((top.x - ex) * e2y - (top.y - ey) * e2x) / det;
          if (t <= 0) return;
          const ox = ex + r1.x * t, oy = ey + r1.y * t;
          if (oy < top.y || oy > baseY + 2) return;

          ctx.strokeStyle = sp.c; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ox, oy); ctx.stroke();

          // Second refraction: glass (sp.n) -> air (1.0)
          const r2 = refractVec(r1.x, r1.y, n2x, n2y, sp.n / 1.0);
          if (!r2 || r2.x <= 0.05) return;
          const tScr = (screenX - ox) / r2.x;
          const fy = oy + r2.y * tScr;
          ctx.save();
          ctx.shadowColor = sp.c; ctx.shadowBlur = 8;
          ctx.strokeStyle = sp.c; ctx.lineWidth = 3.4;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(screenX, fy); ctx.stroke();
          ctx.fillStyle = sp.c;
          ctx.beginPath(); ctx.arc(screenX + 5, fy, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          if (sp.name === 'Đỏ' || sp.name === 'Tím') {
            ctx.fillStyle = sp.c; ctx.font = '700 11px "Be Vietnam Pro"';
            ctx.fillText(sp.name, screenX + 14, fy + 4);
          }
        });
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    // Drag interaction directly on canvas for reflection/refraction/lens
    let dragging = false;
    const handlePointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (canvas.width / rect.width);
      const py = (e.clientY - rect.top) * (canvas.height / rect.height);
      if (mode === 'reflection' || mode === 'refraction') {
        const cx = canvas.width / 2;
        const cy = mode === 'reflection' ? canvas.height * 0.68 : canvas.height / 2;
        const dx = cx - px;
        const dy = Math.max(12, cy - py);
        const ang = Math.max(0, Math.min(82, Math.round(Math.atan2(Math.abs(dx), dy) * 180 / Math.PI)));
        state.angleInc = ang;
        const inp = document.getElementById('ctrl-angleInc');
        const lbl = document.getElementById('val-angleInc');
        if (inp) inp.value = ang;
        if (lbl) lbl.textContent = ang + '°';
        updateReadouts();
      } else if (mode === 'convex' || mode === 'concave') {
        const ox = canvas.width / 2;
        const d = Math.max(4, Math.min(46, Math.round(((ox - px) / 7.2) * 2) / 2));
        if (mode === 'convex') {
          state.dConvex = d;
          const inp = document.getElementById('ctrl-dConvex');
          const lbl = document.getElementById('val-dConvex');
          if (inp) inp.value = d; if (lbl) lbl.textContent = d + ' cm';
        } else {
          state.dConcave = d;
          const inp = document.getElementById('ctrl-dConcave');
          const lbl = document.getElementById('val-dConcave');
          if (inp) inp.value = d; if (lbl) lbl.textContent = d + ' cm';
        }
        updateReadouts();
      }
    };
    canvas.addEventListener('mousedown', (e) => { dragging = true; handlePointer(e); });
    canvas.addEventListener('mousemove', (e) => { if (dragging) handlePointer(e); });
    window.addEventListener('mouseup', () => { dragging = false; });

    // Sub-tab switch
    container.querySelectorAll('#opt-tabs .chip').forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.m;
        container.querySelectorAll('#opt-tabs .chip').forEach((x) => x.classList.toggle('active', x === btn));
        renderControls();
        updateReadouts();
      };
    });

    container.querySelector('#opt-save').onclick = () => ScienceLab.ui.openSaveNotebookModal({ ...lastSnapshot, subject: 'physics', labId: 'optics-' + mode });
    container.querySelector('#opt-ai').onclick = () => ScienceLab.aiDrawer.open('Phân tích kết quả mô phỏng Quang học hiện tại giúp mình.');
    container.querySelector('#opt-lesson').onclick = () => ScienceLab.app.navigate('library', 'lesson-optics');

    renderControls();
    updateReadouts();
    drawFrame();

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  return { mount };
})();
