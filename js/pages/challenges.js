// ScienceLab 9 – 4-Level Science Challenges Page
window.ScienceLab = window.ScienceLab || {};
ScienceLab.pages = ScienceLab.pages || {};

ScienceLab.pages.challenges = (function () {
  function render(container) {
    const all = ScienceLab.data.challenges;
    let subjectFilter = 'all';
    let levelFilter = 'all';
    let answers = {}; // local session picks
    let shownHints = {};

    const draw = () => {
      const state = ScienceLab.storage.getChallengeState();
      const doneCount = Object.keys(state.completed || {}).length;
      const maxPts = all.reduce((s, x) => s + x.points, 0);
      const list = all.filter((c) => (subjectFilter === 'all' || c.subject === subjectFilter) && (levelFilter === 'all' || c.level === levelFilter));

      container.innerHTML = `
        <div class="section-header">
          <div>
            <span class="badge badge-amber">SCIENCE CHALLENGES</span>
            <h1 style="font-size:24px;font-weight:800;margin-top:6px">Thử thách Khoa học 4 cấp độ</h1>
            <p class="section-sub">Cơ bản → Trung bình → Nâng cao → Chuyên sâu • Có gợi ý và giải thích chi tiết từng câu</p>
          </div>
          <div style="display:flex;gap:10px;align-items:center">
            <div class="card card-compact" style="padding:8px 14px;display:flex;gap:14px;align-items:center">
              <div><div style="font-size:10.5px;color:var(--text-muted)">ĐIỂM SỐ</div><strong style="font-family:var(--font-mono);font-size:16px;color:var(--amber)">${state.score}/${maxPts}</strong></div>
              <div><div style="font-size:10.5px;color:var(--text-muted)">HOÀN THÀNH</div><strong style="font-family:var(--font-mono);font-size:16px;color:var(--chemistry)">${doneCount}/${all.length}</strong></div>
            </div>
            <button class="btn btn-sm btn-ghost" id="ch-reset">Làm lại</button>
          </div>
        </div>

        <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:16px;align-items:center">
          <div class="chip-row" id="ch-sub">
            ${['all', 'physics', 'chemistry', 'biology'].map((s) => `<button class="chip ${subjectFilter === s ? 'active' : ''}" data-s="${s}">${s === 'all' ? 'Tất cả môn' : ScienceLab.ui.subjectLabel(s)}</button>`).join('')}
          </div>
          <div class="chip-row" id="ch-lvl">
            ${['all', 'Cơ bản', 'Trung bình', 'Nâng cao', 'Chuyên sâu'].map((l) => `<button class="chip ${levelFilter === l ? 'active' : ''}" data-l="${l}">${l === 'all' ? 'Mọi cấp độ' : l}</button>`).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px">
          ${list.map((c) => {
            const isDone = !!state.completed[c.id];
            const picked = answers[c.id];
            const hintOpen = !!shownHints[c.id];
            return `
              <div class="card" style="${isDone ? 'border-color:rgba(52,211,153,0.45)' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <span class="badge badge-${c.subject}">${ScienceLab.ui.subjectLabel(c.subject)}</span>
                    <span class="badge badge-amber">${c.level}</span>
                    <span class="badge">+${c.points} điểm</span>
                    ${isDone ? '<span class="badge badge-chemistry">✓ Đã vượt qua</span>' : ''}
                  </div>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-sm btn-ghost" data-hint="${c.id}">💡 Gợi ý</button>
                    <button class="btn btn-sm" data-lab="${c.id}">Thử trên Lab →</button>
                  </div>
                </div>
                <h3 style="font-size:15.5px;margin-bottom:6px">${c.title}</h3>
                <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:12px">${c.question}</p>
                ${hintOpen ? `<div class="sci-note" style="margin-bottom:10px"><span>💡</span><span>${c.hint}</span></div>` : ''}
                <div class="grid-2" style="gap:8px">
                  ${c.options.map((opt, idx) => {
                    let st = '';
                    if (picked !== undefined) {
                      if (idx === c.answer) st = 'border-color:var(--chemistry);background:var(--chemistry-soft);color:#d1fae5';
                      else if (idx === picked) st = 'border-color:var(--rose);background:var(--rose-soft);color:#fecdd3';
                    }
                    return `<button class="btn" style="justify-content:flex-start;text-align:left;${st}" data-pick="${c.id}:${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`;
                  }).join('')}
                </div>
                ${picked !== undefined ? `<div class="sci-info" style="margin-top:10px"><strong>${picked === c.answer ? '✅ Chính xác!' : '❌ Chưa đúng — xem giải thích:'}</strong> ${c.explanation}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      container.querySelector('#ch-reset').onclick = () => {
        ScienceLab.storage.resetChallenges();
        answers = {}; shownHints = {};
        draw();
        ScienceLab.ui.toast('Đã đặt lại tiến độ thử thách!', 'info');
      };
      container.querySelectorAll('#ch-sub .chip').forEach((b) => { b.onclick = () => { subjectFilter = b.dataset.s; draw(); }; });
      container.querySelectorAll('#ch-lvl .chip').forEach((b) => { b.onclick = () => { levelFilter = b.dataset.l; draw(); }; });
      container.querySelectorAll('[data-hint]').forEach((b) => { b.onclick = () => { shownHints[b.dataset.hint] = !shownHints[b.dataset.hint]; draw(); }; });
      container.querySelectorAll('[data-lab]').forEach((b) => {
        b.onclick = () => {
          const ch = all.find((x) => x.id === b.dataset.lab);
          ScienceLab.app.navigate(ch.labRoute, ch.labSub);
        };
      });
      container.querySelectorAll('[data-pick]').forEach((b) => {
        b.onclick = () => {
          const [cid, idxStr] = b.dataset.pick.split(':');
          const idx = Number(idxStr);
          const ch = all.find((x) => x.id === cid);
          answers[cid] = idx;
          if (idx === ch.answer) {
            ScienceLab.storage.markChallengeCompleted(cid, ch.points);
            ScienceLab.ui.toast(`Tuyệt vời! +${ch.points} điểm cho "${ch.title}"`);
          }
          draw();
        };
      });
    };

    draw();
  }

  return { render };
})();
