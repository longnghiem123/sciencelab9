// ScienceLab 9 – Virtual Lab Notebook with Side-by-Side Trial Comparison & Export
window.ScienceLab = window.ScienceLab || {};
ScienceLab.pages = ScienceLab.pages || {};

ScienceLab.pages.notebook = (function () {
  function exportCSV(entries) {
    const header = ['Thời gian', 'Môn', 'Tên thí nghiệm', 'Thông số', 'Kết quả', 'Nhận xét', 'Kết luận'];
    const rows = entries.map((e) => [
      new Date(e.createdAt).toLocaleString('vi-VN'),
      ScienceLab.ui.subjectLabel(e.subject),
      e.title,
      Object.entries(e.params || {}).map(([k, v]) => `${k}=${v}`).join('; '),
      Object.entries(e.results || {}).map(([k, v]) => `${k}=${v}`).join('; '),
      e.note || '',
      e.conclusion || ''
    ].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','));
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sciencelab9-so-tay.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  function render(container) {
    let selectedCompare = [];

    const draw = () => {
      const entries = ScienceLab.storage.getNotebookEntries();
      const cmpEntries = entries.filter((e) => selectedCompare.includes(e.id)).slice(0, 2);

      container.innerHTML = `
        <div class="section-header">
          <div>
            <span class="badge badge-chemistry">VIRTUAL LAB NOTEBOOK</span>
            <h1 style="font-size:24px;font-weight:800;margin-top:6px">Sổ tay thí nghiệm</h1>
            <p class="section-sub">Lưu trữ thông số, kết quả đo, nhận xét khoa học và so sánh hai lần thử nghiệm</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap" class="no-print">
            <button class="btn btn-sm" id="nb-add-manual">+ Ghi chép mới</button>
            <button class="btn btn-sm" id="nb-export-csv" ${entries.length ? '' : 'disabled'}>Xuất CSV</button>
            <button class="btn btn-sm" id="nb-print" ${entries.length ? '' : 'disabled'}>In báo cáo</button>
          </div>
        </div>

        ${cmpEntries.length === 2 ? `
          <div class="card" style="margin-bottom:18px;border-color:var(--physics-border)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <strong style="color:var(--physics)">⚖ So sánh trực tiếp 2 lần thử nghiệm</strong>
              <button class="btn btn-sm btn-ghost" id="nb-clear-cmp">Đóng so sánh</button>
            </div>
            <div class="grid-2">
              ${cmpEntries.map((e) => `
                <div class="card card-compact" style="background:rgba(7,16,31,0.6)">
                  <span class="badge badge-${e.subject}">${ScienceLab.ui.subjectLabel(e.subject)}</span>
                  <h4 style="margin-top:6px;margin-bottom:8px">${ScienceLab.ui.esc(e.title)}</h4>
                  <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">Thông số:</div>
                  <div style="font-family:var(--font-mono);font-size:12px;margin-bottom:8px">${Object.entries(e.params || {}).map(([k, v]) => `${k}: ${v}`).join(' • ') || '—'}</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">Kết quả:</div>
                  <div style="font-family:var(--font-mono);font-size:12.5px;color:var(--chemistry)">${Object.entries(e.results || {}).map(([k, v]) => `${k}: ${v}`).join(' • ') || '—'}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${!entries.length ? `
          <div class="card" style="text-align:center;padding:42px 24px">
            <div style="font-size:36px;margin-bottom:10px">📓</div>
            <h3 style="font-size:17px;margin-bottom:6px">Chưa có bản ghi thí nghiệm nào</h3>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:16px">Hãy mở bất kỳ mô phỏng Vật lý, Hóa học hoặc Sinh học nào rồi bấm <strong>“Lưu sổ tay”</strong> để ghi lại kết quả thực nghiệm của bạn.</p>
            <button class="btn btn-primary" id="nb-go-lab">Mở Physics Lab ngay →</button>
          </div>
        ` : `
          <div class="grid-2">
            ${entries.map((e) => {
              const checked = selectedCompare.includes(e.id);
              return `
                <div class="card" style="display:flex;flex-direction:column;gap:10px;${checked ? 'border-color:var(--physics)' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                    <span class="badge badge-${e.subject}">${ScienceLab.ui.subjectLabel(e.subject)}</span>
                    <span style="font-size:11px;color:var(--text-dim)">${new Date(e.createdAt).toLocaleString('vi-VN')}</span>
                  </div>
                  <h3 style="font-size:16px">${ScienceLab.ui.esc(e.title)}</h3>
                  <div class="grid-2" style="gap:8px">
                    <div class="metric-box">
                      <div class="metric-label">THÔNG SỐ</div>
                      <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--text-secondary)">${Object.entries(e.params || {}).map(([k, v]) => `${ScienceLab.ui.esc(k)}: <strong>${ScienceLab.ui.esc(v)}</strong>`).join('<br/>') || '—'}</div>
                    </div>
                    <div class="metric-box">
                      <div class="metric-label">KẾT QUẢ</div>
                      <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--chemistry)">${Object.entries(e.results || {}).map(([k, v]) => `${ScienceLab.ui.esc(k)}: <strong>${ScienceLab.ui.esc(v)}</strong>`).join('<br/>') || '—'}</div>
                    </div>
                  </div>
                  ${e.note ? `<div style="font-size:12.5px;color:var(--text-secondary)"><strong>Nhận xét:</strong> ${ScienceLab.ui.esc(e.note)}</div>` : ''}
                  ${e.conclusion ? `<div class="sci-info" style="font-size:12.2px"><strong>Kết luận:</strong> ${ScienceLab.ui.esc(e.conclusion)}</div>` : ''}
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px" class="no-print">
                    <button class="chip ${checked ? 'active' : ''}" data-cmp="${e.id}">${checked ? '✓ Đang chọn so sánh' : 'Chọn so sánh (tối đa 2)'}</button>
                    <button class="btn btn-sm btn-danger" data-del="${e.id}">${ScienceLab.ui.icon('trash')}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      `;

      container.querySelector('#nb-add-manual').onclick = () => {
        ScienceLab.ui.openSaveNotebookModal({
          title: 'Ghi chép thí nghiệm tự do',
          subject: 'physics',
          labId: 'manual',
          params: { 'Ghi chú': 'Tự nhập' },
          results: { 'Trạng thái': 'Đang kiểm chứng' }
        });
        setTimeout(() => {
          const btn = document.getElementById('nb-modal-save');
          if (btn) btn.addEventListener('click', () => setTimeout(draw, 50));
        }, 50);
      };
      container.querySelector('#nb-export-csv')?.addEventListener('click', () => exportCSV(entries));
      container.querySelector('#nb-print')?.addEventListener('click', () => window.print());
      container.querySelector('#nb-go-lab')?.addEventListener('click', () => ScienceLab.app.navigate('physics'));
      container.querySelector('#nb-clear-cmp')?.addEventListener('click', () => { selectedCompare = []; draw(); });

      container.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = () => {
          ScienceLab.storage.deleteNotebookEntry(b.dataset.del);
          selectedCompare = selectedCompare.filter((x) => x !== b.dataset.del);
          draw();
          ScienceLab.ui.toast('Đã xóa bản ghi khỏi Sổ tay.', 'info');
        };
      });
      container.querySelectorAll('[data-cmp]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.cmp;
          if (selectedCompare.includes(id)) selectedCompare = selectedCompare.filter((x) => x !== id);
          else {
            selectedCompare.push(id);
            if (selectedCompare.length > 2) selectedCompare.shift();
          }
          draw();
        };
      });
    };

    draw();
  }

  return { render };
})();
