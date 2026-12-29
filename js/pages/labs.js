// ScienceLab 9 – Physics, Chemistry & Biology Lab Container Hubs
window.ScienceLab = window.ScienceLab || {};
ScienceLab.pages = ScienceLab.pages || {};

ScienceLab.pages.labs = (function () {
  function createLabHub(container, config, initialTab) {
    let activeTab = config.tabs.find((t) => t.id === initialTab)?.id || config.tabs[0].id;
    // support optics-reflection deep link
    let opticMode = 'reflection';
    if (config.subject === 'physics' && initialTab && initialTab.startsWith('optics-')) {
      activeTab = 'optics';
      opticMode = initialTab.replace('optics-', '');
    }

    container.innerHTML = `
      <div class="section-header" style="margin-bottom:14px">
        <div>
          <span class="badge badge-${config.subject}">${config.badge}</span>
          <h1 style="font-size:24px;font-weight:800;margin-top:6px">${config.title}</h1>
          <p class="section-sub">${config.subtitle}</p>
        </div>
        <button class="btn btn-sm" id="hub-to-lib">${ScienceLab.ui.icon('library')} Thư viện ${ScienceLab.ui.subjectLabel(config.subject)}</button>
      </div>
      <div class="tabs" id="lab-main-tabs" style="margin-bottom:18px">
        ${config.tabs.map((t) => `<button class="tab-btn ${config.subject} ${t.id === activeTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div id="lab-mount"></div>
    `;

    const mountEl = container.querySelector('#lab-mount');
    let unmountSub = null;

    function mountActive() {
      const tab = config.tabs.find((t) => t.id === activeTab) || config.tabs[0];
      ScienceLab.app.updateBreadcrumb(config.subject, tab.label);
      ScienceLab.storage.pushRecentSim(config.subject, tab.id, tab.label, config.subject);
      mountEl.innerHTML = '';
      if (unmountSub) { try { unmountSub(); } catch (_) {} unmountSub = null; }
      const localCleanup = tab.mount(mountEl, opticMode);
      unmountSub = localCleanup;
      ScienceLab.app.setCleanup(localCleanup, true);
    }

    container.querySelectorAll('#lab-main-tabs .tab-btn').forEach((btn) => {
      btn.onclick = () => {
        activeTab = btn.dataset.tab;
        container.querySelectorAll('#lab-main-tabs .tab-btn').forEach((x) => x.classList.toggle('active', x === btn));
        mountActive();
      };
    });
    container.querySelector('#hub-to-lib').onclick = () => ScienceLab.app.navigate('library', config.subject);

    mountActive();
  }

  function renderPhysics(container, sub) {
    createLabHub(container, {
      subject: 'physics',
      badge: 'PHYSICS LAB • VẬT LÝ 9',
      title: 'Phòng thí nghiệm Vật lý',
      subtitle: 'Khám phá Quang học, Công – Công suất, Bảo toàn Cơ năng và Mạch điện định luật Ôm',
      tabs: [
        { id: 'optics', label: '1. Quang học (Optics Lab)', mount: (el, om) => ScienceLab.labs.optics.mount(el, om) },
        { id: 'work', label: '2. Công & Công suất', mount: (el) => ScienceLab.labs.workPower.mount(el) },
        { id: 'energy', label: '3. Năng lượng (Energy Lab)', mount: (el) => ScienceLab.labs.energy.mount(el) },
        { id: 'electricity', label: '4. Mạch điện (Electricity Lab)', mount: (el) => ScienceLab.labs.electricity.mount(el) }
      ]
    }, sub);
  }

  function renderChemistry(container, sub) {
    createLabHub(container, {
      subject: 'chemistry',
      badge: 'CHEMISTRY LAB • HÓA HỌC 9',
      title: 'Phòng thí nghiệm Hóa học',
      subtitle: 'Xoay mô hình phân tử 3D, lắp ghép Hydrocarbon kiểm tra hóa trị và thực hành phản ứng cân bằng',
      tabs: [
        { id: 'molecular', label: '1. Phân tử 3D (Molecular Lab)', mount: (el) => ScienceLab.labs.moleculesLab.mount(el, false) },
        { id: 'hydrocarbon', label: '2. Hydrocarbon & Molecular Builder', mount: (el) => ScienceLab.labs.hydrocarbon.mount(el) },
        { id: 'organic', label: '3. Hóa học hữu cơ', mount: (el) => ScienceLab.labs.moleculesLab.mount(el, true) },
        { id: 'reactions', label: '4. Phản ứng hóa học (Reaction Lab)', mount: (el) => ScienceLab.labs.reactions.mount(el) }
      ]
    }, sub);
  }

  function renderBiology(container, sub) {
    createLabHub(container, {
      subject: 'biology',
      badge: 'BIOLOGY LAB • SINH HỌC 9',
      title: 'Phòng thí nghiệm Sinh học',
      subtitle: 'DNA/RNA xoắn kép 3D, cấu trúc Nhiễm sắc thể, Nguyên phân – Giảm phân và Di truyền học Mendel',
      tabs: [
        { id: 'dna', label: '1. DNA & RNA 3D Lab', mount: (el) => ScienceLab.labs.dnaRna.mount(el) },
        { id: 'chromosome', label: '2. Nhiễm sắc thể (Chromosome)', mount: (el) => ScienceLab.labs.chromosome.mount(el) },
        { id: 'division', label: '3. Phân bào (Cell Division)', mount: (el) => ScienceLab.labs.cellDivision.mount(el) },
        { id: 'genetics', label: '4. Di truyền Mendel (Punnett)', mount: (el) => ScienceLab.labs.genetics.mount(el) }
      ]
    }, sub);
  }

  return { renderPhysics, renderChemistry, renderBiology };
})();
