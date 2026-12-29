// ScienceLab 9 – Core Application Router & State Manager
window.ScienceLab = window.ScienceLab || {};

ScienceLab.app = (function () {
  const NAV_ITEMS = [
    { section: 'KHÁM PHÁ' },
    { id: 'home', label: 'Trang chủ', icon: 'home' },
    { section: 'PHÒNG THÍ NGHIỆM ẢO' },
    { id: 'physics', label: 'Vật lý (Physics Lab)', icon: 'physics', cls: 'nav-physics', pill: '10 mô phỏng' },
    { id: 'chemistry', label: 'Hóa học (Chemistry Lab)', icon: 'chemistry', cls: 'nav-chemistry', pill: '12+ phân tử' },
    { id: 'biology', label: 'Sinh học (Biology Lab)', icon: 'biology', cls: 'nav-biology', pill: '3D + Mendel' },
    { section: 'HỆ THỐNG HỌC TẬP' },
    { id: 'library', label: 'Thư viện kiến thức', icon: 'library' },
    { id: 'challenges', label: 'Thử thách khoa học', icon: 'challenges' },
    { id: 'notebook', label: 'Sổ tay thí nghiệm', icon: 'notebook', dynamicCount: true },
    { id: 'about', label: 'Giới thiệu', icon: 'about' }
  ];

  const ROUTE_TITLES = {
    home: 'Trang chủ',
    physics: 'Phòng thí nghiệm Vật lý',
    chemistry: 'Phòng thí nghiệm Hóa học',
    biology: 'Phòng thí nghiệm Sinh học',
    library: 'Thư viện kiến thức',
    challenges: 'Thử thách khoa học',
    notebook: 'Sổ tay thí nghiệm',
    about: 'Giới thiệu ScienceLab 9'
  };

  let currentRoute = 'home';
  let currentSub = '';
  let activeCleanup = null;
  let liveContext = {
    route: 'home',
    subject: 'general',
    simName: 'ScienceLab 9 Trang chủ',
    summary: 'Người học đang ở trang chủ nền tảng ScienceLab 9.',
    params: {}
  };

  function setLiveContext(ctx) {
    liveContext = { ...liveContext, ...ctx };
  }

  function getLiveContext() {
    return liveContext;
  }

  function setCleanup(fn, skipPrev) {
    if (!skipPrev && typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch (_) {}
    }
    activeCleanup = fn || null;
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;
    const nbCount = ScienceLab.storage.getNotebookEntries().length;
    nav.innerHTML = NAV_ITEMS.map((item) => {
      if (item.section) return `<div class="nav-section-label">${item.section}</div>`;
      const isActive = currentRoute === item.id;
      const badge = item.dynamicCount
        ? `<span class="nav-pill" id="nav-nb-count">${nbCount}</span>`
        : item.pill
        ? `<span class="nav-pill">${item.pill}</span>`
        : '';
      return `
        <button class="nav-item ${item.cls || ''} ${isActive ? 'active' : ''}" data-route="${item.id}">
          ${ScienceLab.ui.icon(item.icon)}
          <span>${item.label}</span>
          ${badge}
        </button>
      `;
    }).join('');

    nav.querySelectorAll('[data-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(btn.dataset.route);
        closeMobileSidebar();
      });
    });
  }

  function updateCounters() {
    const nbCount = ScienceLab.storage.getNotebookEntries().length;
    const topNb = document.getElementById('topbar-nb-count');
    const navNb = document.getElementById('nav-nb-count');
    if (topNb) topNb.textContent = String(nbCount);
    if (navNb) navNb.textContent = String(nbCount);

    const totalCh = (ScienceLab.data && ScienceLab.data.challenges ? ScienceLab.data.challenges.length : 12);
    const doneCh = Object.keys(ScienceLab.storage.getChallengeState().completed || {}).length;
    const progText = document.getElementById('sidebar-progress-text');
    const progBar = document.getElementById('sidebar-progress-bar');
    if (progText) progText.textContent = `${doneCh}/${totalCh}`;
    if (progBar) progBar.style.width = `${Math.min(100, Math.round((doneCh / Math.max(totalCh, 1)) * 100))}%`;
  }

  function updateBreadcrumb(route, subLabel) {
    const el = document.getElementById('breadcrumb');
    if (!el) return;
    const title = ROUTE_TITLES[route] || route;
    el.innerHTML = subLabel
      ? `<span>ScienceLab 9</span><span>/</span><span>${ScienceLab.ui.esc(title)}</span><span>/</span><strong>${ScienceLab.ui.esc(subLabel)}</strong>`
      : `<span>ScienceLab 9</span><span>/</span><strong>${ScienceLab.ui.esc(title)}</strong>`;
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
  }

  function navigate(route, sub) {
    if (activeCleanup) {
      try { activeCleanup(); } catch (_) {}
      activeCleanup = null;
    }
    currentRoute = route || 'home';
    currentSub = sub || '';
    const hash = currentSub ? `#${currentRoute}/${currentSub}` : `#${currentRoute}`;
    if (window.location.hash !== hash) {
      history.replaceState(null, '', hash);
    }

    renderSidebar();
    updateCounters();
    updateBreadcrumb(currentRoute);

    const container = document.getElementById('app-content');
    if (!container) return;
    container.innerHTML = '';
    container.classList.remove('view-enter');
    void container.offsetWidth;
    container.classList.add('view-enter');

    setLiveContext({
      route: currentRoute,
      subject: ['physics', 'chemistry', 'biology'].includes(currentRoute) ? currentRoute : 'general',
      simName: ROUTE_TITLES[currentRoute] || 'ScienceLab 9',
      summary: `Đang xem mục ${ROUTE_TITLES[currentRoute] || currentRoute}.`,
      params: {}
    });

    const pages = ScienceLab.pages || {};
    if (currentRoute === 'home' && pages.home) pages.home.render(container);
    else if (currentRoute === 'physics' && pages.labs) pages.labs.renderPhysics(container, currentSub);
    else if (currentRoute === 'chemistry' && pages.labs) pages.labs.renderChemistry(container, currentSub);
    else if (currentRoute === 'biology' && pages.labs) pages.labs.renderBiology(container, currentSub);
    else if (currentRoute === 'library' && pages.library) pages.library.render(container, currentSub);
    else if (currentRoute === 'challenges' && pages.challenges) pages.challenges.render(container, currentSub);
    else if (currentRoute === 'notebook' && pages.notebook) pages.notebook.render(container);
    else if (currentRoute === 'about' && pages.about) pages.about.render(container);
    else if (pages.home) pages.home.render(container);

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openQuickSearch() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const index = [
      { title: 'Phản xạ ánh sáng', desc: 'Tia tới, tia phản xạ, pháp tuyến i = i\'', route: 'physics', sub: 'optics-reflection', subject: 'physics' },
      { title: 'Khúc xạ ánh sáng', desc: 'Định luật Snell & phản xạ toàn phần', route: 'physics', sub: 'optics-refraction', subject: 'physics' },
      { title: 'Thấu kính hội tụ', desc: 'Vật thật, ảnh thật & ảnh ảo qua thấu kính', route: 'physics', sub: 'optics-convex', subject: 'physics' },
      { title: 'Thấu kính phân kỳ', desc: 'Tạo ảnh ảo cùng chiều nhỏ hơn vật', route: 'physics', sub: 'optics-concave', subject: 'physics' },
      { title: 'Tán sắc ánh sáng qua lăng kính', desc: 'Tách ánh sáng trắng thành 7 màu quang phổ', route: 'physics', sub: 'optics-prism', subject: 'physics' },
      { title: 'Công cơ học & Công suất', desc: 'A = F·s và so sánh động cơ P = A/t', route: 'physics', sub: 'work', subject: 'physics' },
      { title: 'Động năng, Thế năng & Bảo toàn cơ năng', desc: 'Con lắc / máng trượt có ma sát', route: 'physics', sub: 'energy', subject: 'physics' },
      { title: 'Phòng thí nghiệm Mạch điện', desc: 'Kéo thả pin, bóng đèn, điện trở, A, V', route: 'physics', sub: 'electricity', subject: 'physics' },
      { title: 'Mô hình Phân tử 3D', desc: 'CH4, C2H6, C3H8, C4H10, C2H4, Ethanol, Acetic acid', route: 'chemistry', sub: 'molecular', subject: 'chemistry' },
      { title: 'Hydrocarbon & Molecular Builder', desc: 'Alkane/Alkene & tự lắp ghép kiểm tra hóa trị', route: 'chemistry', sub: 'hydrocarbon', subject: 'chemistry' },
      { title: 'Hóa học hữu cơ', desc: 'Tính chất vật lý, hóa học & ứng dụng', route: 'chemistry', sub: 'organic', subject: 'chemistry' },
      { title: 'Phòng thí nghiệm Phản ứng hóa học', desc: 'Đốt cháy, cộng Br2, Na + Ethanol, Ester hóa', route: 'chemistry', sub: 'reactions', subject: 'chemistry' },
      { title: 'DNA & RNA 3D Explorer', desc: 'Xoắn kép, Nhân đôi DNA & Phiên mã mRNA', route: 'biology', sub: 'dna', subject: 'biology' },
      { title: 'Cấu trúc Nhiễm sắc thể', desc: 'Phóng to DNA → Histone → Chromatin → NST', route: 'biology', sub: 'chromosome', subject: 'biology' },
      { title: 'Phân bào: Nguyên phân & Giảm phân', desc: 'Mô phỏng từng kỳ và đếm chính xác số NST', route: 'biology', sub: 'division', subject: 'biology' },
      { title: 'Di truyền học Mendel', desc: 'Lai 1 cặp & 2 cặp tính trạng, bảng Punnett', route: 'biology', sub: 'genetics', subject: 'biology' }
    ];

    root.innerHTML = `
      <div class="modal-backdrop" id="qs-bg">
        <div class="modal-card" style="max-width:560px;padding:18px;">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;">
            <input type="text" id="qs-input" placeholder="Tìm mô phỏng, định luật, phân tử, bài học..." style="flex:1;padding:10px 13px;font-size:14px;" autofocus />
            <button class="btn btn-sm btn-ghost" id="qs-close">✕</button>
          </div>
          <div id="qs-results" style="display:flex;flex-direction:column;gap:6px;max-height:360px;overflow-y:auto;"></div>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    document.getElementById('qs-close').onclick = close;
    document.getElementById('qs-bg').onclick = (e) => { if (e.target.id === 'qs-bg') close(); };

    const renderList = (q) => {
      const term = q.trim().toLowerCase();
      const filtered = index.filter((x) => !term || x.title.toLowerCase().includes(term) || x.desc.toLowerCase().includes(term));
      const box = document.getElementById('qs-results');
      if (!filtered.length) {
        box.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted)">Không tìm thấy kết quả phù hợp.</div>`;
        return;
      }
      box.innerHTML = filtered.map((x) => `
        <button class="nav-item" style="background:rgba(15,32,56,0.7);border-color:var(--border-subtle);" data-r="${x.route}" data-s="${x.sub}">
          <span class="badge badge-${x.subject}">${ScienceLab.ui.subjectLabel(x.subject)}</span>
          <div style="display:flex;flex-direction:column;gap:1px;">
            <strong style="font-size:13px;color:var(--text-primary)">${x.title}</strong>
            <span style="font-size:11.5px;color:var(--text-muted)">${x.desc}</span>
          </div>
        </button>
      `).join('');
      box.querySelectorAll('[data-r]').forEach((b) => {
        b.onclick = () => { close(); navigate(b.dataset.r, b.dataset.s); };
      });
    };

    renderList('');
    const inp = document.getElementById('qs-input');
    inp.addEventListener('input', () => renderList(inp.value));
    inp.focus();
  }

  function init() {
    document.querySelectorAll('[data-route]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.route));
    });
    document.getElementById('menu-toggle')?.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.toggle('open');
      document.getElementById('sidebar-backdrop')?.classList.toggle('open');
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);
    document.getElementById('quick-search-btn')?.addEventListener('click', openQuickSearch);
    document.getElementById('open-ai-btn')?.addEventListener('click', () => {
      ScienceLab.aiDrawer && ScienceLab.aiDrawer.open();
    });
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openQuickSearch();
      }
      if (e.key === 'Escape') {
        const mr = document.getElementById('modal-root');
        if (mr && mr.innerHTML) mr.innerHTML = '';
        ScienceLab.aiDrawer && ScienceLab.aiDrawer.close();
      }
    });

    ScienceLab.aiDrawer && ScienceLab.aiDrawer.init();

    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      const parts = hash.split('/');
      navigate(parts[0], parts[1] || '');
    } else {
      navigate('home');
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    updateCounters,
    updateBreadcrumb,
    setCleanup,
    setLiveContext,
    getLiveContext
  };
})();
