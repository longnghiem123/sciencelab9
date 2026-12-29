// ScienceLab 9 – Biology: Animated Cell Division Lab (Mitosis & Meiosis I/II with exact NST counts)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.cellDivision = (function () {
  const MITOSIS_STAGES = [
    { key: 'interphase', name: 'Kỳ trung gian', desc: 'DNA và NST nhân đôi từ trạng thái đơn (2n) sang kép (2n kép). Màng nhân còn nguyên vẹn.', nst: (n2) => `${n2} NST kép`, chromatid: (n2) => `${n2 * 2}`, state: 'Kép (sợi mảnh)' },
    { key: 'prophase', name: 'Kỳ đầu', desc: 'NST kép bắt đầu đóng xoắn co ngắn rõ rệt. Màng nhân tiêu biến dần, thoi phân bào hình thành.', nst: (n2) => `${n2} NST kép`, chromatid: (n2) => `${n2 * 2}`, state: 'Kép' },
    { key: 'metaphase', name: 'Kỳ giữa', desc: 'Các NST kép đóng xoắn cực đại và xếp thành 1 hàng trên mặt phẳng xích đạo của thoi phân bào.', nst: (n2) => `${n2} NST kép`, chromatid: (n2) => `${n2 * 2}`, state: 'Kép (cực đại)' },
    { key: 'anaphase', name: 'Kỳ sau', desc: 'Mỗi NST kép tách tâm động thành 2 NST đơn phân li đồng đều về 2 cực tế bào.', nst: (n2) => `${n2 * 2} NST đơn`, chromatid: () => '0', state: 'Đơn (4n)' },
    { key: 'telophase', name: 'Kỳ cuối → 2 TB con', desc: 'Màng nhân hình thành lại, tế bào chất phân chia tạo 2 tế bào con có bộ NST 2n giống hệt mẹ.', nst: (n2) => `2 × (${n2} NST đơn)`, chromatid: () => '0', state: '2 TB con (2n)' }
  ];

  const MEIOSIS_STAGES = [
    { key: 'p1', name: 'Kỳ đầu I (Tiếp hợp)', desc: 'Các cặp NST tương đồng bắt đôi (tiếp hợp) và có thể trao đổi chéo tạo biến dị tổ hợp.', nst: (n2) => `${n2} NST kép`, chromatid: (n2) => `${n2 * 2}`, state: 'Kép (bắt đôi)' },
    { key: 'm1', name: 'Kỳ giữa I (Xếp 2 hàng)', desc: 'Các cặp NST tương đồng kép xếp thành 2 hàng trên mặt phẳng xích đạo.', nst: (n2) => `${n2} NST kép`, chromatid: (n2) => `${n2 * 2}`, state: 'Kép (2 hàng)' },
    { key: 'a1', name: 'Kỳ sau I (Phân li cặp)', desc: 'Mỗi NST kép trong cặp tương đồng phân li về 1 cực (tâm động CHƯA tách nhau!).', nst: (n2) => `${n2} NST kép`, chromatid: (n2) => `${n2 * 2}`, state: 'Kép' },
    { key: 't1', name: 'Kỳ cuối I → 2 TB (n kép)', desc: 'Kết thúc GP I tạo 2 tế bào con, mỗi tế bào chứa bộ NST đơn bội kép (n kép).', nst: (n2) => `2 × (${n2 / 2} kép)`, chromatid: (n2) => `${n2 / 2 * 2}/TB`, state: 'n kép' },
    { key: 'm2', name: 'Kỳ giữa II', desc: 'Tại mỗi tế bào con, n NST kép xếp thành 1 hàng trên mặt phẳng xích đạo.', nst: (n2) => `${n2 / 2} kép / TB`, chromatid: (n2) => `${n2} / TB`, state: 'n kép (1 hàng)' },
    { key: 'a2', name: 'Kỳ sau II (Tách cromatit)', desc: 'Tâm động tách ra, các cromatit trở thành NST đơn phân li về 2 cực.', nst: (n2) => `${n2} đơn / TB`, chromatid: () => '0', state: '2n đơn / TB' },
    { key: 't2', name: 'Kỳ cuối II → 4 TB con (n)', desc: 'Tạo thành 4 tế bào con (giao tử) có bộ NST đơn bội (n), giảm đi một nửa so với tế bào mẹ.', nst: (n2) => `4 × (${n2 / 2} đơn)`, chromatid: () => '0', state: '4 TB con (n)' }
  ];

  function mount(container) {
    let mode = 'mitosis'; // mitosis | meiosis
    let stageIdx = 0;
    let n2 = 4;

    container.innerHTML = `
      <div class="chip-row" id="div-tabs" style="margin-bottom:14px">
        <button class="chip active bio" data-m="mitosis">Nguyên phân (Mitosis)</button>
        <button class="chip" data-m="meiosis">Giảm phân I &amp; II (Meiosis)</button>
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-biology">Phân bào</span>
              <span id="div-title">Nguyên phân – Kỳ trung gian</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <select id="div-2n" style="padding:5px 8px;font-size:12px">
                <option value="2">2n = 2</option>
                <option value="4" selected>2n = 4</option>
                <option value="6">2n = 6</option>
              </select>
              <button class="btn btn-sm" id="div-save">${ScienceLab.ui.icon('save')} Lưu</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0;min-height:375px">
            <canvas id="div-canvas" width="760" height="375"></canvas>
          </div>
          <div class="canvas-footer">
            <button class="btn btn-sm" id="div-prev">← Kỳ trước</button>
            <div class="chip-row" id="div-dots"></div>
            <button class="btn btn-sm btn-biology" id="div-next">Kỳ tiếp →</button>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact" id="div-metrics"></div>
          <div class="card card-compact" id="div-explain"></div>
          <div class="card card-compact">
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px">So sánh nhanh</div>
            <table class="sci-table" style="font-size:11.8px">
              <tr><th>Đặc điểm</th><th>Nguyên phân</th><th>Giảm phân</th></tr>
              <tr><td>Loại tế bào</td><td>Sinh dưỡng</td><td>Sinh dục chín</td></tr>
              <tr><td>Số lần PB</td><td>1 lần</td><td>2 lần</td></tr>
              <tr><td>Kết quả</td><td>2 TB (2n)</td><td>4 TB (n)</td></tr>
            </table>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#div-canvas');
    const ctx = canvas.getContext('2d');
    const getStages = () => (mode === 'mitosis' ? MITOSIS_STAGES : MEIOSIS_STAGES);

    function drawMiniChr(x, y, col, dup, horiz) {
      ctx.save(); ctx.translate(x, y); if (horiz) ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = col; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      if (dup) {
        ctx.beginPath(); ctx.moveTo(-7, -19); ctx.lineTo(7, 19); ctx.moveTo(7, -19); ctx.lineTo(-7, 19); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
      }
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawCellOutline(cx, cy, rx, ry) {
      ctx.fillStyle = 'rgba(139,92,246,0.08)';
      ctx.strokeStyle = 'rgba(167,139,250,0.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Spindle poles
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(cx - rx + 24, cy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + rx - 24, cy, 5.5, 0, Math.PI * 2); ctx.fill();
    }

    function render() {
      const stages = getStages();
      if (stageIdx >= stages.length) stageIdx = 0;
      const st = stages[stageIdx];

      container.querySelector('#div-title').textContent = `${mode === 'mitosis' ? 'Nguyên phân' : 'Giảm phân'} – ${st.name}`;
      container.querySelector('#div-dots').innerHTML = stages.map((s, i) => `<button class="chip ${i === stageIdx ? 'active bio' : ''}" data-i="${i}">${i + 1}</button>`).join('');
      container.querySelectorAll('#div-dots .chip').forEach((b) => { b.onclick = () => { stageIdx = Number(b.dataset.i); render(); }; });

      container.querySelector('#div-metrics').innerHTML = `
        <div style="font-size:12px;font-weight:700;color:var(--biology);text-transform:uppercase;margin-bottom:8px">Số liệu NST chính xác (2n = ${n2})</div>
        <div class="metric-grid">
          <div class="metric-box"><div class="metric-label">Số NST</div><div class="metric-value" style="color:var(--biology);font-size:13.5px">${st.nst(n2)}</div></div>
          <div class="metric-box"><div class="metric-label">Số Cromatit</div><div class="metric-value">${st.chromatid(n2)}</div></div>
          <div class="metric-box" style="grid-column:1/-1"><div class="metric-label">Trạng thái</div><div class="metric-value" style="font-size:13px;color:var(--chemistry)">${st.state}</div></div>
        </div>
      `;
      container.querySelector('#div-explain').innerHTML = `<div class="sci-info" style="border-color:var(--biology-border)"><strong>${st.name}:</strong> ${st.desc}</div>`;

      // Canvas drawing
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      const colors = ['#38bdf8', '#fb7185', '#34d399', '#c084fc', '#fbbf24', '#2dd4bf'];

      if (mode === 'mitosis') {
        if (st.key === 'telophase') {
          drawCellOutline(cx - 165, cy, 132, 120);
          drawCellOutline(cx + 165, cy, 132, 120);
          for (let i = 0; i < n2; i++) {
            const yy = cy - ((n2 - 1) * 32) / 2 + i * 32;
            drawMiniChr(cx - 165, yy, colors[i % colors.length], false, true);
            drawMiniChr(cx + 165, yy, colors[i % colors.length], false, true);
          }
        } else {
          drawCellOutline(cx, cy, 225, 145);
          if (st.key === 'metaphase') {
            ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(203,213,225,0.4)';
            ctx.beginPath(); ctx.moveTo(cx, cy - 135); ctx.lineTo(cx, cy + 135); ctx.stroke(); ctx.restore();
            for (let i = 0; i < n2; i++) {
              const yy = cy - ((n2 - 1) * 44) / 2 + i * 44;
              drawMiniChr(cx, yy, colors[i % colors.length], true, false);
            }
          } else if (st.key === 'anaphase') {
            for (let i = 0; i < n2; i++) {
              const yy = cy - ((n2 - 1) * 42) / 2 + i * 42;
              drawMiniChr(cx - 105, yy, colors[i % colors.length], false, true);
              drawMiniChr(cx + 105, yy, colors[i % colors.length], false, true);
            }
          } else {
            for (let i = 0; i < n2; i++) {
              const ang = (i / n2) * Math.PI * 2;
              drawMiniChr(cx + Math.cos(ang) * 70, cy + Math.sin(ang) * 55, colors[i % colors.length], true, false);
            }
          }
        }
      } else {
        // Meiosis I & II
        const half = n2 / 2;
        if (st.key === 'p1' || st.key === 'm1' || st.key === 'a1') {
          drawCellOutline(cx, cy, 230, 145);
          for (let i = 0; i < half; i++) {
            const yy = cy - ((half - 1) * 62) / 2 + i * 62;
            const sep = st.key === 'a1' ? 115 : st.key === 'm1' ? 30 : 20;
            drawMiniChr(cx - sep, yy, '#38bdf8', true, false);
            drawMiniChr(cx + sep, yy, '#fb7185', true, false);
          }
        } else if (st.key === 't1' || st.key === 'm2' || st.key === 'a2') {
          drawCellOutline(cx - 170, cy, 132, 120);
          drawCellOutline(cx + 170, cy, 132, 120);
          [cx - 170, cx + 170].forEach((ccx, idx) => {
            const c = idx === 0 ? '#38bdf8' : '#fb7185';
            for (let i = 0; i < half; i++) {
              const yy = cy - ((half - 1) * 48) / 2 + i * 48;
              if (st.key === 'a2') {
                drawMiniChr(ccx - 52, yy, c, false, true);
                drawMiniChr(ccx + 52, yy, c, false, true);
              } else {
                drawMiniChr(ccx, yy, c, true, false);
              }
            }
          });
        } else {
          // 4 haploid gametes
          const pos = [[150, 110], [610, 110], [150, 265], [610, 265]];
          pos.forEach(([px, py], idx) => {
            drawCellOutline(px, py, 96, 68);
            const c = idx < 2 ? '#38bdf8' : '#fb7185';
            for (let i = 0; i < half; i++) {
              const xx = px - ((half - 1) * 28) / 2 + i * 28;
              drawMiniChr(xx, py, c, false, false);
            }
            ctx.fillStyle = '#cbd5e1'; ctx.font = '700 11px "JetBrains Mono"'; ctx.textAlign = 'center';
            ctx.fillText(`n = ${half}`, px, py + 54);
          });
          ctx.textAlign = 'left';
        }
      }

      ScienceLab.app.setLiveContext({
        route: 'biology', subject: 'biology', simName: `Phân bào (${st.name})`,
        summary: st.desc,
        params: { 'Chế độ': mode === 'mitosis' ? 'Nguyên phân' : 'Giảm phân', '2n': n2, 'Số NST': st.nst(n2), 'Cromatit': st.chromatid(n2) }
      });
    }

    container.querySelectorAll('#div-tabs .chip').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m; stageIdx = 0;
        container.querySelectorAll('#div-tabs .chip').forEach((x) => {
          const act = x === b; x.classList.toggle('active', act); x.classList.toggle('bio', act);
        });
        render();
      };
    });
    container.querySelector('#div-2n').onchange = (e) => { n2 = Number(e.target.value); render(); };
    container.querySelector('#div-prev').onclick = () => { stageIdx = Math.max(0, stageIdx - 1); render(); };
    container.querySelector('#div-next').onclick = () => { stageIdx = Math.min(getStages().length - 1, stageIdx + 1); render(); };
    container.querySelector('#div-save').onclick = () => {
      const st = getStages()[stageIdx];
      ScienceLab.ui.openSaveNotebookModal({
        title: `${mode === 'mitosis' ? 'Nguyên phân' : 'Giảm phân'} – ${st.name}`, subject: 'biology', labId: 'div-' + mode,
        params: { 'Bộ NST': '2n = ' + n2, 'Giai đoạn': st.name },
        results: { 'Số NST': st.nst(n2), 'Cromatit': st.chromatid(n2) }
      });
    };

    render();
    return () => {};
  }

  return { mount };
})();
