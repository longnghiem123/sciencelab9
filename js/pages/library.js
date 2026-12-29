// ScienceLab 9 – Knowledge Library Page (8-Part Structured Lesson Reader)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.pages = ScienceLab.pages || {};

ScienceLab.pages.library = (function () {
  function openLessonModal(lesson) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    let picked = null;

    const renderModal = () => {
      const q = lesson.quiz;
      root.innerHTML = `
        <div class="modal-backdrop" id="les-bg">
          <div class="modal-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px">
              <div>
                <span class="badge badge-${lesson.subject}">${ScienceLab.ui.subjectLabel(lesson.subject)} • ${lesson.duration}</span>
                <h2 style="font-size:22px;margin-top:8px">${lesson.title}</h2>
                <p style="font-size:13px;color:var(--text-muted)">${lesson.subtitle}</p>
              </div>
              <button class="btn btn-sm btn-ghost" id="les-close">✕</button>
            </div>

            <div style="display:flex;flex-direction:column;gap:16px">
              <div class="card card-compact" style="background:rgba(7,16,31,0.55)">
                <h4 style="font-size:13px;color:var(--physics);margin-bottom:6px">1. MỤC TIÊU HỌC TẬP</h4>
                <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--text-secondary)">
                  ${lesson.objectives.map((o) => `<li style="margin-bottom:4px">${o}</li>`).join('')}
                </ul>
              </div>

              <div>
                <h4 style="font-size:13px;color:var(--text-muted);margin-bottom:6px">2. KIẾN THỨC NỀN TẢNG</h4>
                <p style="font-size:13.5px;color:var(--text-secondary);line-height:1.65">${lesson.theory}</p>
              </div>

              <div>
                <h4 style="font-size:13px;color:var(--text-muted);margin-bottom:6px">3. CÔNG THỨC &amp; NGUYÊN LÝ CỐT LÕI</h4>
                <div class="formula-box ${lesson.subject}" style="display:flex;flex-direction:column;gap:5px">
                  ${lesson.formulas.map((f) => `<div>${ScienceLab.ui.esc(f)}</div>`).join('')}
                </div>
              </div>

              <div class="mission-box">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                  <div style="flex:1;min-width:220px">
                    <strong>4. MÔ PHỎNG &amp; 5. HƯỚNG DẪN THÍ NGHIỆM:</strong><br/>
                    <span style="font-size:12.5px;color:var(--text-secondary)">${lesson.guide}</span>
                  </div>
                  <button class="btn btn-primary btn-sm" id="les-open-sim">Mở mô phỏng trực quan →</button>
                </div>
              </div>

              <div class="card card-compact" style="background:rgba(7,16,31,0.55)">
                <h4 style="font-size:13px;color:var(--amber);margin-bottom:8px">6. CÂU HỎI KIỂM TRA NHANH</h4>
                <p style="font-size:13.2px;margin-bottom:10px"><strong>${q.q}</strong></p>
                <div style="display:flex;flex-direction:column;gap:6px">
                  ${q.options.map((opt, idx) => {
                    let style = '';
                    if (picked !== null) {
                      if (idx === q.answer) style = 'border-color:var(--chemistry);background:var(--chemistry-soft);color:#d1fae5;';
                      else if (idx === picked) style = 'border-color:var(--rose);background:var(--rose-soft);color:#fecdd3;';
                    }
                    return `<button class="btn" style="justify-content:flex-start;text-align:left;${style}" data-opt="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`;
                  }).join('')}
                </div>
                ${picked !== null ? `<div class="sci-info" style="margin-top:10px"><strong>${picked === q.answer ? '✅ Chính xác!' : '❌ Chưa chính xác.'}</strong> ${q.explain}</div>` : ''}
              </div>

              <div class="grid-2" style="gap:12px">
                <div class="card card-compact" style="background:rgba(7,16,31,0.45)">
                  <h4 style="font-size:12.5px;color:var(--text-muted);margin-bottom:4px">7. BÀI TẬP VẬN DỤNG</h4>
                  <p style="font-size:12.5px;color:var(--text-secondary)">${lesson.exercise}</p>
                </div>
                <div class="card card-compact" style="background:rgba(7,16,31,0.45)">
                  <h4 style="font-size:12.5px;color:var(--text-muted);margin-bottom:4px">8. TÀI LIỆU THAM KHẢO</h4>
                  <p style="font-size:12.5px;color:var(--text-secondary)">${lesson.refs}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const close = () => { root.innerHTML = ''; };
      root.querySelector('#les-close').onclick = close;
      root.querySelector('#les-bg').onclick = (e) => { if (e.target.id === 'les-bg') close(); };
      root.querySelector('#les-open-sim').onclick = () => { close(); ScienceLab.app.navigate(lesson.route, lesson.sub); };
      root.querySelectorAll('[data-opt]').forEach((b) => {
        b.onclick = () => { picked = Number(b.dataset.opt); renderModal(); };
      });
    };

    renderModal();
  }

  function render(container, initialParam) {
    let filter = ['physics', 'chemistry', 'biology'].includes(initialParam) ? initialParam : 'all';
    const lessons = ScienceLab.data.LESSONS;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <span class="badge badge-physics">KNOWLEDGE LIBRARY</span>
          <h1 style="font-size:24px;font-weight:800;margin-top:6px">Thư viện kiến thức KHTN 9</h1>
          <p class="section-sub">Mỗi bài học chuẩn 8 phần, gắn trực tiếp với mô phỏng tương tác tương ứng</p>
        </div>
        <div class="chip-row" id="lib-filters">
          <button class="chip ${filter === 'all' ? 'active' : ''}" data-f="all">Tất cả (${lessons.length})</button>
          <button class="chip ${filter === 'physics' ? 'active' : ''}" data-f="physics">Vật lý</button>
          <button class="chip ${filter === 'chemistry' ? 'active chem' : ''}" data-f="chemistry">Hóa học</button>
          <button class="chip ${filter === 'biology' ? 'active bio' : ''}" data-f="biology">Sinh học</button>
        </div>
      </div>
      <div class="grid-2" id="lib-grid"></div>
    `;

    const drawGrid = () => {
      const list = filter === 'all' ? lessons : lessons.filter((l) => l.subject === filter);
      const grid = container.querySelector('#lib-grid');
      grid.innerHTML = list.map((l) => `
        <div class="card card-interactive card-${l.subject}" style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="badge badge-${l.subject}">${ScienceLab.ui.subjectLabel(l.subject)}</span>
            <span style="font-size:11.5px;color:var(--text-muted)">⏱ ${l.duration}</span>
          </div>
          <div>
            <h3 style="font-size:16.5px;margin-bottom:4px">${l.title}</h3>
            <p style="font-size:12.8px;color:var(--text-secondary)">${l.subtitle}</p>
          </div>
          <div class="formula-box ${l.subject}" style="font-size:12px">${ScienceLab.ui.esc(l.formulas[0])}</div>
          <div style="display:flex;gap:8px;margin-top:auto;padding-top:4px">
            <button class="btn btn-sm btn-primary" data-read="${l.id}">Đọc bài học (8 phần)</button>
            <button class="btn btn-sm" data-sim="${l.id}">Mở mô phỏng →</button>
          </div>
        </div>
      `).join('');

      grid.querySelectorAll('[data-read]').forEach((b) => {
        b.onclick = () => openLessonModal(lessons.find((x) => x.id === b.dataset.read));
      });
      grid.querySelectorAll('[data-sim]').forEach((b) => {
        b.onclick = () => {
          const l = lessons.find((x) => x.id === b.dataset.sim);
          ScienceLab.app.navigate(l.route, l.sub);
        };
      });
    };

    container.querySelectorAll('#lib-filters .chip').forEach((b) => {
      b.onclick = () => {
        filter = b.dataset.f;
        container.querySelectorAll('#lib-filters .chip').forEach((x) => {
          x.classList.remove('active', 'chem', 'bio');
          if (x === b) {
            x.classList.add('active');
            if (filter === 'chemistry') x.classList.add('chem');
            if (filter === 'biology') x.classList.add('bio');
          }
        });
        drawGrid();
      };
    });

    drawGrid();

    if (initialParam && initialParam.startsWith('lesson-')) {
      const target = lessons.find((l) => l.id === initialParam);
      if (target) openLessonModal(target);
    }
  }

  return { render };
})();
