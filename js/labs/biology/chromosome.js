// ScienceLab 9 – Biology: Chromosome Multi-Scale Zoom & Karyotype Lab
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.chromosome = (function () {
  const LEVELS = [
    { name: 'DNA xoắn kép', scale: '2 nm', desc: 'Chuỗi xoắn kép mang trình tự các gene quy định tính trạng di truyền.' },
    { name: 'Nucleosome (DNA + Histone)', scale: '11 nm', desc: 'Đoạn DNA (~147 cặp base) quấn quanh lõi 8 phân tử protein Histone như chuỗi hạt.' },
    { name: 'Sợi nhiễm sắc (Chromatin)', scale: '30 nm', desc: 'Chuỗi nucleosome xếp cuộn tạo sợi mảnh nằm rải rác trong nhân tế bào ở kỳ trung gian.' },
    { name: 'Vòng siêu xoắn (Solenoid/Loop)', scale: '300 nm', desc: 'Sợi nhiễm sắc bắt đầu đóng xoắn cực đại khi tế bào bước vào kỳ đầu phân bào.' },
    { name: 'Nhiễm sắc thể kép (Metaphase)', scale: '1400 nm', desc: 'Cấu trúc gồm 2 cromatit chị em giống hệt nhau dính với nhau tại tâm động — quan sát rõ nhất ở kỳ giữa!' }
  ];

  function mount(container) {
    let zoomLevel = 4; // 0..4
    let isDuplicated = true;
    let species = 'human'; // human 2n=46 | pea 2n=14 | fly 2n=8
    let showHaploid = false;

    container.innerHTML = `
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-biology">Nhiễm sắc thể</span>
              <span id="chr-title">Từ DNA đến Nhiễm sắc thể</span>
            </div>
            <div class="chip-row">
              <button class="chip ${isDuplicated ? 'active bio' : ''}" id="chr-dup">NST kép</button>
              <button class="chip ${!isDuplicated ? 'active bio' : ''}" id="chr-single">NST đơn</button>
              <button class="chip ${!showHaploid ? 'active bio' : ''}" id="chr-2n">Lưỡng bội (2n)</button>
              <button class="chip ${showHaploid ? 'active bio' : ''}" id="chr-n">Đơn bội (n)</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0;min-height:390px">
            <canvas id="chr-canvas" width="760" height="390"></canvas>
          </div>
          <div class="canvas-footer" style="display:block">
            <div class="control-group">
              <div class="control-label">
                <span>Thanh phóng đại cấp độ cấu trúc (DNA → Nhiễm sắc thể)</span>
                <span class="control-val" id="chr-lvl-lbl">Cấp 5: 1400 nm</span>
              </div>
              <input type="range" id="chr-zoom" min="0" max="4" step="1" value="${zoomLevel}" style="--slider-color:var(--biology)" />
            </div>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact" id="chr-level-card"></div>
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--biology);text-transform:uppercase;margin-bottom:8px">Bộ NST đặc trưng của loài</div>
            <div class="control-group">
              <select id="chr-species">
                <option value="human">Người (Homo sapiens): 2n = 46</option>
                <option value="pea">Đậu Hà Lan (Pisum sativum): 2n = 14</option>
                <option value="fly">Ruồi giấm (Drosophila): 2n = 8</option>
              </select>
            </div>
            <div id="chr-species-stats" class="metric-grid" style="margin-top:10px"></div>
          </div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span>Các cấp độ co xoắn được minh họa trực quan giúp học sinh hình dung mối quan hệ giữa DNA, gene và nhiễm sắc thể.</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#chr-canvas');
    const ctx = canvas.getContext('2d');

    function getSpeciesData() {
      if (species === 'pea') return { name: 'Đậu Hà Lan', n2: 14 };
      if (species === 'fly') return { name: 'Ruồi giấm', n2: 8 };
      return { name: 'Người', n2: 46 };
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const lvl = LEVELS[zoomLevel];
      container.querySelector('#chr-lvl-lbl').textContent = `Cấp ${zoomLevel + 1}: ${lvl.name} (${lvl.scale})`;
      container.querySelector('#chr-level-card').innerHTML = `
        <span class="badge badge-biology" style="margin-bottom:6px">Kích thước ~ ${lvl.scale}</span>
        <h4 style="font-size:15px;margin-bottom:6px">${lvl.name}</h4>
        <p style="font-size:12.6px;color:var(--text-secondary)">${lvl.desc}</p>
      `;

      const sp = getSpeciesData();
      const count = showHaploid ? sp.n2 / 2 : sp.n2;
      container.querySelector('#chr-species-stats').innerHTML = `
        <div class="metric-box"><div class="metric-label">Số lượng NST</div><div class="metric-value" style="color:var(--biology)">${count}</div></div>
        <div class="metric-box"><div class="metric-label">Số cromatit</div><div class="metric-value">${isDuplicated ? count * 2 : 0}</div></div>
        <div class="metric-box"><div class="metric-label">Số cặp tương đồng</div><div class="metric-value">${showHaploid ? 0 : sp.n2 / 2}</div></div>
        <div class="metric-box"><div class="metric-label">Tình trạng</div><div class="metric-value" style="font-size:12px">${showHaploid ? 'Đơn bội (n)' : 'Lưỡng bội (2n)'}</div></div>
      `;

      const cx = w * 0.5, cy = h * 0.5;
      if (zoomLevel === 0) {
        // Double helix strand
        for (let i = 0; i < 46; i++) {
          const x = 90 + i * 13;
          const y1 = cy + Math.sin(i * 0.32) * 58;
          const y2 = cy - Math.sin(i * 0.32) * 58;
          ctx.strokeStyle = 'rgba(226,232,240,0.4)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(x, y1, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#a78bfa'; ctx.beginPath(); ctx.arc(x, y2, 5.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#cbd5e1'; ctx.font = '700 13px "Be Vietnam Pro"';
        ctx.fillText('Mạch xoắn kép DNA (Đường kính ≈ 2 nm)', 210, 48);
      } else if (zoomLevel === 1) {
        // Beads on a string: Histone octamers wrapped with DNA
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(60, cy); ctx.lineTo(w - 60, cy); ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const bx = 140 + i * 120;
          const grad = ctx.createRadialGradient(bx - 10, cy - 10, 4, bx, cy, 34);
          grad.addColorStop(0, '#fde68a'); grad.addColorStop(1, '#b45309');
          ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(bx, cy, 32, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(bx, cy, 38, 18, -0.35, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#071326'; ctx.font = '700 10.5px "Be Vietnam Pro"'; ctx.textAlign = 'center';
          ctx.fillText('Histone', bx, cy + 4);
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fde68a'; ctx.font = '700 13px "Be Vietnam Pro"';
        ctx.fillText('Nucleosome: DNA quấn quanh lõi protein Histone (11 nm)', 175, 48);
      } else if (zoomLevel === 2 || zoomLevel === 3) {
        // Coiled chromatin fiber / supercoil loops
        ctx.strokeStyle = zoomLevel === 2 ? '#a78bfa' : '#c084fc';
        ctx.lineWidth = zoomLevel === 2 ? 12 : 16; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let t = 0; t <= 160; t++) {
          const ang = t * 0.35;
          const x = 85 + t * 3.7;
          const y = cy + Math.sin(ang) * (zoomLevel === 2 ? 52 : 95) + Math.cos(ang * 0.5) * 18;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = '#c4b5fd'; ctx.font = '700 13px "Be Vietnam Pro"';
        ctx.fillText(`${lvl.name} (${lvl.scale})`, 230, 48);
      } else {
        // Full X-shaped chromosome(s) or single chromatids + homologous pair preview
        const drawChr = (x, y, scale, dup, col) => {
          ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
          ctx.lineWidth = 28; ctx.lineCap = 'round'; ctx.strokeStyle = col;
          if (dup) {
            ctx.beginPath(); ctx.moveTo(-26, -88); ctx.quadraticCurveTo(-8, 0, -28, 88); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(26, -88); ctx.quadraticCurveTo(8, 0, 28, 88); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.moveTo(0, -88); ctx.quadraticCurveTo(-6, 0, 0, 88); ctx.stroke();
          }
          // Centromere
          ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        };

        if (showHaploid) {
          drawChr(cx, cy, 1.1, isDuplicated, '#8b5cf6');
          ctx.fillStyle = '#c4b5fd'; ctx.font = '700 13px "Be Vietnam Pro"'; ctx.textAlign = 'center';
          ctx.fillText(isDuplicated ? '1 NST kép (trong bộ đơn bội n)' : '1 NST đơn (trong bộ đơn bội n)', cx, 44);
        } else {
          drawChr(cx - 105, cy, 1.05, isDuplicated, '#8b5cf6');
          drawChr(cx + 105, cy, 1.05, isDuplicated, '#38bdf8');
          ctx.fillStyle = '#cbd5e1'; ctx.font = '700 13px "Be Vietnam Pro"'; ctx.textAlign = 'center';
          ctx.fillText('Cặp NST tương đồng (1 chiếc từ Bố – 1 chiếc từ Mẹ)', cx, 44);
        }
        ctx.fillStyle = '#fbbf24'; ctx.font = '600 12px "Be Vietnam Pro"';
        ctx.fillText('● Tâm động (Centromere)', cx, h - 26);
        ctx.textAlign = 'left';
      }

      ScienceLab.app.setLiveContext({
        route: 'biology', subject: 'biology', simName: 'Cấu trúc Nhiễm sắc thể',
        summary: `Cấp độ ${lvl.name} (${lvl.scale}), loài ${sp.name} (2n=${sp.n2}).`,
        params: { 'Cấp độ': lvl.name, 'Loài': sp.name, 'Số NST': count, 'Trạng thái': isDuplicated ? 'NST kép' : 'NST đơn' }
      });
    }

    container.querySelector('#chr-zoom').addEventListener('input', (e) => { zoomLevel = Number(e.target.value); draw(); });
    container.querySelector('#chr-species').onchange = (e) => { species = e.target.value; draw(); };
    container.querySelector('#chr-dup').onclick = () => {
      isDuplicated = true;
      container.querySelector('#chr-dup').classList.add('active', 'bio');
      container.querySelector('#chr-single').classList.remove('active', 'bio');
      draw();
    };
    container.querySelector('#chr-single').onclick = () => {
      isDuplicated = false;
      container.querySelector('#chr-single').classList.add('active', 'bio');
      container.querySelector('#chr-dup').classList.remove('active', 'bio');
      draw();
    };
    container.querySelector('#chr-2n').onclick = () => {
      showHaploid = false;
      container.querySelector('#chr-2n').classList.add('active', 'bio');
      container.querySelector('#chr-n').classList.remove('active', 'bio');
      draw();
    };
    container.querySelector('#chr-n').onclick = () => {
      showHaploid = true;
      container.querySelector('#chr-n').classList.add('active', 'bio');
      container.querySelector('#chr-2n').classList.remove('active', 'bio');
      draw();
    };

    draw();
    return () => {};
  }

  return { mount };
})();
