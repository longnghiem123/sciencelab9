// ScienceLab 9 – Physics: Work & Power Lab (A = F·s·cosα & Dual-Motor Power P = A/t)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.workPower = (function () {
  function mount(container) {
    let mode = 'work';
    const state = {
      force: 40,
      distance: 10,
      angle: 0,
      workCommon: 600,
      t1: 6,
      t2: 12,
      playing: false,
      progress: 0
    };
    let rafId = null;
    let lastTs = 0;

    container.innerHTML = `
      <div class="chip-row" id="wp-tabs" style="margin-bottom:14px">
        <button class="chip active" data-m="work">Công cơ học (A = F·s)</button>
        <button class="chip" data-m="power">Công suất (P = A/t)</button>
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-physics">Cơ học</span>
              <span id="wp-title">Công cơ học</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-primary" id="wp-play">${ScienceLab.ui.icon('play')} Chạy thí nghiệm</button>
              <button class="btn btn-sm" id="wp-reset">${ScienceLab.ui.icon('reset')} Đặt lại</button>
              <button class="btn btn-sm" id="wp-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0">
            <canvas id="wp-canvas" width="760" height="360"></canvas>
          </div>
          <div class="canvas-footer" style="display:block">
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px" id="wp-chart-title">BIỂU ĐỒ QUAN HỆ CÔNG (A) THEO QUÃNG ĐƯỜNG (s)</div>
            <div id="wp-chart"></div>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--physics);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">Thông số điều khiển</div>
            <div id="wp-controls" style="display:flex;flex-direction:column;gap:12px"></div>
          </div>
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Kết quả tính toán</div>
            <div id="wp-metrics" class="metric-grid"></div>
            <div id="wp-formula" class="formula-box" style="margin-top:10px"></div>
            <div id="wp-explain" class="sci-info" style="margin-top:10px"></div>
          </div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span>Bỏ qua lực cản không khí và hao phí cơ học trong động cơ lý tưởng.</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#wp-canvas');
    const ctx = canvas.getContext('2d');
    const controlsEl = container.querySelector('#wp-controls');
    const metricsEl = container.querySelector('#wp-metrics');
    const formulaEl = container.querySelector('#wp-formula');
    const explainEl = container.querySelector('#wp-explain');
    const chartEl = container.querySelector('#wp-chart');
    const chartTitle = container.querySelector('#wp-chart-title');
    const titleEl = container.querySelector('#wp-title');
    const playBtn = container.querySelector('#wp-play');

    function slider(id, label, min, max, step, val, unit) {
      return `
        <div class="control-group">
          <div class="control-label"><span>${label}</span><span class="control-val" id="wp-v-${id}">${val}${unit}</span></div>
          <input type="range" id="wp-c-${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
        </div>
      `;
    }

    function renderControls() {
      if (mode === 'work') {
        titleEl.textContent = 'Công cơ học (Mechanical Work)';
        chartTitle.textContent = 'BIỂU ĐỒ CÔNG A (J) PHỤ THUỘC QUÃNG ĐƯỜNG s (m)';
        controlsEl.innerHTML =
          slider('force', 'Lực tác dụng (F)', 5, 120, 5, state.force, ' N') +
          slider('distance', 'Quãng đường (s)', 1, 25, 1, state.distance, ' m') +
          slider('angle', 'Góc kéo α (so với phương ngang)', 0, 90, 5, state.angle, '°');
      } else {
        titleEl.textContent = 'So sánh Công suất hai động cơ (Power)';
        chartTitle.textContent = 'BIỂU ĐỒ SO SÁNH CÔNG SUẤT (W)';
        controlsEl.innerHTML =
          slider('workCommon', 'Công thực hiện chung (A)', 100, 2000, 50, state.workCommon, ' J') +
          slider('t1', 'Thời gian động cơ A (t₁)', 2, 30, 1, state.t1, ' s') +
          slider('t2', 'Thời gian động cơ B (t₂)', 2, 30, 1, state.t2, ' s');
      }
      controlsEl.querySelectorAll('input[type="range"]').forEach((inp) => {
        const key = inp.id.replace('wp-c-', '');
        inp.addEventListener('input', () => {
          state[key] = Number(inp.value);
          const unit = key === 'force' ? ' N' : key === 'distance' ? ' m' : key === 'angle' ? '°' : key === 'workCommon' ? ' J' : ' s';
          document.getElementById('wp-v-' + key).textContent = state[key] + unit;
          updateReadouts();
        });
      });
    }

    function updateReadouts() {
      if (mode === 'work') {
        const fEff = state.force * Math.cos(state.angle * Math.PI / 180);
        const A = fEff * state.distance;
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Lực có ích (F·cosα)</div><div class="metric-value" style="color:var(--physics)">${fEff.toFixed(1)} N</div></div>
          <div class="metric-box"><div class="metric-label">Công cơ học (A)</div><div class="metric-value" style="color:var(--chemistry)">${A.toFixed(1)} J</div></div>
        `;
        formulaEl.textContent = state.angle === 0 ? 'A = F · s  (khi lực cùng phương chuyển động)' : 'A = F · s · cos(α)';
        explainEl.innerHTML = state.angle === 90
          ? 'Khi lực vuông góc với phương dịch chuyển (α = 90°), lực <strong>không sinh công</strong> (A = 0 J).'
          : `Với lực <strong>${state.force} N</strong> (α = ${state.angle}°) tác dụng trên quãng đường <strong>${state.distance} m</strong>, công thực hiện là <strong>${A.toFixed(1)} J</strong>.`;
        const pts = [];
        for (let s = 0; s <= 25; s += 2.5) pts.push({ x: s, y: Math.max(0, fEff * s) });
        chartEl.innerHTML = ScienceLab.ui.lineChartSVG([{ color: '#38bdf8', points: pts }], {
          width: 680, height: 120, xLabel: 'Quãng đường s (m)', yLabel: 'A (J)', markerX: state.distance
        });
        ScienceLab.app.setLiveContext({
          route: 'physics', subject: 'physics', simName: 'Công cơ học',
          summary: explainEl.textContent,
          params: { F: state.force + ' N', s: state.distance + ' m', 'α': state.angle + '°', A: A.toFixed(1) + ' J' }
        });
      } else {
        const P1 = state.workCommon / state.t1;
        const P2 = state.workCommon / state.t2;
        const faster = P1 === P2 ? 'Hai động cơ bằng nhau' : P1 > P2 ? `Động cơ A mạnh gấp ${(P1 / P2).toFixed(2)}× B` : `Động cơ B mạnh gấp ${(P2 / P1).toFixed(2)}× A`;
        metricsEl.innerHTML = `
          <div class="metric-box"><div class="metric-label">Công suất A (P₁)</div><div class="metric-value" style="color:var(--physics)">${P1.toFixed(1)} W</div></div>
          <div class="metric-box"><div class="metric-label">Công suất B (P₂)</div><div class="metric-value" style="color:var(--chemistry)">${P2.toFixed(1)} W</div></div>
        `;
        formulaEl.textContent = 'P = A / t   (1 W = 1 J/s)';
        explainEl.innerHTML = `Cùng thực hiện công <strong>${state.workCommon} J</strong>: <strong>${faster}</strong>.`;
        chartEl.innerHTML = ScienceLab.ui.barChartSVG([
          { label: `Động cơ A (${state.t1}s)`, value: P1, color: '#38bdf8' },
          { label: `Động cơ B (${state.t2}s)`, value: P2, color: '#34d399' }
        ], { width: 520, height: 130, format: (v) => v.toFixed(1) + ' W' });
        ScienceLab.app.setLiveContext({
          route: 'physics', subject: 'physics', simName: 'Công suất',
          summary: explainEl.textContent,
          params: { A: state.workCommon + ' J', P1: P1.toFixed(1) + ' W', P2: P2.toFixed(1) + ' W' }
        });
      }
    }

    function drawFrame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.playing) {
        if (mode === 'work') {
          state.progress += dt * 0.42;
          if (state.progress >= 1) { state.progress = 1; state.playing = false; playBtn.innerHTML = `${ScienceLab.ui.icon('play')} Chạy lại`; }
        } else {
          state.progress += dt;
          if (state.progress >= Math.max(state.t1, state.t2)) {
            state.progress = Math.max(state.t1, state.t2);
            state.playing = false;
            playBtn.innerHTML = `${ScienceLab.ui.icon('play')} Chạy lại`;
          }
        }
      }

      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (mode === 'work') {
        const floorY = 265;
        ctx.fillStyle = '#0f2442'; ctx.fillRect(0, floorY, w, h - floorY);
        ctx.strokeStyle = 'rgba(148,163,184,0.4)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(w, floorY); ctx.stroke();

        // Ruler ticks
        const startX = 95, maxTrack = 560;
        const trackLen = (state.distance / 25) * maxTrack;
        ctx.strokeStyle = 'rgba(56,189,248,0.5)'; ctx.lineWidth = 1.5;
        for (let m = 0; m <= state.distance; m += Math.max(1, Math.ceil(state.distance / 10))) {
          const tx = startX + (m / Math.max(state.distance, 1)) * trackLen;
          ctx.beginPath(); ctx.moveTo(tx, floorY); ctx.lineTo(tx, floorY + 10); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillText(m + 'm', tx - 8, floorY + 26);
        }

        const bx = startX + state.progress * trackLen;
        // Box
        ctx.fillStyle = '#1e3a5f'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
        ctx.fillRect(bx - 30, floorY - 56, 60, 56);
        ctx.strokeRect(bx - 30, floorY - 56, 60, 56);
        ctx.fillStyle = '#f1f5f9'; ctx.font = '700 13px "Be Vietnam Pro"';
        ctx.fillText('Vật', bx - 12, floorY - 24);

        // Force arrow at angle α
        const rad = state.angle * Math.PI / 180;
        const fLen = 40 + state.force * 0.75;
        const fx = bx + 30 + Math.cos(rad) * fLen;
        const fy = floorY - 28 - Math.sin(rad) * fLen;
        ctx.strokeStyle = '#fbbf24'; ctx.fillStyle = '#fbbf24'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(bx + 30, floorY - 28); ctx.lineTo(fx, fy); ctx.stroke();
        const ang = Math.atan2(fy - (floorY - 28), fx - (bx + 30));
        ctx.beginPath(); ctx.moveTo(fx, fy);
        ctx.lineTo(fx - 10 * Math.cos(ang - 0.35), fy - 10 * Math.sin(ang - 0.35));
        ctx.lineTo(fx - 10 * Math.cos(ang + 0.35), fy - 10 * Math.sin(ang + 0.35));
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#fbbf24'; ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText(`F = ${state.force} N (α=${state.angle}°)`, fx - 20, fy - 12);

        const doneS = state.progress * state.distance;
        const doneA = state.force * Math.cos(rad) * doneS;
        ctx.fillStyle = '#34d399'; ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.fillText(`s = ${doneS.toFixed(1)} m   |   A = ${doneA.toFixed(1)} J`, 26, 36);
      } else {
        // Dual Motor vertical lift comparison
        const topY = 58, botY = 290, liftH = botY - topY;
        const drawShaft = (cx, label, timeNeed, color, power) => {
          const p = Math.min(1, state.progress / timeNeed);
          const cy = botY - p * liftH;
          ctx.strokeStyle = 'rgba(148,163,184,0.28)'; ctx.lineWidth = 2;
          ctx.strokeRect(cx - 58, topY - 16, 116, liftH + 34);
          // Motor pulley
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = color; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, topY - 16, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Rope
          ctx.strokeStyle = color; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(cx, topY + 4); ctx.lineTo(cx, cy - 22); ctx.stroke();
          // Weight
          ctx.fillStyle = '#0f2442'; ctx.strokeStyle = color; ctx.lineWidth = 2.5;
          ctx.fillRect(cx - 28, cy - 22, 56, 38);
          ctx.strokeRect(cx - 28, cy - 22, 56, 38);
          ctx.fillStyle = '#f1f5f9'; ctx.font = '700 11px "JetBrains Mono"';
          ctx.textAlign = 'center';
          ctx.fillText(`${state.workCommon} J`, cx, cy);
          ctx.fillStyle = color; ctx.font = '700 13px "Be Vietnam Pro"';
          ctx.fillText(label, cx, botY + 40);
          ctx.fillStyle = '#cbd5e1'; ctx.font = '600 11.5px "JetBrains Mono"';
          ctx.fillText(`t = ${timeNeed}s | P = ${power.toFixed(1)} W`, cx, botY + 58);
          ctx.textAlign = 'left';
          if (p >= 1) {
            ctx.fillStyle = '#34d399'; ctx.font = '700 12px "Be Vietnam Pro"';
            ctx.fillText('✓ Hoàn thành', cx - 38, topY - 40);
          }
        };
        drawShaft(230, 'Động cơ A', state.t1, '#38bdf8', state.workCommon / state.t1);
        drawShaft(530, 'Động cơ B', state.t2, '#34d399', state.workCommon / state.t2);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 13px "JetBrains Mono"';
        ctx.fillText(`Thời gian chạy: ${state.progress.toFixed(1)} s`, 24, 28);
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    container.querySelectorAll('#wp-tabs .chip').forEach((btn) => {
      btn.onclick = () => {
        mode = btn.dataset.m;
        state.playing = false; state.progress = 0;
        playBtn.innerHTML = `${ScienceLab.ui.icon('play')} Chạy thí nghiệm`;
        container.querySelectorAll('#wp-tabs .chip').forEach((x) => x.classList.toggle('active', x === btn));
        renderControls(); updateReadouts();
      };
    });
    playBtn.onclick = () => {
      if (mode === 'work' && state.progress >= 1) state.progress = 0;
      if (mode === 'power' && state.progress >= Math.max(state.t1, state.t2)) state.progress = 0;
      state.playing = !state.playing;
      playBtn.innerHTML = state.playing ? `${ScienceLab.ui.icon('pause')} Tạm dừng` : `${ScienceLab.ui.icon('play')} Tiếp tục`;
    };
    container.querySelector('#wp-reset').onclick = () => {
      state.playing = false; state.progress = 0;
      playBtn.innerHTML = `${ScienceLab.ui.icon('play')} Chạy thí nghiệm`;
    };
    container.querySelector('#wp-save').onclick = () => {
      if (mode === 'work') {
        const A = state.force * Math.cos(state.angle * Math.PI / 180) * state.distance;
        ScienceLab.ui.openSaveNotebookModal({
          title: 'Công cơ học', subject: 'physics', labId: 'work',
          params: { F: state.force + ' N', s: state.distance + ' m', 'α': state.angle + '°' },
          results: { A: A.toFixed(1) + ' J' }
        });
      } else {
        ScienceLab.ui.openSaveNotebookModal({
          title: 'So sánh Công suất', subject: 'physics', labId: 'power',
          params: { A: state.workCommon + ' J', t1: state.t1 + ' s', t2: state.t2 + ' s' },
          results: { P1: (state.workCommon / state.t1).toFixed(1) + ' W', P2: (state.workCommon / state.t2).toFixed(1) + ' W' }
        });
      }
    };

    renderControls();
    updateReadouts();
    rafId = requestAnimationFrame(drawFrame);

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  return { mount };
})();
