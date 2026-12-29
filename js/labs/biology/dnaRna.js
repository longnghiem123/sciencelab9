// ScienceLab 9 – Biology: 3D DNA & RNA Explorer, Replication & Transcription Lab
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.dnaRna = (function () {
  const BASE_COLOR = { A: '#34d399', T: '#fb7185', G: '#38bdf8', C: '#fbbf24', U: '#a78bfa' };
  const COMP_DNA = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const COMP_RNA = { A: 'U', T: 'A', G: 'C', C: 'G' };

  function mount(container) {
    let mode = 'dna'; // dna | replication | rna | transcription
    let sequence = 'ATGCGTTAGCA';
    let animStep = 0; // 0..1 for replication/transcription
    let playing = true;
    const viewState = { rotX: 0.12, rotY: 0.3, zoom: 1.0, autoRotate: true, unitScale: 62, camZ: 8.5, bondScale: 0.72 };
    let rafId = null;
    let detachOrbit = null;

    container.innerHTML = `
      <div class="chip-row" id="bio-dna-tabs" style="margin-bottom:14px">
        <button class="chip active bio" data-m="dna">DNA Explorer (3D Xoắn kép)</button>
        <button class="chip" data-m="replication">Nhân đôi DNA (Replication)</button>
        <button class="chip" data-m="rna">RNA Explorer (U thay T)</button>
        <button class="chip" data-m="transcription">Phiên mã (DNA → mRNA)</button>
      </div>
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-biology">Di truyền phân tử</span>
              <span id="dna-title">Cấu trúc xoắn kép DNA 3D</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm btn-biology" id="dna-play">${ScienceLab.ui.icon('pause')} Tạm dừng</button>
              <button class="btn btn-sm" id="dna-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
              <button class="btn btn-sm btn-ai" id="dna-ai">${ScienceLab.ui.icon('spark')} Hỏi AI</button>
            </div>
          </div>
          <div class="canvas-stage" style="padding:0;min-height:420px;position:relative">
            <canvas id="dna-canvas" width="760" height="430" style="cursor:grab"></canvas>
            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;flex-wrap:wrap">
              <span class="badge" style="color:${BASE_COLOR.A};border-color:${BASE_COLOR.A}55;background:rgba(7,16,31,0.8)">A (Adenine)</span>
              <span class="badge" style="color:${BASE_COLOR.T};border-color:${BASE_COLOR.T}55;background:rgba(7,16,31,0.8)">T (Thymine)</span>
              <span class="badge" style="color:${BASE_COLOR.G};border-color:${BASE_COLOR.G}55;background:rgba(7,16,31,0.8)">G (Guanine)</span>
              <span class="badge" style="color:${BASE_COLOR.C};border-color:${BASE_COLOR.C}55;background:rgba(7,16,31,0.8)">C (Cytosine)</span>
              <span class="badge" style="color:${BASE_COLOR.U};border-color:${BASE_COLOR.U}55;background:rgba(7,16,31,0.8)">U (Uracil – RNA)</span>
            </div>
          </div>
          <div class="canvas-footer" style="display:block">
            <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:6px">TRÌNH TỰ MẠCH KHUÔN &amp; MẠCH BỔ SUNG</div>
            <div id="dna-seq-display" style="font-family:var(--font-mono);font-size:13.5px;overflow-x:auto"></div>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--biology);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Chỉnh trình tự Nucleotide</div>
            <div class="control-group">
              <label class="control-label">Mạch gốc DNA (chỉ A, T, G, C)</label>
              <input type="text" id="dna-input" value="${sequence}" maxlength="18" style="font-family:var(--font-mono);text-transform:uppercase;letter-spacing:0.08em" />
            </div>
            <div class="chip-row" style="margin-top:8px">
              <button class="chip" id="dna-rand">Sinh ngẫu nhiên</button>
              <button class="chip" id="dna-restart-anim">Chạy lại quá trình</button>
            </div>
          </div>
          <div class="card card-compact" id="dna-stats"></div>
          <div class="card card-compact" id="dna-explain"></div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span>Mô hình minh họa 3D xoắn kép đơn giản hóa theo nguyên tắc bổ sung Watson–Crick (A=T có 2 liên kết H, G≡C có 3 liên kết H).</span>
          </div>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#dna-canvas');
    const ctx = canvas.getContext('2d');
    const titleEl = container.querySelector('#dna-title');
    const playBtn = container.querySelector('#dna-play');

    function buildHelixScene(isRNA) {
      const atoms = [];
      const bonds = [];
      const n = sequence.length;
      const radius = 1.45;
      const pitch = 0.56;
      const startY = -((n - 1) * pitch) / 2;

      for (let i = 0; i < n; i++) {
        const b1 = sequence[i];
        const ang = i * 0.58;
        const y = startY + i * pitch;
        const x1 = Math.cos(ang) * radius, z1 = Math.sin(ang) * radius;
        const idxBack1 = atoms.length;
        atoms.push({ x: x1, y, z: z1, r: 0.21, color: '#cbd5e1', label: '' });

        if (!isRNA) {
          const b2 = COMP_DNA[b1];
          const x2 = Math.cos(ang + Math.PI) * radius, z2 = Math.sin(ang + Math.PI) * radius;
          const idxBack2 = atoms.length;
          atoms.push({ x: x2, y, z: z2, r: 0.21, color: '#94a3b8', label: '' });

          const idxB1 = atoms.length;
          atoms.push({ x: x1 * 0.42, y, z: z1 * 0.42, r: 0.26, color: BASE_COLOR[b1], glow: BASE_COLOR[b1], label: b1 });
          const idxB2 = atoms.length;
          atoms.push({ x: x2 * 0.42, y, z: z2 * 0.42, r: 0.26, color: BASE_COLOR[b2], glow: BASE_COLOR[b2], label: b2 });

          bonds.push({ from: idxBack1, to: idxB1, order: 1, color: '#94a3b8' });
          bonds.push({ from: idxBack2, to: idxB2, order: 1, color: '#94a3b8' });
          // Hydrogen bonds (2 for A-T, 3 for G-C)
          bonds.push({ from: idxB1, to: idxB2, order: (b1 === 'G' || b1 === 'C') ? 3 : 2, dashed: true, color: '#e2e8f0' });

          if (i > 0) {
            bonds.push({ from: idxBack1 - 4, to: idxBack1, order: 1, color: '#a78bfa' });
            bonds.push({ from: idxBack2 - 4, to: idxBack2, order: 1, color: '#38bdf8' });
          }
        } else {
          const rnaBase = b1 === 'T' ? 'U' : b1;
          const idxB1 = atoms.length;
          atoms.push({ x: x1 * 0.48, y, z: z1 * 0.48, r: 0.27, color: BASE_COLOR[rnaBase], glow: BASE_COLOR[rnaBase], label: rnaBase });
          bonds.push({ from: idxBack1, to: idxB1, order: 1, color: '#a78bfa' });
          if (i > 0) bonds.push({ from: idxBack1 - 2, to: idxBack1, order: 1, color: '#a78bfa' });
        }
      }
      return { atoms, bonds };
    }

    function updatePanels() {
      const compDNA = sequence.split('').map((b) => COMP_DNA[b]).join('');
      const mRNA = sequence.split('').map((b) => COMP_RNA[b]).join('');
      const counts = { A: 0, T: 0, G: 0, C: 0 };
      sequence.split('').forEach((b) => { counts[b]++; counts[COMP_DNA[b]]++; });
      const totalN = sequence.length * 2;
      const hBonds = counts.A * 2 + counts.G * 3;

      const titles = {
        dna: 'Cấu trúc xoắn kép DNA 3D',
        replication: 'Quá trình Nhân đôi DNA (Bán bảo tồn)',
        rna: 'Cấu trúc mạch đơn RNA 3D',
        transcription: 'Quá trình Phiên mã (DNA → mRNA)'
      };
      titleEl.textContent = titles[mode];

      // Sequence pairing strip
      const secondLabel = mode === 'transcription' ? 'mRNA (5\'→3\')' : mode === 'rna' ? 'RNA đơn' : 'Mạch bổ sung';
      const secondSeq = mode === 'transcription' ? mRNA : mode === 'rna' ? sequence.replace(/T/g, 'U') : compDNA;
      container.querySelector('#dna-seq-display').innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
          <span style="min-width:110px;font-size:11px;color:var(--text-muted)">DNA khuôn (3'→5'):</span>
          ${sequence.split('').map((b) => `<span style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:6px;background:${BASE_COLOR[b]}22;color:${BASE_COLOR[b]};border:1px solid ${BASE_COLOR[b]}55;font-weight:700">${b}</span>`).join('')}
        </div>
        ${mode !== 'rna' ? `<div style="display:flex;align-items:center;gap:6px">
          <span style="min-width:110px;font-size:11px;color:var(--text-muted)">${secondLabel}:</span>
          ${secondSeq.split('').map((b) => `<span style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:6px;background:${BASE_COLOR[b]}22;color:${BASE_COLOR[b]};border:1px solid ${BASE_COLOR[b]}55;font-weight:700">${b}</span>`).join('')}
        </div>` : ''}
      `;

      container.querySelector('#dna-stats').innerHTML = `
        <div style="font-size:12px;font-weight:700;color:var(--biology);text-transform:uppercase;margin-bottom:8px">Thống kê Chargaff &amp; Liên kết H</div>
        <div class="metric-grid">
          <div class="metric-box"><div class="metric-label">Tổng số nu (2 mạch)</div><div class="metric-value">${totalN}</div></div>
          <div class="metric-box"><div class="metric-label">Liên kết Hydrogen</div><div class="metric-value" style="color:var(--biology)">${hBonds}</div></div>
          <div class="metric-box"><div class="metric-label">A = T</div><div class="metric-value" style="color:${BASE_COLOR.A}">${counts.A} (${((counts.A / totalN) * 100).toFixed(0)}%)</div></div>
          <div class="metric-box"><div class="metric-label">G = C</div><div class="metric-value" style="color:${BASE_COLOR.G}">${counts.G} (${((counts.G / totalN) * 100).toFixed(0)}%)</div></div>
        </div>
      `;

      const explainMap = {
        dna: 'Hai mạch polynucleotide liên kết với nhau theo <strong>nguyên tắc bổ sung</strong>: A liên kết T (2 liên kết H), G liên kết C (3 liên kết H).',
        replication: 'Enzyme tháo xoắn tách hai mạch DNA mẹ. Mỗi mạch làm khuôn tổng hợp một mạch mới theo NTBS → tạo <strong>2 phân tử DNA con giống hệt mẹ</strong> (bán bảo tồn).',
        rna: 'Khác với DNA (2 mạch, đường deoxyribose, có T), <strong>RNA chỉ có 1 mạch</strong>, đường ribose và chứa nucleotide <strong>Uracil (U)</strong> thay cho Thymine (T).',
        transcription: 'RNA Polymerase trượt trên mạch khuôn DNA (3\'→5\') để tổng hợp mạch <strong>mRNA (5\'→3\')</strong> theo nguyên tắc: <code>A→U, T→A, G→C, C→G</code>.'
      };
      container.querySelector('#dna-explain').innerHTML = `
        <div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px">Giải thích cơ chế</div>
        <div class="sci-info" style="border-color:var(--biology-border)">${explainMap[mode]}</div>
      `;

      ScienceLab.app.setLiveContext({
        route: 'biology', subject: 'biology', simName: titles[mode],
        summary: explainMap[mode].replace(/<[^>]+>/g, ''),
        params: { 'Mạch khuôn': sequence, 'Tổng N': totalN, 'Liên kết H': hBonds, 'A=T': counts.A, 'G=C': counts.G }
      });
    }

    function drawReplication2D(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      const n = sequence.length;
      const startX = 76, stepX = (w - 152) / Math.max(n - 1, 1);
      const midY = h / 2;
      const forkX = startX + animStep * (w - 120);

      ctx.fillStyle = '#a78bfa'; ctx.font = '700 13px "Be Vietnam Pro"';
      ctx.fillText(`Tiến độ nhân đôi DNA (Bán bảo tồn): ${Math.round(animStep * 100)}%`, 24, 62);

      // Draw DNA Polymerase fork bubble
      ctx.fillStyle = 'rgba(167,139,250,0.09)';
      ctx.beginPath(); ctx.ellipse(forkX, midY, 28, 120, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(167,139,250,0.45)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);

      for (let i = 0; i < n; i++) {
        const x = startX + i * stepX;
        const b1 = sequence[i];
        const b2 = COMP_DNA[b1];
        const sep = Math.max(0, Math.min(1, (forkX - x) / 110));
        const yTop = midY - 34 - sep * 84;
        const yBot = midY + 34 + sep * 84;

        // Parental backbone strands
        if (i > 0) {
          const px = startX + (i - 1) * stepX;
          const psep = Math.max(0, Math.min(1, (forkX - px) / 110));
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(px, midY - 34 - psep * 84); ctx.lineTo(x, yTop); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(px, midY + 34 + psep * 84); ctx.lineTo(x, yBot); ctx.stroke();
        }

        // Parental base nodes
        const drawBase = (bx, by, letter, isNew) => {
          ctx.fillStyle = isNew ? BASE_COLOR[letter] : '#1e293b';
          ctx.strokeStyle = BASE_COLOR[letter]; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = isNew ? '#071326' : '#f8fafc';
          ctx.font = '700 12px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(letter, bx, by);
        };
        drawBase(x, yTop, b1, false);
        drawBase(x, yBot, b2, false);

        if (sep < 0.15) {
          ctx.strokeStyle = 'rgba(226,232,240,0.4)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, yTop + 14); ctx.lineTo(x, yBot - 14); ctx.stroke(); ctx.setLineDash([]);
        } else if (sep > 0.65) {
          // Newly synthesized complementary daughter nucleotides!
          drawBase(x, yTop + 42, b2, true);
          drawBase(x, yBot - 42, b1, true);
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.setLineDash([2, 2]);
          ctx.beginPath(); ctx.moveTo(x, yTop + 14); ctx.lineTo(x, yTop + 28);
          ctx.moveTo(x, yBot - 14); ctx.lineTo(x, yBot - 28); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#38bdf8'; ctx.font = '600 11.5px "Be Vietnam Pro"';
      ctx.fillText('● Mạch cũ (của mẹ)', 24, h - 22);
      ctx.fillStyle = '#34d399';
      ctx.fillText('● Mạch mới tổng hợp (NTBS)', 180, h - 22);
    }

    function drawTranscription2D(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      const n = sequence.length;
      const startX = 76, stepX = (w - 152) / Math.max(n - 1, 1);
      const dnaY = 155, mrnaY = 265;
      const polyIdx = Math.floor(animStep * n);
      const polyX = startX + Math.min(n - 1, Math.max(0, animStep * (n - 1))) * stepX;

      ctx.fillStyle = '#a78bfa'; ctx.font = '700 13px "Be Vietnam Pro"';
      ctx.fillText(`RNA Polymerase đang phiên mã (DNA → mRNA): ${Math.round(animStep * 100)}%`, 24, 62);

      // RNA Polymerase glowing oval
      ctx.fillStyle = 'rgba(167,139,250,0.16)'; ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(polyX, (dnaY + mrnaY) / 2, 42, 85, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // DNA template strand backbone
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(startX - 20, dnaY); ctx.lineTo(w - 56, dnaY); ctx.stroke();

      for (let i = 0; i < n; i++) {
        const x = startX + i * stepX;
        const b = sequence[i];
        ctx.fillStyle = '#0f213b'; ctx.strokeStyle = BASE_COLOR[b]; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x, dnaY, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(b, x, dnaY);

        if (i <= polyIdx) {
          const rb = COMP_RNA[b];
          if (i > 0) {
            ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(startX + (i - 1) * stepX, mrnaY); ctx.lineTo(x, mrnaY); ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(226,232,240,0.45)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x, dnaY + 16); ctx.lineTo(x, mrnaY - 16); ctx.stroke(); ctx.setLineDash([]);

          ctx.fillStyle = BASE_COLOR[rb]; ctx.beginPath(); ctx.arc(x, mrnaY, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#071326'; ctx.fillText(rb, x, mrnaY);
        }
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#38bdf8'; ctx.font = '600 12px "Be Vietnam Pro"'; ctx.fillText('Mạch khuôn DNA (3\' → 5\')', 24, dnaY - 40);
      ctx.fillStyle = '#a78bfa'; ctx.fillText('Mạch mRNA đang tổng hợp (5\' → 3\') — A bắt cặp U!', 24, mrnaY + 52);
    }

    detachOrbit = ScienceLab.renderer3d.attachOrbitControls(canvas, viewState);

    function loop() {
      if (mode === 'dna' || mode === 'rna') {
        if (playing && !viewState.userDragging) viewState.rotY += 0.012;
        ScienceLab.renderer3d.renderScene(ctx, canvas.width, canvas.height, buildHelixScene(mode === 'rna'), viewState);
      } else {
        if (playing) {
          animStep += 0.0038;
          if (animStep > 1.05) animStep = 0;
        }
        if (mode === 'replication') drawReplication2D(ctx, canvas.width, canvas.height);
        else drawTranscription2D(ctx, canvas.width, canvas.height);
      }
      rafId = requestAnimationFrame(loop);
    }

    container.querySelectorAll('#bio-dna-tabs .chip').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m; animStep = 0;
        container.querySelectorAll('#bio-dna-tabs .chip').forEach((x) => {
          const act = x === b; x.classList.toggle('active', act); x.classList.toggle('bio', act);
        });
        updatePanels();
      };
    });

    container.querySelector('#dna-input').addEventListener('input', (e) => {
      const cleaned = e.target.value.toUpperCase().replace(/[^ATGC]/g, '');
      e.target.value = cleaned;
      if (cleaned.length >= 4) { sequence = cleaned; updatePanels(); }
    });
    container.querySelector('#dna-rand').onclick = () => {
      const bases = ['A', 'T', 'G', 'C'];
      sequence = Array.from({ length: 12 }, () => bases[Math.floor(Math.random() * 4)]).join('');
      container.querySelector('#dna-input').value = sequence;
      updatePanels();
    };
    container.querySelector('#dna-restart-anim').onclick = () => { animStep = 0; playing = true; };
    playBtn.onclick = () => {
      playing = !playing;
      playBtn.innerHTML = playing ? `${ScienceLab.ui.icon('pause')} Tạm dừng` : `${ScienceLab.ui.icon('play')} Tiếp tục`;
    };
    container.querySelector('#dna-save').onclick = () => {
      ScienceLab.ui.openSaveNotebookModal({
        title: titleEl.textContent, subject: 'biology', labId: 'dna-' + mode,
        params: { 'Mạch gốc DNA': sequence },
        results: { 'mRNA': sequence.split('').map((b) => COMP_RNA[b]).join(''), 'Chiều dài': sequence.length + ' cặp nu' }
      });
    };
    container.querySelector('#dna-ai').onclick = () => ScienceLab.aiDrawer.open('Giải thích nguyên tắc bổ sung và số liên kết hydrogen của đoạn DNA hiện tại!');

    updatePanels();
    loop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (detachOrbit) detachOrbit();
    };
  }

  return { mount };
})();
