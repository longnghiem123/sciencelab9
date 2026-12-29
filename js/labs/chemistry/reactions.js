// ScienceLab 9 – Chemistry: Animated Balanced Reaction Lab
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.reactions = (function () {
  function mount(container) {
    const reactions = ScienceLab.data.REACTIONS;
    let selectedId = reactions[0].id;
    let running = false;
    let progress = 0; // 0..1
    let rafId = null;
    let particles = [];

    container.innerHTML = `
      <div class="chip-row" id="rx-list" style="margin-bottom:14px">
        ${reactions.map((r) => `<button class="chip ${r.id === selectedId ? 'active chem' : ''}" data-id="${r.id}">${r.title}</button>`).join('')}
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-chemistry">Phản ứng</span>
              <span id="rx-title"></span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-chemistry" id="rx-start">${ScienceLab.ui.icon('play')} Bắt đầu phản ứng</button>
              <button class="btn btn-sm" id="rx-reset">${ScienceLab.ui.icon('reset')} Đặt lại</button>
              <button class="btn btn-sm" id="rx-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
            </div>
          </div>
          <div style="padding:14px 16px;background:rgba(7,16,31,0.7);border-bottom:1px solid var(--border-subtle);text-align:center">
            <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px">Phương trình hóa học đã cân bằng</div>
            <div id="rx-eq" style="font-family:var(--font-mono);font-size:clamp(15px,2.1vw,21px);font-weight:700;color:#6ee7b7"></div>
            <div id="rx-cond" style="font-size:12px;color:var(--amber);margin-top:4px"></div>
          </div>
          <div class="canvas-stage" style="padding:0;min-height:350px">
            <canvas id="rx-canvas" width="760" height="350"></canvas>
          </div>
          <div class="canvas-footer" id="rx-balance-row"></div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact" id="rx-info"></div>
          <div class="card card-compact" id="rx-mols"></div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span>Các phương trình được cân bằng theo định luật bảo toàn khối lượng (số nguyên tử mỗi nguyên tố trước và sau phản ứng luôn bằng nhau).</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#rx-canvas');
    const ctx = canvas.getContext('2d');
    const getCur = () => reactions.find((r) => r.id === selectedId) || reactions[0];

    function resetReaction() {
      running = false; progress = 0; particles = [];
      container.querySelector('#rx-start').innerHTML = `${ScienceLab.ui.icon('play')} Bắt đầu phản ứng`;
    }

    function updateDetails() {
      const r = getCur();
      container.querySelector('#rx-title').textContent = r.title;
      container.querySelector('#rx-eq').textContent = r.equation;
      container.querySelector('#rx-cond').textContent = `Điều kiện: ${r.condition}  •  ${r.type}`;

      container.querySelector('#rx-balance-row').innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <span style="font-size:11.5px;color:var(--text-muted);font-weight:600">Kiểm chứng bảo toàn nguyên tử:</span>
          ${Object.entries(r.atomBalance).map(([el, val]) => `<span class="badge badge-chemistry">${el}: ${val}</span>`).join('')}
        </div>
        <span class="badge badge-amber">${r.deltaNote}</span>
      `;

      container.querySelector('#rx-info').innerHTML = `
        <div style="font-size:12px;font-weight:700;color:var(--chemistry);text-transform:uppercase;margin-bottom:8px">Hiện tượng &amp; Bản chất</div>
        <p style="font-size:12.8px;color:var(--text-primary);margin-bottom:8px"><strong>Hiện tượng:</strong> ${r.phenomenon}</p>
        <p style="font-size:12.5px;color:var(--text-secondary)"><strong>Bản chất hóa học:</strong> ${r.mechanism}</p>
      `;

      const renderSet = (arr, title) => `
        <div style="margin-bottom:8px">
          <div style="font-size:11px;color:var(--text-muted);font-weight:700;margin-bottom:5px">${title}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${arr.map((m) => `<span class="badge" style="border-color:${m.color}55;color:${m.color}">${m.count} × ${m.label}</span>`).join('')}
          </div>
        </div>
      `;
      container.querySelector('#rx-mols').innerHTML = renderSet(r.beforeMols, 'PHÂN TỬ TRƯỚC PHẢN ỨNG') + renderSet(r.afterMols, 'PHÂN TỬ SAU PHẢN ỨNG');

      ScienceLab.app.setLiveContext({
        route: 'chemistry', subject: 'chemistry', simName: 'Phản ứng: ' + r.title,
        summary: r.phenomenon,
        params: { 'Phương trình': r.equation, 'Điều kiện': r.condition, 'Loại': r.type }
      });
    }

    function drawFrame() {
      const r = getCur();
      if (running) {
        progress = Math.min(1, progress + 0.008);
        if (Math.random() < 0.45) {
          particles.push({
            x: 380 + (Math.random() - 0.5) * 90,
            y: r.visual.startsWith('flame') ? 215 : 240,
            vy: -1.4 - Math.random() * 2.2,
            vx: (Math.random() - 0.5) * 0.9,
            r: 3 + Math.random() * 5,
            life: 1
          });
        }
      }
      particles = particles.filter((p) => { p.x += p.vx; p.y += p.vy; p.life -= 0.018; return p.life > 0; });

      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Lab bench surface
      ctx.fillStyle = '#0e1f38'; ctx.fillRect(0, 290, w, h - 290);
      ctx.strokeStyle = 'rgba(148,163,184,0.25)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 290); ctx.lineTo(w, 290); ctx.stroke();

      // Draw central vessel depending on visual type
      const cx = w / 2, botY = 288;
      if (r.visual.startsWith('flame')) {
        // Gas burner nozzle
        ctx.fillStyle = '#334155'; ctx.fillRect(cx - 24, botY - 68, 48, 68);
        ctx.fillStyle = '#475569'; ctx.fillRect(cx - 46, botY - 12, 92, 12);
        if (progress > 0) {
          const flH = 65 + progress * 75 + Math.sin(Date.now() * 0.02) * 8;
          const outer = r.visual === 'flame_blue' ? 'rgba(56,189,248,0.85)' : 'rgba(251,191,36,0.88)';
          const inner = r.visual === 'flame_blue' ? '#e0f2fe' : '#fff7ed';
          const grad = ctx.createRadialGradient(cx, botY - 72 - flH * 0.3, 6, cx, botY - 72 - flH * 0.35, flH * 0.72);
          grad.addColorStop(0, inner); grad.addColorStop(0.45, outer); grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.ellipse(cx, botY - 72 - flH * 0.35, 34 + progress * 16, flH * 0.62, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#cbd5e1'; ctx.font = '600 12.5px "Be Vietnam Pro"'; ctx.textAlign = 'center';
        ctx.fillText(r.visual === 'flame_blue' ? 'Ngọn lửa xanh đặc trưng (CH₄ cháy hoàn toàn)' : 'Ngọn lửa sáng vàng (hàm lượng C cao hơn)', cx, 50);
        ctx.textAlign = 'left';
      } else {
        // Beaker glass
        const bx = cx - 95, by = 115, bw = 190, bh = 173;
        // Liquid color transition
        let liqColor = 'rgba(56,189,248,0.32)';
        if (r.visual === 'decolorize') {
          const alpha = 0.72 * (1 - progress);
          liqColor = `rgba(217, 119, 6, ${Math.max(0.1, alpha)})`;
          if (progress > 0.75) liqColor = 'rgba(203,213,225,0.22)';
        } else if (r.visual === 'ester_layer') {
          liqColor = 'rgba(56,189,248,0.3)';
        }
        ctx.fillStyle = liqColor;
        ctx.fillRect(bx + 4, by + 65, bw - 8, bh - 68);

        // Floating ester layer
        if (r.visual === 'ester_layer' && progress > 0.15) {
          const lh = 34 * Math.min(1, (progress - 0.15) / 0.85);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
          ctx.fillRect(bx + 4, by + 65 - lh, bw - 8, lh);
          ctx.fillStyle = '#fde68a'; ctx.font = '600 12px "Be Vietnam Pro"';
          ctx.fillText('Lớp Ester thơm (CH₃COOC₂H₅) nổi lên trên', bx - 25, by + 40);
        }

        // Solid reactant (Na or CaCO3)
        if (r.visual === 'bubbles' || r.visual === 'bubbles_strong') {
          const sSize = Math.max(4, 24 * (1 - progress * 0.82));
          ctx.fillStyle = r.visual === 'bubbles' ? '#818cf8' : '#e2e8f0';
          ctx.fillRect(cx - sSize, botY - 12 - sSize * 0.6, sSize * 2, sSize * 0.8);
          ctx.fillStyle = '#cbd5e1'; ctx.font = '600 12px "Be Vietnam Pro"'; ctx.textAlign = 'center';
          ctx.fillText(r.visual === 'bubbles' ? 'Mẩu Na tan dần + sủi bọt khí H₂↑' : 'Đá vôi CaCO₃ tan dần + sủi khí CO₂↑', cx, 50);
          ctx.textAlign = 'left';
        }

        if (r.visual === 'decolorize') {
          ctx.fillStyle = progress > 0.85 ? '#34d399' : '#fbbf24'; ctx.font = '600 12.5px "Be Vietnam Pro"'; ctx.textAlign = 'center';
          ctx.fillText(progress > 0.85 ? '✓ Dung dịch Br₂ đã mất màu hoàn toàn!' : `Sục khí C₂H₄ vào dd Br₂ — Mức độ mất màu: ${Math.round(progress * 100)}%`, cx, 50);
          ctx.textAlign = 'left';
        }

        // Beaker outline
        ctx.strokeStyle = 'rgba(226,232,240,0.6)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by);
        ctx.stroke();

        // Gas bubbles rising
        particles.forEach((p) => {
          ctx.fillStyle = `rgba(241,245,249,${p.life * 0.7})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Progress bar inside canvas top-right
      ctx.fillStyle = 'rgba(15,32,56,0.85)'; ctx.fillRect(w - 190, 16, 170, 38);
      ctx.strokeStyle = 'rgba(148,163,184,0.2)'; ctx.strokeRect(w - 190, 16, 170, 38);
      ctx.fillStyle = '#94a3b8'; ctx.font = '600 10.5px "Be Vietnam Pro"';
      ctx.fillText(`Tiến trình phản ứng: ${Math.round(progress * 100)}%`, w - 180, 32);
      ctx.fillStyle = 'rgba(148,163,184,0.2)'; ctx.fillRect(w - 180, 40, 150, 6);
      ctx.fillStyle = '#34d399'; ctx.fillRect(w - 180, 40, 150 * progress, 6);

      // Floating reaction status text
      if (progress >= 1) {
        ctx.fillStyle = '#34d399'; ctx.font = '700 13px "Be Vietnam Pro"';
        ctx.fillText('✓ Phản ứng hoàn tất', 24, 34);
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    container.querySelectorAll('#rx-list .chip').forEach((b) => {
      b.onclick = () => {
        selectedId = b.dataset.id;
        container.querySelectorAll('#rx-list .chip').forEach((x) => {
          const act = x === b; x.classList.toggle('active', act); x.classList.toggle('chem', act);
        });
        resetReaction(); updateDetails();
      };
    });
    container.querySelector('#rx-start').onclick = () => {
      if (progress >= 1) progress = 0;
      running = !running;
      container.querySelector('#rx-start').innerHTML = running ? `${ScienceLab.ui.icon('pause')} Tạm dừng` : `${ScienceLab.ui.icon('play')} Tiếp tục`;
    };
    container.querySelector('#rx-reset').onclick = resetReaction;
    container.querySelector('#rx-save').onclick = () => {
      const r = getCur();
      ScienceLab.ui.openSaveNotebookModal({
        title: r.title, subject: 'chemistry', labId: 'rx-' + r.id,
        params: { 'Chất tham gia': r.reactants, 'Điều kiện': r.condition },
        results: { 'Phương trình': r.equation, 'Hiện tượng': r.phenomenon.slice(0, 70) + '...' }
      });
    };

    updateDetails();
    drawFrame();

    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  return { mount };
})();
