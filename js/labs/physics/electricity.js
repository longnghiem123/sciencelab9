// ScienceLab 9 – Physics: Interactive Circuit Builder & Ohm's Law Lab
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.electricity = (function () {
  function mount(container) {
    // Circuit topologies with live interactive component placement/editing
    const state = {
      topology: 'series', // series | parallel | mixed | single
      voltage: 12,
      switchClosed: true,
      components: [
        { id: 'c1', type: 'resistor', label: 'R₁', value: 6, enabled: true },
        { id: 'c2', type: 'bulb', label: 'Đ₁ (R₂)', value: 6, enabled: true },
        { id: 'c3', type: 'resistor', label: 'R₃', value: 12, enabled: false }
      ],
      showAmmeter: true,
      showVoltmeter: true,
      probeTarget: 'c1',
      phase: 0
    };
    let rafId = null;

    container.innerHTML = `
      <div class="chip-row" id="el-topos" style="margin-bottom:14px">
        <button class="chip active" data-t="series">Mạch nối tiếp</button>
        <button class="chip" data-t="parallel">Mạch song song</button>
        <button class="chip" data-t="mixed">Mạch hỗn hợp R₁ nt (R₂ // R₃)</button>
        <button class="chip" data-t="single">Mạch đơn (1 đèn)</button>
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-physics">Điện học</span>
              <span>Phòng thí nghiệm Mạch điện &amp; Định luật Ôm</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-primary" id="el-switch">⚡ Công tắc: ĐÓNG</button>
              <button class="btn btn-sm" id="el-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
              <button class="btn btn-sm btn-ai" id="el-ai">${ScienceLab.ui.icon('spark')} Hỏi AI</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0">
            <canvas id="el-canvas" width="760" height="410"></canvas>
          </div>
          <div class="canvas-footer">
            <div class="chip-row">
              <button class="chip active" id="el-toggle-a">Ampe kế (A)</button>
              <button class="chip active" id="el-toggle-v">Vôn kế (V)</button>
              <button class="chip" id="el-add-bulb">+ Bật/Tắt nhánh R₃</button>
            </div>
            <span style="font-size:12px;color:var(--text-muted)">Click trực tiếp vào công tắc K trên sơ đồ để đóng/mở mạch!</span>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--physics);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">Linh kiện &amp; Nguồn điện</div>
            <div style="display:flex;flex-direction:column;gap:12px">
              <div class="control-group">
                <div class="control-label"><span>Nguồn điện (Pin / U)</span><span class="control-val" id="el-v-u">${state.voltage} V</span></div>
                <input type="range" id="el-u" min="1.5" max="24" step="1.5" value="${state.voltage}" />
              </div>
              <div class="control-group">
                <div class="control-label"><span>Điện trở R₁</span><span class="control-val" id="el-v-r1">${state.components[0].value} Ω</span></div>
                <input type="range" id="el-r1" min="2" max="30" step="1" value="${state.components[0].value}" />
              </div>
              <div class="control-group">
                <div class="control-label"><span>Bóng đèn Đ₁ (R₂)</span><span class="control-val" id="el-v-r2">${state.components[1].value} Ω</span></div>
                <input type="range" id="el-r2" min="2" max="30" step="1" value="${state.components[1].value}" />
              </div>
              <div class="control-group">
                <div class="control-label"><span>Điện trở R₃ (nhánh phụ)</span><span class="control-val" id="el-v-r3">${state.components[2].value} Ω</span></div>
                <input type="range" id="el-r3" min="2" max="30" step="1" value="${state.components[2].value}" />
              </div>
            </div>
          </div>

          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Phân tích mạch (Ohm's Law)</div>
            <div id="el-metrics" class="metric-grid"></div>
            <div id="el-formula" class="formula-box" style="margin-top:10px"></div>
            <div id="el-explain" class="sci-info" style="margin-top:10px"></div>
          </div>

          <div class="mission-box" id="el-mission"></div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#el-canvas');
    const ctx = canvas.getContext('2d');
    const metricsEl = container.querySelector('#el-metrics');
    const formulaEl = container.querySelector('#el-formula');
    const explainEl = container.querySelector('#el-explain');
    const missionEl = container.querySelector('#el-mission');
    const switchBtn = container.querySelector('#el-switch');

    function solve() {
      const R1 = state.components[0].value;
      const R2 = state.components[1].value;
      const R3 = state.components[2].value;
      const U = state.voltage;
      if (!state.switchClosed) {
        return { closed: false, Req: Infinity, I: 0, I1: 0, I2: 0, I3: 0, U1: 0, U2: 0, U3: 0, P: 0 };
      }
      if (state.topology === 'single') {
        const I = U / R2;
        return { closed: true, Req: R2, I, I1: 0, I2: I, I3: 0, U1: 0, U2: U, U3: 0, P: U * I };
      }
      if (state.topology === 'series') {
        const Req = R1 + R2;
        const I = U / Req;
        return { closed: true, Req, I, I1: I, I2: I, I3: 0, U1: I * R1, U2: I * R2, U3: 0, P: U * I };
      }
      if (state.topology === 'parallel') {
        const Req = (R1 * R2) / (R1 + R2);
        const I = U / Req;
        return { closed: true, Req, I, I1: U / R1, I2: U / R2, I3: 0, U1: U, U2: U, U3: 0, P: U * I };
      }
      // mixed: R1 in series with (R2 // R3)
      const R23 = (R2 * R3) / (R2 + R3);
      const Req = R1 + R23;
      const I = U / Req;
      const U1 = I * R1;
      const U23 = I * R23;
      return { closed: true, Req, I, I1: I, I2: U23 / R2, I3: U23 / R3, U1, U2: U23, U3: U23, P: U * I };
    }

    function updateReadouts() {
      const s = solve();
      metricsEl.innerHTML = `
        <div class="metric-box"><div class="metric-label">R tương đương (R_tđ)</div><div class="metric-value">${s.closed ? s.Req.toFixed(2) + ' Ω' : '∞ (hở)'}</div></div>
        <div class="metric-box"><div class="metric-label">Ampe kế (I mạch chính)</div><div class="metric-value" style="color:var(--physics)">${s.I.toFixed(2)} A</div></div>
        <div class="metric-box"><div class="metric-label">U qua bóng đèn Đ₁</div><div class="metric-value" style="color:var(--amber)">${s.U2.toFixed(2)} V</div></div>
        <div class="metric-box"><div class="metric-label">Công suất toàn mạch</div><div class="metric-value" style="color:var(--chemistry)">${s.P.toFixed(1)} W</div></div>
      `;
      if (state.topology === 'series') {
        formulaEl.textContent = 'R_tđ = R₁ + R₂  |  I = I₁ = I₂  |  U = U₁ + U₂';
        explainEl.innerHTML = s.closed
          ? `Mạch kín nối tiếp: Dòng điện <strong>I = ${s.I.toFixed(2)} A</strong> như nhau qua R₁ (${s.U1.toFixed(1)} V) và Đ₁ (${s.U2.toFixed(1)} V).`
          : 'Công tắc đang MỞ nên mạch hở, dòng điện I = 0 A và bóng đèn không sáng.';
      } else if (state.topology === 'parallel') {
        formulaEl.textContent = '1/R_tđ = 1/R₁ + 1/R₂  |  I = I₁ + I₂  |  U₁ = U₂ = U';
        explainEl.innerHTML = s.closed
          ? `Mạch song song: Cả hai nhánh đều nhận đủ U = ${state.voltage} V. Dòng qua R₁: <strong>${s.I1.toFixed(2)} A</strong>, qua Đ₁: <strong>${s.I2.toFixed(2)} A</strong>.`
          : 'Mạch hở: Không có dòng điện chạy qua hai nhánh.';
      } else if (state.topology === 'mixed') {
        formulaEl.textContent = 'R₂₃ = (R₂·R₃)/(R₂+R₃)  |  R_tđ = R₁ + R₂₃';
        explainEl.innerHTML = s.closed
          ? `Mạch hỗn hợp: R₁ nhận U₁ = <strong>${s.U1.toFixed(1)} V</strong>; cụm song song (Đ₁ // R₃) nhận U₂₃ = <strong>${s.U2.toFixed(1)} V</strong>.`
          : 'Công tắc mở nên toàn mạch ngưng hoạt động.';
      } else {
        formulaEl.textContent = 'I = U / R  |  P = U · I';
        explainEl.innerHTML = s.closed
          ? `Mạch đơn: Dòng điện chạy qua bóng đèn Đ₁ là <strong>${s.I.toFixed(2)} A</strong>, công suất tiêu thụ <strong>${s.P.toFixed(1)} W</strong>.`
          : 'Hãy đóng công tắc K để thắp sáng bóng đèn!';
      }

      const ok = s.closed && Math.abs(s.I - 1.5) < 0.08;
      missionEl.className = 'mission-box' + (ok ? ' completed' : '');
      missionEl.innerHTML = `<strong>${ok ? '✅ Hoàn thành nhiệm vụ!' : '🎯 Nhiệm vụ thiết kế mạch:'}</strong> Điều chỉnh nguồn U và các điện trở sao cho Ampe kế chỉ đúng <strong>1.50 A</strong> (sai số ±0.08 A).`;

      switchBtn.textContent = state.switchClosed ? '⚡ Công tắc: ĐÓNG' : '○ Công tắc: MỞ';
      switchBtn.className = state.switchClosed ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-danger';

      ScienceLab.app.setLiveContext({
        route: 'physics', subject: 'physics', simName: 'Mạch điện (' + state.topology + ')',
        summary: explainEl.textContent,
        params: { U: state.voltage + ' V', R_td: s.closed ? s.Req.toFixed(2) + ' Ω' : '∞', I: s.I.toFixed(2) + ' A', P: s.P.toFixed(1) + ' W' }
      });
    }

    function drawResistor(x, y, label, val) {
      ctx.fillStyle = '#0f213b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
      ctx.fillRect(x - 36, y - 15, 72, 30); ctx.strokeRect(x - 36, y - 15, 72, 30);
      ctx.fillStyle = '#f1f5f9'; ctx.font = '700 12px "JetBrains Mono"';
      ctx.textAlign = 'center'; ctx.fillText(`${label} ${val}Ω`, x, y + 4); ctx.textAlign = 'left';
    }

    function drawBulb(x, y, val, power) {
      const bright = Math.min(1, power / 24);
      if (bright > 0.02) {
        const g = ctx.createRadialGradient(x, y, 4, x, y, 22 + bright * 46);
        g.addColorStop(0, `rgba(253,224,71,${0.85 * bright})`);
        g.addColorStop(0.5, `rgba(251,191,36,${0.35 * bright})`);
        g.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22 + bright * 46, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = bright > 0.05 ? `rgba(254,240,138,${0.35 + bright * 0.6})` : '#0f213b';
      ctx.strokeStyle = bright > 0.05 ? '#fbbf24' : '#94a3b8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Filament cross
      ctx.beginPath(); ctx.moveTo(x - 10, y - 10); ctx.lineTo(x + 10, y + 10);
      ctx.moveTo(x + 10, y - 10); ctx.lineTo(x - 10, y + 10); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '600 11.5px "JetBrains Mono"';
      ctx.textAlign = 'center'; ctx.fillText(`Đ₁ (${val}Ω)`, x, y + 38); ctx.textAlign = 'left';
    }

    function drawMeter(x, y, letter, reading, unit, color) {
      ctx.fillStyle = '#071326'; ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.font = '700 15px "Be Vietnam Pro"';
      ctx.textAlign = 'center'; ctx.fillText(letter, x, y + 2);
      ctx.fillStyle = '#f8fafc'; ctx.font = '600 11px "JetBrains Mono"';
      ctx.fillText(`${reading} ${unit}`, x, y + 35); ctx.textAlign = 'left';
    }

    function drawCurrentDots(pts, speed) {
      if (speed <= 0.01) return;
      ctx.fillStyle = '#7dd3fc';
      for (let i = 0; i < pts.length - 1; i++) {
        const x1 = pts[i][0], y1 = pts[i][1], x2 = pts[i + 1][0], y2 = pts[i + 1][1];
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const count = Math.max(2, Math.floor(dist / 36));
        for (let k = 0; k < count; k++) {
          const t = ((k / count) + state.phase * speed) % 1;
          ctx.beginPath();
          ctx.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawFrame() {
      const s = solve();
      if (s.closed) state.phase = (state.phase + 0.008) % 100;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const left = 115, right = 645, top = 110, bot = 315;
      const wireColor = s.closed ? '#38bdf8' : '#475569';
      ctx.strokeStyle = wireColor; ctx.lineWidth = 3;

      // Bottom main return wire with Battery & Switch
      ctx.beginPath();
      ctx.moveTo(left, bot); ctx.lineTo(right, bot);
      ctx.moveTo(left, top); ctx.lineTo(left, bot);
      ctx.moveTo(right, top); ctx.lineTo(right, bot);
      ctx.stroke();

      // Top rail based on topology
      if (state.topology === 'series') {
        ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(right, top); ctx.stroke();
        drawCurrentDots([[left, bot], [left, top], [right, top], [right, bot], [left, bot]], Math.min(2.6, s.I * 0.75));
        drawResistor(270, top, 'R₁', state.components[0].value);
        drawBulb(470, top, state.components[1].value, s.I2 * s.U2);
        if (state.showVoltmeter) {
          ctx.strokeStyle = 'rgba(251,191,36,0.75)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(415, top); ctx.lineTo(415, 50); ctx.lineTo(525, 50); ctx.lineTo(525, top); ctx.stroke();
          drawMeter(470, 50, 'V', s.U2.toFixed(1), 'V', '#fbbf24');
        }
      } else if (state.topology === 'parallel') {
        const midY = 195;
        ctx.beginPath();
        ctx.moveTo(left, top); ctx.lineTo(right, top);
        ctx.moveTo(left, midY); ctx.lineTo(right, midY);
        ctx.stroke();
        drawCurrentDots([[left, bot], [left, top], [right, top], [right, bot]], Math.min(2.8, s.I1 * 0.7));
        drawCurrentDots([[left, midY], [right, midY]], Math.min(2.8, s.I2 * 0.7));
        drawResistor(380, top, 'R₁', state.components[0].value);
        drawBulb(380, midY, state.components[1].value, s.I2 * s.U2);
        if (state.showVoltmeter) {
          ctx.strokeStyle = 'rgba(251,191,36,0.75)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(280, midY); ctx.lineTo(280, 250); ctx.lineTo(480, 250); ctx.lineTo(480, midY); ctx.stroke();
          drawMeter(380, 250, 'V', s.U2.toFixed(1), 'V', '#fbbf24');
        }
      } else if (state.topology === 'mixed') {
        const topB = 85, botB = 185, jL = 370, jR = 575;
        ctx.beginPath();
        ctx.moveTo(left, top + 25); ctx.lineTo(jL, top + 25);
        ctx.moveTo(jL, topB); ctx.lineTo(jL, botB);
        ctx.moveTo(jL, topB); ctx.lineTo(jR, topB);
        ctx.moveTo(jL, botB); ctx.lineTo(jR, botB);
        ctx.moveTo(jR, topB); ctx.lineTo(jR, botB);
        ctx.moveTo(jR, top + 25); ctx.lineTo(right, top + 25);
        ctx.stroke();
        // adjust side vertical line
        ctx.strokeStyle = wireColor; ctx.beginPath(); ctx.moveTo(left, bot); ctx.lineTo(left, top + 25); ctx.moveTo(right, bot); ctx.lineTo(right, top + 25); ctx.stroke();
        drawCurrentDots([[left, bot], [left, top + 25], [jL, top + 25]], Math.min(2.6, s.I1 * 0.7));
        drawCurrentDots([[jL, topB], [jR, topB]], Math.min(2.6, s.I2 * 0.7));
        drawCurrentDots([[jL, botB], [jR, botB]], Math.min(2.6, s.I3 * 0.7));
        drawResistor(245, top + 25, 'R₁', state.components[0].value);
        drawBulb(472, topB, state.components[1].value, s.I2 * s.U2);
        drawResistor(472, botB, 'R₃', state.components[2].value);
        if (state.showVoltmeter) {
          drawMeter(472, 248, 'V', s.U2.toFixed(1), 'V', '#fbbf24');
        }
      } else {
        ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(right, top); ctx.stroke();
        drawCurrentDots([[left, bot], [left, top], [right, top], [right, bot], [left, bot]], Math.min(2.8, s.I2 * 0.75));
        drawBulb(380, top, state.components[1].value, s.I2 * s.U2);
        if (state.showVoltmeter) {
          ctx.strokeStyle = 'rgba(251,191,36,0.75)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(315, top); ctx.lineTo(315, 50); ctx.lineTo(445, 50); ctx.lineTo(445, top); ctx.stroke();
          drawMeter(380, 50, 'V', s.U2.toFixed(1), 'V', '#fbbf24');
        }
      }

      // Battery symbol at bottom center-left
      const batX = 280;
      ctx.fillStyle = '#071326'; ctx.fillRect(batX - 24, bot - 26, 48, 52);
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(batX - 10, bot - 22); ctx.lineTo(batX - 10, bot + 22); ctx.stroke();
      ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(batX + 10, bot - 12); ctx.lineTo(batX + 10, bot + 12); ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '700 12px "JetBrains Mono"';
      ctx.textAlign = 'center'; ctx.fillText(`Nguồn U = ${state.voltage} V`, batX, bot + 42);
      ctx.fillStyle = '#34d399'; ctx.fillText('+', batX - 22, bot - 16);
      ctx.fillStyle = '#fb7185'; ctx.fillText('–', batX + 22, bot - 16);
      ctx.textAlign = 'left';

      // Switch K at bottom right
      const swX = 485;
      ctx.fillStyle = '#071326'; ctx.fillRect(swX - 26, bot - 18, 52, 36);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(swX - 22, bot, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(swX + 22, bot, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = state.switchClosed ? '#34d399' : '#fb7185'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(swX - 22, bot);
      ctx.lineTo(swX + 20, state.switchClosed ? bot : bot - 24);
      ctx.stroke();
      ctx.fillStyle = state.switchClosed ? '#34d399' : '#fb7185'; ctx.font = '700 12px "Be Vietnam Pro"';
      ctx.textAlign = 'center'; ctx.fillText(`Khóa K (${state.switchClosed ? 'Đóng' : 'Mở'})`, swX, bot + 42); ctx.textAlign = 'left';

      // Ammeter on left wire
      if (state.showAmmeter) {
        drawMeter(left, 232, 'A', s.I.toFixed(2), 'A', '#38bdf8');
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    // Click switch directly on canvas
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = (e.clientX - rect.left) * (canvas.width / rect.width);
      const py = (e.clientY - rect.top) * (canvas.height / rect.height);
      if (Math.hypot(px - 485, py - 315) < 42) {
        state.switchClosed = !state.switchClosed;
        updateReadouts();
      }
    });

    container.querySelectorAll('#el-topos .chip').forEach((btn) => {
      btn.onclick = () => {
        state.topology = btn.dataset.t;
        container.querySelectorAll('#el-topos .chip').forEach((x) => x.classList.toggle('active', x === btn));
        updateReadouts();
      };
    });

    const bindSlider = (id, cb) => {
      container.querySelector('#' + id).addEventListener('input', (e) => { cb(Number(e.target.value)); updateReadouts(); });
    };
    bindSlider('el-u', (v) => { state.voltage = v; container.querySelector('#el-v-u').textContent = v + ' V'; });
    bindSlider('el-r1', (v) => { state.components[0].value = v; container.querySelector('#el-v-r1').textContent = v + ' Ω'; });
    bindSlider('el-r2', (v) => { state.components[1].value = v; container.querySelector('#el-v-r2').textContent = v + ' Ω'; });
    bindSlider('el-r3', (v) => { state.components[2].value = v; container.querySelector('#el-v-r3').textContent = v + ' Ω'; });

    switchBtn.onclick = () => { state.switchClosed = !state.switchClosed; updateReadouts(); };
    container.querySelector('#el-toggle-a').onclick = (e) => { state.showAmmeter = !state.showAmmeter; e.target.classList.toggle('active', state.showAmmeter); };
    container.querySelector('#el-toggle-v').onclick = (e) => { state.showVoltmeter = !state.showVoltmeter; e.target.classList.toggle('active', state.showVoltmeter); };
    container.querySelector('#el-add-bulb').onclick = () => {
      state.topology = state.topology === 'mixed' ? 'series' : 'mixed';
      container.querySelectorAll('#el-topos .chip').forEach((x) => x.classList.toggle('active', x.dataset.t === state.topology));
      updateReadouts();
    };
    container.querySelector('#el-save').onclick = () => {
      const s = solve();
      ScienceLab.ui.openSaveNotebookModal({
        title: `Mạch điện (${state.topology})`, subject: 'physics', labId: 'electricity',
        params: { U: state.voltage + ' V', R1: state.components[0].value + ' Ω', R2: state.components[1].value + ' Ω', R3: state.components[2].value + ' Ω' },
        results: { R_td: s.closed ? s.Req.toFixed(2) + ' Ω' : 'Hở', I: s.I.toFixed(2) + ' A', P: s.P.toFixed(1) + ' W' }
      });
    };
    container.querySelector('#el-ai').onclick = () => ScienceLab.aiDrawer.open('Phân tích mạch điện hiện tại và kiểm tra giúp mình cách tính R_tđ!');

    updateReadouts();
    rafId = requestAnimationFrame(drawFrame);

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  return { mount };
})();
