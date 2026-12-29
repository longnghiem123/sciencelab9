// ScienceLab 9 – Chemistry: 3D Molecular Viewer & Organic Chemistry Explorer
window.ScienceLab = window.ScienceLab || {};
ScienceLab.labs = ScienceLab.labs || {};

ScienceLab.labs.moleculesLab = (function () {
  function mount(container, modeOrganic) {
    const list = modeOrganic
      ? ScienceLab.data.MOLECULES.filter((m) => ['ch4', 'c2h4', 'c2h5oh', 'ch3cooh', 'ester'].includes(m.id))
      : ScienceLab.data.MOLECULES;

    let selectedId = list[0].id;
    const viewState = { rotX: 0.35, rotY: 0.45, zoom: 1.0, autoRotate: true, spaceFill: false, hideLabels: false, unitScale: 84, camZ: 7.0 };
    let rafId = null;
    let detachOrbit = null;

    container.innerHTML = `
      <div class="lab-shell">
        <div class="lab-main-panel">
          <div class="canvas-header">
            <div class="canvas-title">
              <span class="badge badge-chemistry">${modeOrganic ? 'Hóa học hữu cơ' : 'Phân tử 3D'}</span>
              <span id="mol-title">Methane (CH₄)</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-sm" id="mol-save">${ScienceLab.ui.icon('save')} Lưu sổ tay</button>
              <button class="btn btn-sm btn-ai" id="mol-ai">${ScienceLab.ui.icon('spark')} Hỏi AI</button>
            </div>
          </div>

          <div class="canvas-stage" style="padding:0;min-height:420px;position:relative;">
            <canvas id="mol-canvas" width="760" height="430" style="cursor:grab"></canvas>
            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge" style="background:rgba(7,16,31,0.75)"><span style="width:9px;height:9px;border-radius:50%;background:#475569;display:inline-block"></span> C (Carbon)</span>
              <span class="badge" style="background:rgba(7,16,31,0.75)"><span style="width:9px;height:9px;border-radius:50%;background:#e2e8f0;display:inline-block"></span> H (Hydrogen)</span>
              <span class="badge" style="background:rgba(7,16,31,0.75)"><span style="width:9px;height:9px;border-radius:50%;background:#ef4444;display:inline-block"></span> O (Oxygen)</span>
            </div>
            <div style="position:absolute;bottom:10px;right:12px;font-size:11px;color:var(--text-muted);background:rgba(7,16,31,0.7);padding:3px 9px;border-radius:999px">
              Kéo chuột để xoay 3D • Cuộn để phóng to/thu nhỏ
            </div>
          </div>

          <div class="canvas-footer">
            <div class="chip-row">
              <button class="chip active chem" id="mol-mode-bs">Quả cầu &amp; Thanh nối</button>
              <button class="chip" id="mol-mode-sf">Mô hình đặc (Space-filling)</button>
              <button class="chip active chem" id="mol-autorot">Tự xoay 3D</button>
              <button class="chip" id="mol-labels">Ẩn/Hiện ký hiệu</button>
            </div>
            <button class="btn btn-sm" id="mol-reset-cam">${ScienceLab.ui.icon('reset')} Đặt lại góc nhìn</button>
          </div>
        </div>

        <div class="lab-side-panel">
          <div class="card card-compact">
            <div style="font-size:12px;font-weight:700;color:var(--chemistry);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Chọn phân tử</div>
            <div class="chip-row" id="mol-list">
              ${list.map((m) => `<button class="chip ${m.id === selectedId ? 'active chem' : ''}" data-id="${m.id}">${m.formula}</button>`).join('')}
            </div>
          </div>
          <div class="card card-compact" id="mol-info"></div>
          <div class="sci-note">
            <span>${ScienceLab.ui.icon('info')}</span>
            <span>Màu nguyên tử theo quy ước quốc tế CPK. Tỉ lệ bán kính và độ dài liên kết được chuẩn hóa để dễ quan sát 3D.</span>
          </div>
        </div>
      </div>

      ${modeOrganic ? `<div style="margin-top:18px" class="grid-3" id="org-cards"></div>` : ''}
    `;

    const canvas = container.querySelector('#mol-canvas');
    const ctx = canvas.getContext('2d');
    const titleEl = container.querySelector('#mol-title');
    const infoEl = container.querySelector('#mol-info');

    function getCurrent() {
      return list.find((m) => m.id === selectedId) || list[0];
    }

    function updateInfo() {
      const m = getCurrent();
      titleEl.textContent = `${m.name} – ${m.formula}`;
      infoEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <strong style="font-size:15px">${m.name}</strong>
          <span class="badge badge-chemistry">${m.category.toUpperCase()}</span>
        </div>
        <div class="formula-box chemistry" style="margin-bottom:10px">${m.structural}</div>
        <div class="metric-grid" style="margin-bottom:10px">
          <div class="metric-box"><div class="metric-label">Khối lượng mol (M)</div><div class="metric-value">${m.mass} g/mol</div></div>
          <div class="metric-box"><div class="metric-label">Nhiệt độ sôi</div><div class="metric-value">${m.bp}°C</div></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;font-size:12.5px;color:var(--text-secondary)">
          <div><strong style="color:var(--text-primary)">Hình học không gian:</strong> ${m.geometry}</div>
          <div><strong style="color:var(--text-primary)">Tính chất vật lý:</strong> ${m.physical}</div>
          <div><strong style="color:var(--text-primary)">Tính chất hóa học:</strong> ${m.chemical}</div>
          <div><strong style="color:var(--text-primary)">Ứng dụng đời sống:</strong> ${m.uses}</div>
        </div>
      `;
      ScienceLab.app.setLiveContext({
        route: 'chemistry', subject: 'chemistry', simName: `Phân tử 3D: ${m.name}`,
        summary: m.description,
        params: { 'Công thức': m.formula, 'Cấu tạo': m.structural, 'M': m.mass + ' g/mol', 'Hình học': m.geometry }
      });
    }

    if (modeOrganic) {
      const oc = container.querySelector('#org-cards');
      oc.innerHTML = list.map((m) => `
        <div class="card card-interactive card-chemistry" data-pick="${m.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span class="badge badge-chemistry">${m.formula}</span>
            <span style="font-size:11.5px;color:var(--text-muted)">${m.state}</span>
          </div>
          <h4 style="font-size:15px;margin-bottom:4px">${m.name}</h4>
          <p style="font-size:12px;color:var(--text-muted);margin-bottom:8px">${m.structural}</p>
          <p style="font-size:12.2px;color:var(--text-secondary)">${m.uses}</p>
        </div>
      `).join('');
      oc.querySelectorAll('[data-pick]').forEach((el) => {
        el.onclick = () => {
          selectedId = el.dataset.pick;
          container.querySelectorAll('#mol-list .chip').forEach((c) => c.classList.toggle('active', c.dataset.id === selectedId));
          container.querySelectorAll('#mol-list .chip').forEach((c) => c.classList.toggle('chem', c.dataset.id === selectedId));
          updateInfo();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };
      });
    }

    detachOrbit = ScienceLab.renderer3d.attachOrbitControls(canvas, viewState);

    function loop() {
      if (viewState.autoRotate && !viewState.userDragging) viewState.rotY += 0.008;
      ScienceLab.renderer3d.renderScene(ctx, canvas.width, canvas.height, getCurrent(), viewState);
      rafId = requestAnimationFrame(loop);
    }

    container.querySelectorAll('#mol-list .chip').forEach((btn) => {
      btn.onclick = () => {
        selectedId = btn.dataset.id;
        container.querySelectorAll('#mol-list .chip').forEach((c) => {
          const act = c === btn;
          c.classList.toggle('active', act);
          c.classList.toggle('chem', act);
        });
        updateInfo();
      };
    });

    const bs = container.querySelector('#mol-mode-bs');
    const sf = container.querySelector('#mol-mode-sf');
    bs.onclick = () => { viewState.spaceFill = false; bs.classList.add('active', 'chem'); sf.classList.remove('active', 'chem'); };
    sf.onclick = () => { viewState.spaceFill = true; sf.classList.add('active', 'chem'); bs.classList.remove('active', 'chem'); };
    container.querySelector('#mol-autorot').onclick = (e) => {
      viewState.autoRotate = !viewState.autoRotate;
      e.target.classList.toggle('active', viewState.autoRotate);
      e.target.classList.toggle('chem', viewState.autoRotate);
    };
    container.querySelector('#mol-labels').onclick = (e) => {
      viewState.hideLabels = !viewState.hideLabels;
      e.target.classList.toggle('active', !viewState.hideLabels);
    };
    container.querySelector('#mol-reset-cam').onclick = () => { viewState.rotX = 0.35; viewState.rotY = 0.45; viewState.zoom = 1.0; };
    container.querySelector('#mol-save').onclick = () => {
      const m = getCurrent();
      ScienceLab.ui.openSaveNotebookModal({
        title: `Phân tử ${m.name}`, subject: 'chemistry', labId: 'mol-' + m.id,
        params: { 'Công thức': m.formula, 'Loại': m.category },
        results: { 'M': m.mass + ' g/mol', 'Nhiệt độ sôi': m.bp + '°C', 'Hình học': m.geometry }
      });
    };
    container.querySelector('#mol-ai').onclick = () => ScienceLab.aiDrawer.open('Giải thích cấu tạo không gian và tính chất của ' + getCurrent().name + ' giúp mình!');

    updateInfo();
    loop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (detachOrbit) detachOrbit();
    };
  }

  return { mount };
})();
