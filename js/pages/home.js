// ScienceLab 9 – Home Page with Live Interactive 3D Hero Preview
window.ScienceLab = window.ScienceLab || {};
ScienceLab.pages = ScienceLab.pages || {};

ScienceLab.pages.home = (function () {
  function render(container) {
    const chState = ScienceLab.storage.getChallengeState();
    const nbCount = ScienceLab.storage.getNotebookEntries().length;
    const totalCh = ScienceLab.data.challenges.length;
    const doneCh = Object.keys(chState.completed || {}).length;

    container.innerHTML = `
      <section class="hero-banner" style="margin-bottom:24px">
        <div>
          <span class="badge badge-physics">KHTN LỚP 9 • INTERACTIVE VIRTUAL LAB</span>
          <h1 class="hero-title">Khám phá khoa học qua <span class="gradient-text">thực nghiệm tương tác 2D &amp; 3D</span></h1>
          <p class="hero-subtitle">
            <strong>ScienceLab 9</strong> biến sách giáo khoa Khoa học tự nhiên lớp 9 thành phòng thí nghiệm ảo sống động: điều chỉnh thông số, xoay phân tử &amp; DNA 3D, lắp mạch điện, chạy phản ứng hóa học và kiểm chứng giả thuyết ngay trên trình duyệt.
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">
            <button class="btn btn-primary btn-lg" data-go="physics">${ScienceLab.ui.icon('physics')} Vào Phòng thí nghiệm</button>
            <button class="btn btn-lg" data-go="challenges">${ScienceLab.ui.icon('challenges')} Thử thách khoa học</button>
            <button class="btn btn-lg btn-ghost" data-go="library">${ScienceLab.ui.icon('library')} Thư viện kiến thức</button>
          </div>
          <div style="display:flex;gap:22px;flex-wrap:wrap;margin-top:24px;padding-top:16px;border-top:1px solid var(--border-subtle)">
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--physics)">16+</div>
              <div style="font-size:11.5px;color:var(--text-muted)">Mô phỏng tương tác</div>
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--chemistry)">11</div>
              <div style="font-size:11.5px;color:var(--text-muted)">Phân tử 3D &amp; Phản ứng</div>
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--biology)">${doneCh}/${totalCh}</div>
              <div style="font-size:11.5px;color:var(--text-muted)">Thử thách đã vượt</div>
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;color:var(--amber)">${nbCount}</div>
              <div style="font-size:11.5px;color:var(--text-muted)">Bản ghi Sổ tay</div>
            </div>
          </div>
        </div>

        <div class="card card-glass" style="padding:14px;text-align:center;position:relative">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <span class="badge badge-chemistry" id="hero-3d-badge" style="white-space:nowrap">3D Live Preview • Ethanol</span>
            <div class="chip-row">
              <button class="chip active chem" id="hero-p-eth">C₂H₅OH</button>
              <button class="chip" id="hero-p-dna">DNA</button>
            </div>
          </div>
          <canvas id="hero-3d-canvas" width="380" height="270" style="width:100%;height:auto;cursor:grab;border-radius:12px;background:rgba(7,16,31,0.55)"></canvas>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px">Kéo chuột để xoay mô hình 3D trực tiếp!</div>
        </div>
      </section>

      <div class="section-header">
        <div>
          <h2 class="section-title">Ba Phòng thí nghiệm Khoa học cốt lõi</h2>
          <p class="section-sub">Chọn bộ môn để bắt đầu khám phá theo phương pháp Learning by Doing</p>
        </div>
      </div>

      <section class="grid-3" style="margin-bottom:26px">
        <div class="card card-interactive card-physics" data-go="physics">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div style="width:42px;height:42px;border-radius:11px;background:var(--physics-soft);color:var(--physics);display:grid;place-items:center">${ScienceLab.ui.icon('physics')}</div>
            <span class="badge badge-physics">4 khu vực • 10 mô phỏng</span>
          </div>
          <h3 style="font-size:17px;margin-bottom:6px">Phòng thí nghiệm Vật lý</h3>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px">
            Quang học (Phản xạ, Khúc xạ Snell, Thấu kính, Tán sắc), Công &amp; Công suất, Cơ năng – Ma sát, và Mạch điện định luật Ôm trực quan.
          </p>
          <span style="color:var(--physics);font-size:13px;font-weight:600">Mở Physics Lab →</span>
        </div>

        <div class="card card-interactive card-chemistry" data-go="chemistry">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div style="width:42px;height:42px;border-radius:11px;background:var(--chemistry-soft);color:var(--chemistry);display:grid;place-items:center">${ScienceLab.ui.icon('chemistry')}</div>
            <span class="badge badge-chemistry">3D + Molecular Builder</span>
          </div>
          <h3 style="font-size:17px;margin-bottom:6px">Phòng thí nghiệm Hóa học</h3>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px">
            Xoay phân tử 3D (CH₄ → C₄H₁₀, C₂H₄, Ethanol, Acetic acid), tự lắp phân tử kiểm tra hóa trị, và quan sát phản ứng hóa học cân bằng.
          </p>
          <span style="color:var(--chemistry);font-size:13px;font-weight:600">Mở Chemistry Lab →</span>
        </div>

        <div class="card card-interactive card-biology" data-go="biology">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div style="width:42px;height:42px;border-radius:11px;background:var(--biology-soft);color:var(--biology);display:grid;place-items:center">${ScienceLab.ui.icon('biology')}</div>
            <span class="badge badge-biology">3D DNA + Mendel</span>
          </div>
          <h3 style="font-size:17px;margin-bottom:6px">Phòng thí nghiệm Sinh học</h3>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px">
            Mô hình xoắn kép DNA 3D, Nhân đôi &amp; Phiên mã mRNA, phóng to Nhiễm sắc thể, Nguyên phân/Giảm phân từng kỳ và Bảng Punnett Mendel.
          </p>
          <span style="color:var(--biology);font-size:13px;font-weight:600">Mở Biology Lab →</span>
        </div>
      </section>

      <div class="section-header">
        <div>
          <h2 class="section-title">Thí nghiệm nổi bật nên thử ngay</h2>
          <p class="section-sub">Truy cập nhanh các mô phỏng tương tác sâu nhất trong chương trình lớp 9</p>
        </div>
      </div>

      <section class="grid-4" style="margin-bottom:26px">
        <div class="card card-interactive card-physics" data-go="physics" data-sub="optics-convex">
          <span class="badge badge-physics" style="margin-bottom:8px">Quang học</span>
          <h4 style="font-size:14.5px;margin-bottom:4px">Thấu kính hội tụ</h4>
          <p style="font-size:12px;color:var(--text-muted)">Kéo vật trên trục chính để tạo ảnh thật &amp; ảnh ảo tức thời.</p>
        </div>
        <div class="card card-interactive card-physics" data-go="physics" data-sub="energy">
          <span class="badge badge-physics" style="margin-bottom:8px">Năng lượng</span>
          <h4 style="font-size:14.5px;margin-bottom:4px">Máng trượt &amp; Cơ năng</h4>
          <p style="font-size:12px;color:var(--text-muted)">Bảo toàn cơ năng và thêm ma sát quan sát nhiệt năng Q.</p>
        </div>
        <div class="card card-interactive card-chemistry" data-go="chemistry" data-sub="hydrocarbon">
          <span class="badge badge-chemistry" style="margin-bottom:8px">Hóa hữu cơ</span>
          <h4 style="font-size:14.5px;margin-bottom:4px">Molecular Builder</h4>
          <p style="font-size:12px;color:var(--text-muted)">Tự gắn nguyên tử C, H, O và kiểm tra hóa trị tự động.</p>
        </div>
        <div class="card card-interactive card-biology" data-go="biology" data-sub="genetics">
          <span class="badge badge-biology" style="margin-bottom:8px">Di truyền</span>
          <h4 style="font-size:14.5px;margin-bottom:4px">Bảng Punnett Mendel</h4>
          <p style="font-size:12px;color:var(--text-muted)">Lai 1 &amp; 2 cặp tính trạng + gieo ngẫu nhiên 1000 cá thể.</p>
        </div>
      </section>

      <section class="grid-3">
        <div class="card card-compact">
          <div style="font-size:13px;font-weight:700;color:var(--physics);margin-bottom:5px">🎯 Inquiry-Based Learning</div>
          <p style="font-size:12.5px;color:var(--text-secondary)">Mỗi phòng thí nghiệm tích hợp nhiệm vụ thực nghiệm giúp học sinh tự đặt giả thuyết, thử sai và rút ra quy luật.</p>
        </div>
        <div class="card card-compact">
          <div style="font-size:13px;font-weight:700;color:var(--chemistry);margin-bottom:5px">🔬 Chính xác Khoa học</div>
          <p style="font-size:12.5px;color:var(--text-secondary)">Tất cả công thức Vật lý, phương trình cân bằng Hóa học và số lượng NST Sinh học tuân thủ đúng bản chất KHTN 9.</p>
        </div>
        <div class="card card-compact">
          <div style="font-size:13px;font-weight:700;color:var(--biology);margin-bottom:5px">📓 Sổ tay &amp; Trợ lý AI</div>
          <p style="font-size:12.5px;color:var(--text-secondary)">Lưu thông số nhiều lần đo, so sánh đối chiếu và hỏi Trợ lý AI tích hợp ngay khi đang thao tác mô phỏng.</p>
        </div>
      </section>
    `;

    container.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => ScienceLab.app.navigate(el.dataset.go, el.dataset.sub || ''));
    });

    // Live interactive 3D hero preview
    const canvas = container.querySelector('#hero-3d-canvas');
    const ctx = canvas.getContext('2d');
    const viewState = { rotX: 0.32, rotY: 0.4, zoom: 0.95, unitScale: 72, camZ: 7.4, bondScale: 0.85 };
    let heroMode = 'eth';
    const ethScene = ScienceLab.data.MOLECULES.find((m) => m.id === 'c2h5oh');
    const dnaScene = (function () {
      const atoms = [], bonds = [];
      const bases = ['A', 'T', 'G', 'C', 'A', 'C', 'G', 'T', 'G'];
      const comp = { A: 'T', T: 'A', G: 'C', C: 'G' };
      const col = { A: '#34d399', T: '#fb7185', G: '#38bdf8', C: '#fbbf24' };
      for (let i = 0; i < bases.length; i++) {
        const ang = i * 0.65;
        const y = (i - 4) * 0.56;
        const x1 = Math.cos(ang) * 1.3, z1 = Math.sin(ang) * 1.3;
        const i1 = atoms.length; atoms.push({ x: x1, y, z: z1, r: 0.19, color: '#a78bfa' });
        const i2 = atoms.length; atoms.push({ x: -x1, y, z: -z1, r: 0.19, color: '#38bdf8' });
        const b1 = bases[i], b2 = comp[b1];
        const ib1 = atoms.length; atoms.push({ x: x1 * 0.4, y, z: z1 * 0.4, r: 0.24, color: col[b1], glow: col[b1], label: b1 });
        const ib2 = atoms.length; atoms.push({ x: -x1 * 0.4, y, z: -z1 * 0.4, r: 0.24, color: col[b2], glow: col[b2], label: b2 });
        bonds.push({ from: i1, to: ib1, order: 1, color: '#94a3b8' });
        bonds.push({ from: i2, to: ib2, order: 1, color: '#94a3b8' });
        bonds.push({ from: ib1, to: ib2, order: 2, dashed: true, color: '#e2e8f0' });
        if (i > 0) {
          bonds.push({ from: i1 - 4, to: i1, order: 1, color: '#a78bfa' });
          bonds.push({ from: i2 - 4, to: i2, order: 1, color: '#38bdf8' });
        }
      }
      return { atoms, bonds };
    })();

    const detach = ScienceLab.renderer3d.attachOrbitControls(canvas, viewState);
    let rafId = null;
    function loop() {
      if (!viewState.userDragging) viewState.rotY += 0.011;
      ScienceLab.renderer3d.renderScene(ctx, canvas.width, canvas.height, heroMode === 'eth' ? ethScene : dnaScene, viewState);
      rafId = requestAnimationFrame(loop);
    }
    loop();

    const bEth = container.querySelector('#hero-p-eth');
    const bDna = container.querySelector('#hero-p-dna');
    const badge = container.querySelector('#hero-3d-badge');
    bEth.onclick = () => {
      heroMode = 'eth'; viewState.unitScale = 72; viewState.camZ = 7.4;
      bEth.classList.add('active', 'chem'); bDna.classList.remove('active', 'bio');
      badge.className = 'badge badge-chemistry'; badge.textContent = '3D Live Preview • Ethanol';
    };
    bDna.onclick = () => {
      heroMode = 'dna'; viewState.unitScale = 60; viewState.camZ = 8.4;
      bDna.classList.add('active', 'bio'); bEth.classList.remove('active', 'chem');
      badge.className = 'badge badge-biology'; badge.textContent = '3D Live Preview • DNA Helix';
    };

    ScienceLab.app.setCleanup(() => { if (rafId) cancelAnimationFrame(rafId); detach(); });
  }

  return { render };
})();
