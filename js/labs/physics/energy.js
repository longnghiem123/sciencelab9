// ScienceLab 9 – Physics: Energy Lab (Kinetic, Potential, Conservation Track & Pendulum with Friction)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.energy = (function () {
  function mount(container) {
    let mode = 'conservation';
    const state = {
      mass: 2.0,
      velocity: 6.0,
      height: 8.0,
      gravity: 10,
      friction: 0.0,
      playing: true,
      // Conservation track physics (x normalized 0..1 along U-shaped ramp)
      x: 0.06,
      vx: 0,
      heat: 0,
      totalE: 0,
      // Pendulum
      theta: 0.9,
      omega: 0,
      // History for chart
      history: []
    };
    let rafId = null;
    let lastTs = 0;

    function rampHeight(x) {
      // Smooth U-shaped parabolic ramp: y in [0..1] * height
      const d = (x - 0.5) / 0.44;
      return Math.min(1, d * d) * state.height;
    }

    function rampSlope(x) {
      // dy/dx in meters per normalized x
      const d = (x - 0.5) / 0.44;
      return 2 * d * (1 / 0.44) * state.height;
    }

    function resetMotion() {
      state.x = 0.06;
      state.vx = 0;
      state.heat = 0;
      state.theta = 0.95;
      state.omega = 0;
      state.history = [];
      state.totalE = state.mass * state.gravity * rampHeight(state.x);
    }
    resetMotion();

    container.innerHTML = `
      <div class="chip-row" id="en-tabs" style="margin-bottom:14px">
        <button class="chip active" data-m="conservation">Chuyển hóa Cơ năng (Máng trượt)</button>
        <button class="chip" data-m="pendulum">Con lắc đơn</button>
        <button class="chip" data-m="kinetic">Động năng (Wđ = ½mv²)</button>
        <button class="chip" data-m="potential">Thế năng (Wt = mgh)</button>
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-physics">Năng lượng</span>
              <span id="en-title">Chuyển hóa Động năng ↔ Thế năng</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-primary" id="en-play">${ScienceLab.ui.icon('pause')} Tạm dừng</button>
              <button class="btn btn-sm" id="en-reset">${ScienceLab.ui.icon('reset')} Thả lại</button>
              <button class="btn btn-sm" id="en-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0">
            <canvas id="en-canvas" width="760" height="390"></canvas>
          </div>
          <div class="canvas-footer" style="display:block">
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px" id="en-chart-label">BIỂU ĐỒ NĂNG LƯỢNG TRỰC TIẾP (J)</div>
            <div id="en-chart"></div>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--physics);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">Thông số điều khiển</div>
            <div id="en-controls" style="display:flex;flex-direction:column;gap:12px"></div>
          </div>
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Giá trị tức thời</div>
            <div id="en-metrics" class="metric-grid"></div>
            <div id="en-formula" class="formula-box" style="margin-top:10px"></div>
          </div>
          <div class="mission-box" id="en-mission">
            <strong>🎯 Nhiệm vụ:</strong> Chạy máng trượt ở ma sát <code>0%</code> để kiểm chứng tổng cơ năng bảo toàn. Sau đó tăng ma sát lên <code>40%</code> để thấy nhiệt năng tăng dần!
          </div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span>Chọn g = 10 m/s² theo quy ước SGK KHTN 9 (hoặc 9.81 m/s² thực tế trên Trái Đất).</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#en-canvas');
    const ctx = canvas.getContext('2d');
    const controlsEl = container.querySelector('#en-controls');
    const metricsEl = container.querySelector('#en-metrics');
    const formulaEl = container.querySelector('#en-formula');
    const chartEl = container.querySelector('#en-chart');
    const titleEl = container.querySelector('#en-title');
    const playBtn = container.querySelector('#en-play');

    function slider(id, label, min, max, step, val, unit) {
      return `
        <div class="control-group">
          <div class="control-label"><span>${label}</span><span class="control-val" id="en-v-${id}">${val}${unit}</span></div>
          <input type="range" id="en-c-${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
        </div>
      `;
    }

    function renderControls() {
      if (mode === 'conservation' || mode === 'pendulum') {
        titleEl.textContent = mode === 'conservation' ? 'Chuyển hóa Cơ năng (Máng trượt)' : 'Con lắc đơn (Pendulum)';
        controlsEl.innerHTML =
          slider('mass', 'Khối lượng vật (m)', 0.5, 10, 0.5, state.mass, ' kg') +
          slider('height', 'Độ cao thả ban đầu (h)', 2, 12, 0.5, state.height, ' m') +
          slider('friction', 'Hệ số ma sát / lực cản', 0, 0.6, 0.05, state.friction, '') +
          `<div class="control-group">
            <label class="control-label">Gia tốc trọng trường (g)</label>
            <select id="en-g-sel">
              <option value="10" ${state.gravity === 10 ? 'selected' : ''}>Quy ước SGK (10 m/s²)</option>
              <option value="9.81" ${state.gravity === 9.81 ? 'selected' : ''}>Trái Đất (9.81 m/s²)</option>
              <option value="1.62" ${state.gravity === 1.62 ? 'selected' : ''}>Mặt Trăng (1.62 m/s²)</option>
            </select>
          </div>`;
        controlsEl.querySelector('#en-g-sel').onchange = (e) => {
          state.gravity = Number(e.target.value);
          resetMotion();
        };
      } else if (mode === 'kinetic') {
        titleEl.textContent = 'Động năng (Kinetic Energy)';
        controlsEl.innerHTML =
          slider('mass', 'Khối lượng (m)', 0.5, 15, 0.5, state.mass, ' kg') +
          slider('velocity', 'Vận tốc (v)', 0, 20, 0.5, state.velocity, ' m/s');
      } else {
        titleEl.textContent = 'Thế năng trọng trường (Potential Energy)';
        controlsEl.innerHTML =
          slider('mass', 'Khối lượng (m)', 0.5, 15, 0.5, state.mass, ' kg') +
          slider('height', 'Độ cao (h)', 0, 20, 0.5, state.height, ' m') +
          `<div class="control-group">
            <label class="control-label">Hành tinh / Môi trường (g)</label>
            <select id="en-g-sel">
              <option value="10" ${state.gravity === 10 ? 'selected' : ''}>Quy ước SGK (10 m/s²)</option>
              <option value="9.81" ${state.gravity === 9.81 ? 'selected' : ''}>Trái Đất (9.81 m/s²)</option>
              <option value="1.62" ${state.gravity === 1.62 ? 'selected' : ''}>Mặt Trăng (1.62 m/s²)</option>
              <option value="24.79" ${state.gravity === 24.79 ? 'selected' : ''}>Sao Mộc (24.79 m/s²)</option>
            </select>
          </div>`;
        controlsEl.querySelector('#en-g-sel').onchange = (e) => { state.gravity = Number(e.target.value); updateSide(); };
      }

      controlsEl.querySelectorAll('input[type="range"]').forEach((inp) => {
        const key = inp.id.replace('en-c-', '');
        inp.addEventListener('input', () => {
          state[key] = Number(inp.value);
          const unit = key === 'mass' ? ' kg' : key === 'velocity' ? ' m/s' : key === 'height' ? ' m' : '';
          document.getElementById('en-v-' + key).textContent = state[key] + unit;
          if (key === 'height' && mode === 'conservation') resetMotion();
          if (key === 'mass' && (mode === 'conservation' || mode === 'pendulum')) {
            state.totalE = mode === 'conservation'
              ? state.mass * state.gravity * rampHeight(0.06)
              : state.mass * state.gravity * (1 - Math.cos(0.95)) * (state.height * 0.6);
          }
          updateSide();
        });
      });
    }

    let lastVals = { ke: 0, pe: 0, q: 0, total: 0, v: 0, h: 0 };

    function updateSide() {
      if (mode === 'kinetic') {
        const ke = 0.5 * state.mass * state.velocity * state.velocity;
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Động năng (Wđ)</div><div class="metric-value" style="color:var(--physics)">${ke.toFixed(1)} J</div></div>
          <div class="metric-box"><div class="metric-label">Nếu v tăng 2×</div><div class="metric-value" style="color:var(--amber)">${(ke * 4).toFixed(1)} J</div></div>
        `;
        formulaEl.textContent = 'Wđ = ½ · m · v²   (Tỉ lệ thuận v²)';
        const pts = [];
        for (let v = 0; v <= 20; v += 1) pts.push({ x: v, y: 0.5 * state.mass * v * v });
        chartEl.innerHTML = ScienceLab.ui.lineChartSVG([{ color: '#38bdf8', points: pts }], {
          width: 680, height: 120, xLabel: 'Vận tốc v (m/s)', yLabel: 'Wđ (J)', markerX: state.velocity
        });
        lastVals = { ke, pe: 0, q: 0, total: ke, v: state.velocity, h: 0 };
      } else if (mode === 'potential') {
        const pe = state.mass * state.gravity * state.height;
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Thế năng (Wt)</div><div class="metric-value" style="color:var(--chemistry)">${pe.toFixed(1)} J</div></div>
          <div class="metric-box"><div class="metric-label">Trọng lượng (P = mg)</div><div class="metric-value">${(state.mass * state.gravity).toFixed(1)} N</div></div>
        `;
        formulaEl.textContent = 'Wt = m · g · h';
        const pts = [];
        for (let hh = 0; hh <= 20; hh += 2) pts.push({ x: hh, y: state.mass * state.gravity * hh });
        chartEl.innerHTML = ScienceLab.ui.lineChartSVG([{ color: '#34d399', points: pts }], {
          width: 680, height: 120, xLabel: 'Độ cao h (m)', yLabel: 'Wt (J)', markerX: state.height
        });
        lastVals = { ke: 0, pe, q: 0, total: pe, v: 0, h: state.height };
      } else {
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Động năng (Wđ)</div><div class="metric-value" style="color:#38bdf8">${lastVals.ke.toFixed(1)} J</div></div>
          <div class="metric-box"><div class="metric-label">Thế năng (Wt)</div><div class="metric-value" style="color:#34d399">${lastVals.pe.toFixed(1)} J</div></div>
          <div class="metric-box"><div class="metric-label">Nhiệt năng (Q)</div><div class="metric-value" style="color:#fb7185">${lastVals.q.toFixed(1)} J</div></div>
          <div class="metric-box"><div class="metric-label">Tổng năng lượng</div><div class="metric-value" style="color:#fbbf24">${(lastVals.ke + lastVals.pe + lastVals.q).toFixed(1)} J</div></div>
        `;
        formulaEl.textContent = state.friction > 0
          ? 'Wđ + Wt + Q = W₀  (có ma sát sinh nhiệt)'
          : 'W = Wđ + Wt = const  (bảo toàn cơ năng)';
        chartEl.innerHTML = ScienceLab.ui.barChartSVG([
          { label: 'Động năng Wđ', value: Math.max(0, lastVals.ke), color: '#38bdf8' },
          { label: 'Thế năng Wt', value: Math.max(0, lastVals.pe), color: '#34d399' },
          { label: 'Nhiệt năng Q', value: Math.max(0, lastVals.q), color: '#fb7185' },
          { label: 'Tổng W₀', value: Math.max(0.1, lastVals.total), color: '#fbbf24' }
        ], { width: 640, height: 120, maxVal: Math.max(10, lastVals.total), format: (v) => v.toFixed(0) + ' J' });
      }
      ScienceLab.app.setLiveContext({
        route: 'physics', subject: 'physics', simName: titleEl.textContent,
        summary: `m=${state.mass} kg, Wđ=${lastVals.ke.toFixed(1)} J, Wt=${lastVals.pe.toFixed(1)} J, Q=${lastVals.q.toFixed(1)} J`,
        params: { m: state.mass + ' kg', 'Wđ': lastVals.ke.toFixed(1) + ' J', 'Wt': lastVals.pe.toFixed(1) + ' J', Q: lastVals.q.toFixed(1) + ' J' }
      });
    }

    let uiThrottle = 0;
    function drawFrame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.03, (ts - lastTs) / 1000);
      lastTs = ts;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (mode === 'conservation') {
        const trackLeft = 72, trackRight = w - 72, trackBot = 330, maxPxH = 230;
        // Draw ramp
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const xn = i / 100;
          const px = trackLeft + xn * (trackRight - trackLeft);
          const py = trackBot - (rampHeight(xn) / state.height) * maxPxH;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Update physics with energy conservation clamping
        if (state.playing) {
          const substeps = 4;
          const sdt = dt / substeps;
          for (let s = 0; s < substeps; s++) {
            const slope = rampSlope(state.x);
            const accX = -state.gravity * slope * 0.022;
            const drag = state.friction * 1.45 * state.vx;
            state.vx += (accX - drag) * sdt;
            state.x += state.vx * sdt;
            if (state.x < 0.04) { state.x = 0.04; state.vx = Math.abs(state.vx) * 0.98; }
            if (state.x > 0.96) { state.x = 0.96; state.vx = -Math.abs(state.vx) * 0.98; }
          }
          const curH = rampHeight(state.x);
          const pe = state.mass * state.gravity * curH;
          // In zero friction mode, enforce exact mechanical conservation!
          if (state.friction === 0) {
            const keExact = Math.max(0, state.totalE - pe);
            lastVals = { ke: keExact, pe, q: 0, total: state.totalE, v: Math.sqrt(2 * keExact / state.mass), h: curH };
          } else {
            const keEst = Math.max(0, Math.min(state.totalE - pe, 0.5 * state.mass * Math.pow(state.vx * 14, 2)));
            const qNew = Math.max(lastVals.q, Math.max(0, state.totalE - pe - keEst));
            lastVals = { ke: Math.max(0, state.totalE - pe - qNew), pe, q: qNew, total: state.totalE, v: Math.sqrt(Math.max(0, 2 * (state.totalE - pe - qNew) / state.mass)), h: curH };
          }
        }

        // Draw ball
        const bx = trackLeft + state.x * (trackRight - trackLeft);
        const by = trackBot - (rampHeight(state.x) / state.height) * maxPxH;
        const r = 13 + Math.min(10, state.mass * 1.1);
        const grad = ctx.createRadialGradient(bx - 5, by - r - 4, 2, bx, by - r, r);
        grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, '#7dd3fc'); grad.addColorStop(1, '#0284c7');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(bx, by - r, r, 0, Math.PI * 2); ctx.fill();

        // Height dashed line
        ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(52,211,153,0.5)';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, trackBot); ctx.stroke(); ctx.restore();
        const hLabel = `h = ${lastVals.h.toFixed(1)} m`;
        const hLabelY = Math.min(trackBot - 14, Math.max(by + 16, (by + trackBot) / 2));
        const hLabelX = bx > w * 0.72 ? bx - 88 : bx + 12;
        ctx.fillStyle = 'rgba(7, 19, 38, 0.8)';
        ctx.fillRect(hLabelX - 4, hLabelY - 12, 76, 17);
        ctx.fillStyle = '#34d399'; ctx.font = '600 11.5px "JetBrains Mono"';
        ctx.fillText(hLabel, hLabelX, hLabelY);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(`v = ${lastVals.v.toFixed(1)} m/s`, 24, 30);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Ma sát: ${(state.friction * 100).toFixed(0)}%`, 24, 52);

        // Reference ground
        ctx.fillStyle = 'rgba(148,163,184,0.35)';
        ctx.fillRect(trackLeft - 20, trackBot, trackRight - trackLeft + 40, 3);
      } else if (mode === 'pendulum') {
        const px = w / 2, py = 54, len = 240;
        const L_m = Math.max(1.5, state.height * 0.45);
        if (state.playing) {
          const alpha = -(state.gravity / L_m) * Math.sin(state.theta) - state.friction * 0.9 * state.omega;
          state.omega += alpha * dt;
          state.theta += state.omega * dt;
        }
        const bx = px + Math.sin(state.theta) * len;
        const by = py + Math.cos(state.theta) * len;
        const hNow = L_m * (1 - Math.cos(state.theta));
        const pe = state.mass * state.gravity * hNow;
        const maxE = state.mass * state.gravity * L_m * (1 - Math.cos(0.95));
        const keRaw = 0.5 * state.mass * Math.pow(state.omega * L_m, 2);
        const q = state.friction === 0 ? 0 : Math.max(0, maxE - pe - keRaw);
        const ke = state.friction === 0 ? Math.max(0, maxE - pe) : Math.max(0, keRaw);
        lastVals = { ke, pe, q, total: maxE, v: Math.sqrt(2 * ke / state.mass), h: hNow };

        // Support bar
        ctx.fillStyle = '#334155'; ctx.fillRect(px - 110, py - 10, 220, 12);
        // Arc reference
        ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(148,163,184,0.28)';
        ctx.beginPath(); ctx.arc(px, py, len, Math.PI / 2 - 1.0, Math.PI / 2 + 1.0); ctx.stroke(); ctx.restore();
        // String & bob
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
        const r = 16 + Math.min(10, state.mass);
        const grad = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, r);
        grad.addColorStop(0, '#fff'); grad.addColorStop(0.4, '#c4b5fd'); grad.addColorStop(1, '#6d28d9');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '600 12.5px "JetBrains Mono"';
        ctx.fillText(`θ = ${(state.theta * 180 / Math.PI).toFixed(1)}°  |  v = ${lastVals.v.toFixed(2)} m/s`, 24, 30);
      } else if (mode === 'kinetic') {
        const floorY = 265;
        ctx.fillStyle = '#0f2442'; ctx.fillRect(0, floorY, w, h - floorY);
        const t = ((ts / 1000) * Math.max(0.2, state.velocity / 5)) % 1;
        const bx = 60 + t * (w - 120);
        const r = 20 + state.mass * 1.4;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(bx, floorY - r, r, 0, Math.PI * 2); ctx.fill();
        // Velocity arrow
        const al = state.velocity * 6;
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(bx, floorY - r); ctx.lineTo(bx + al, floorY - r); ctx.stroke();
        ctx.fillStyle = '#fbbf24'; ctx.font = '700 13px "JetBrains Mono"';
        ctx.fillText(`v = ${state.velocity} m/s`, bx - 24, floorY - r * 2 - 14);
        ctx.fillStyle = '#38bdf8'; ctx.font = '700 17px "JetBrains Mono"';
        ctx.fillText(`Wđ = ${(0.5 * state.mass * state.velocity ** 2).toFixed(1)} J`, 26, 40);
      } else {
        // Potential tower
        const groundY = 335, maxPxH = 260;
        ctx.fillStyle = '#0f2442'; ctx.fillRect(0, groundY, w, h - groundY);
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();
        // Scale tower
        ctx.fillStyle = 'rgba(148,163,184,0.16)'; ctx.fillRect(140, groundY - maxPxH, 16, maxPxH);
        const py = groundY - (state.height / 20) * maxPxH;
        const r = 18 + state.mass * 1.2;
        ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(340, py - r, r, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#34d399';
        ctx.beginPath(); ctx.moveTo(156, py); ctx.lineTo(340, py); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(340, py); ctx.lineTo(340, groundY); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#34d399'; ctx.font = '700 17px "JetBrains Mono"';
        ctx.fillText(`Wt = ${(state.mass * state.gravity * state.height).toFixed(1)} J`, 26, 40);
        ctx.font = '600 13px "JetBrains Mono"';
        ctx.fillText(`h = ${state.height} m`, 358, (py + groundY) / 2);
      }

      if ((mode === 'conservation' || mode === 'pendulum') && (++uiThrottle % 6 === 0)) {
        updateSide();
      }
      rafId = requestAnimationFrame(drawFrame);
    }

    container.querySelectorAll('#en-tabs .chip').forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.m;
        container.querySelectorAll('#en-tabs .chip').forEach((x) => x.classList.toggle('active', x === btn));
        resetMotion(); renderControls(); updateSide();
      };
    });
    playBtn.onclick = () => {
      state.playing = !state.playing;
      playBtn.innerHTML = state.playing ? `${ScienceLab.ui.icon('pause')} Tạm dừng` : `${ScienceLab.ui.icon('play')} Tiếp tục`;
    };
    container.querySelector('#en-reset').onclick = () => { resetMotion(); updateSide(); };
    container.querySelector('#en-save').onclick = () => {
      ScienceLab.ui.openSaveNotebookModal({
        title: titleEl.textContent, subject: 'physics', labId: 'energy-' + mode,
        params: { m: state.mass + ' kg', h: state.height + ' m', v: state.velocity + ' m/s', 'Ma sát': (state.friction * 100) + '%' },
        results: { 'Wđ': lastVals.ke.toFixed(1) + ' J', 'Wt': lastVals.pe.toFixed(1) + ' J', Q: lastVals.q.toFixed(1) + ' J' }
      });
    };

    renderControls();
    updateSide();
    rafId = requestAnimationFrame(drawFrame);

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  return { mount };
})();
