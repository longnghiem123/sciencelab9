// ScienceLab 9 – Context-Aware AI Science Assistant Slide-over Drawer
window.ScienceLab = window.ScienceLab || {};

ScienceLab.aiDrawer = (function () {
  let messages = [
    {
      role: 'ai',
      text: 'Xin chào! Mình là **Trợ lý AI Khoa học** của ScienceLab 9. Mình có thể đọc trực tiếp thông số mô phỏng bạn đang mở để giải thích hiện tượng, phân tích công thức và đặt câu hỏi thử thách KHTN 9!'
    }
  ];

  function formatMd(text) {
    return ScienceLab.ui.esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code style="font-family:var(--font-mono);background:rgba(148,163,184,0.16);padding:1px 5px;border-radius:5px;color:#7dd3fc">$1</code>')
      .replace(/\n/g, '<br/>');
  }

  function renderDrawer() {
    const drawer = document.getElementById('ai-drawer');
    if (!drawer) return;
    const ctx = ScienceLab.app.getLiveContext();
    drawer.innerHTML = `
      <div style="padding:14px 16px;border-bottom:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;background:rgba(15,32,56,0.8)">
        <div style="display:flex;align-items:center;gap:9px">
          <div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#0ea5e9,#8b5cf6);display:grid;place-items:center;color:#fff">${ScienceLab.ui.icon('spark')}</div>
          <div>
            <div style="font-size:14px;font-weight:700">Trợ lý AI Khoa học</div>
            <div style="font-size:11px;color:var(--text-muted)">Ngữ cảnh: ${ScienceLab.ui.esc(ctx.simName)}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-ghost" id="ai-close-btn">✕</button>
      </div>

      <div style="padding:10px 14px;border-bottom:1px solid var(--border-subtle);display:flex;gap:6px;flex-wrap:wrap;background:rgba(7,16,31,0.5)">
        <button class="chip" data-q="Phân tích kết quả hiện tại trên phòng thí nghiệm">📊 Phân tích kết quả hiện tại</button>
        <button class="chip" data-q="Giải thích công thức chính của bài này">📐 Giải thích công thức</button>
        <button class="chip" data-q="Cho mình một câu hỏi nâng cao!">💡 Câu hỏi nâng cao</button>
      </div>

      <div class="chat-log" id="ai-chat-log">
        ${messages.map((m) => `<div class="chat-msg ${m.role}">${formatMd(m.text)}</div>`).join('')}
      </div>

      <form id="ai-form" style="padding:12px;border-top:1px solid var(--border-subtle);display:flex;gap:8px;background:rgba(8,18,34,0.9)">
        <input type="text" id="ai-input" placeholder="Hỏi về hiện tượng, công thức, thí nghiệm..." style="flex:1" autocomplete="off" />
        <button type="submit" class="btn btn-primary btn-sm">Gửi</button>
      </form>
      <div style="padding:5px 12px 9px;font-size:10.5px;color:var(--text-dim);text-align:center;background:rgba(8,18,34,0.9)">
        Cơ sở tri thức KHTN 9 cục bộ — phản hồi tức thì, không cần API key.
      </div>
    `;

    const log = drawer.querySelector('#ai-chat-log');
    log.scrollTop = log.scrollHeight;

    drawer.querySelector('#ai-close-btn').onclick = close;
    drawer.querySelectorAll('[data-q]').forEach((b) => {
      b.onclick = () => ask(b.dataset.q);
    });
    drawer.querySelector('#ai-form').onsubmit = (e) => {
      e.preventDefault();
      const inp = drawer.querySelector('#ai-input');
      const txt = inp.value.trim();
      if (!txt) return;
      inp.value = '';
      ask(txt);
    };
  }

  function ask(text) {
    messages.push({ role: 'user', text });
    const ctx = ScienceLab.app.getLiveContext();
    const reply = ScienceLab.data.aiKnowledge.answer(text, ctx);
    messages.push({ role: 'ai', text: reply });
    renderDrawer();
  }

  function open(prefillQuestion) {
    renderDrawer();
    document.getElementById('ai-drawer')?.classList.add('open');
    document.getElementById('ai-backdrop')?.classList.add('open');
    if (prefillQuestion) {
      setTimeout(() => ask(prefillQuestion), 120);
    }
  }

  function close() {
    document.getElementById('ai-drawer')?.classList.remove('open');
    document.getElementById('ai-backdrop')?.classList.remove('open');
  }

  function init() {
    document.getElementById('ai-backdrop')?.addEventListener('click', close);
  }

  return { init, open, close, ask };
})();
