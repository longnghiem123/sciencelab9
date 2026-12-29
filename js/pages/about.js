// ScienceLab 9 – About & Scientific Principles Page
window.ScienceLab = window.ScienceLab || {};
ScienceLab.pages = ScienceLab.pages || {};

ScienceLab.pages.about = (function () {
  function render(container) {
    container.innerHTML = `
      <div class="section-header">
        <div>
          <span class="badge badge-physics">ABOUT SCIENCELAB 9</span>
          <h1 style="font-size:26px;font-weight:800;margin-top:6px">ScienceLab 9 – Interactive Virtual Science Laboratory</h1>
          <p class="section-sub">“Learn by Exploring – Understand by Experimenting” (Học bằng khám phá – Hiểu bằng thực nghiệm)</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px">
        <div class="card">
          <h3 style="font-size:17px;color:var(--physics);margin-bottom:8px">Sứ mệnh giáo dục</h3>
          <p style="font-size:13.5px;color:var(--text-secondary);line-height:1.7">
            ScienceLab 9 được xây dựng nhằm chuyển đổi kiến thức Khoa học tự nhiên lớp 9 (theo Chương trình Giáo dục Phổ thông mới tại Việt Nam) thành các <strong>mô hình trực quan 2D/3D tương tác thực sự</strong>. Thay vì chỉ đọc lý thuyết hay xem video thụ động, học sinh được trực tiếp kéo thả, điều chỉnh thông số, đặt giả thuyết, kiểm chứng và lưu lại dữ liệu thực nghiệm của riêng mình.
          </p>
        </div>
        <div class="card">
          <h3 style="font-size:17px;color:var(--chemistry);margin-bottom:8px">Nguyên tắc khoa học nghiêm ngặt</h3>
          <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--text-secondary);line-height:1.7">
            <li>Mọi kết quả tính toán đều bám sát công thức chuẩn (không tạo số ngẫu nhiên giả lập).</li>
            <li>Phân biệt rõ mô hình lý tưởng (ví dụ: không ma sát, thấu kính mỏng) và hiện tượng thực tế.</li>
            <li>Phản ứng hóa học luôn cân bằng đúng số nguyên tử từng nguyên tố trước và sau.</li>
            <li>Quá trình Nguyên phân &amp; Giảm phân thể hiện chính xác trạng thái (đơn/kép) và số lượng NST ở từng kỳ.</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px">
        <h3 style="font-size:16px;margin-bottom:12px">Giả định mô hình hóa được công bố minh bạch</h3>
        <table class="sci-table">
          <thead><tr><th>Bộ môn</th><th>Mô phỏng</th><th>Giả định đơn giản hóa</th></tr></thead>
          <tbody>
            <tr><td><span class="badge badge-physics">Vật lý</span></td><td>Quang học &amp; Thấu kính</td><td>Thấu kính mỏng lý tưởng, chùm tia hẹp gần trục chính, bỏ qua quang sai.</td></tr>
            <tr><td><span class="badge badge-physics">Vật lý</span></td><td>Cơ năng &amp; Mạch điện</td><td>Có tùy chọn g = 10 m/s² (quy ước SGK) hoặc 9.81 m/s²; bỏ qua điện trở dây dẫn &amp; nội trở nguồn.</td></tr>
            <tr><td><span class="badge badge-chemistry">Hóa học</span></td><td>Phân tử 3D &amp; Builder</td><td>Quy tắc hóa trị cơ bản (C=4, O=2, H=1); bán kính nguyên tử chuẩn hóa CPK để dễ quan sát.</td></tr>
            <tr><td><span class="badge badge-biology">Sinh học</span></td><td>DNA 3D &amp; Phân bào</td><td>Minh họa đại diện 2n = 2/4/6 để quan sát rõ từng cặp NST tương đồng và trạng thái cromatit.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <h3 style="font-size:16px;margin-bottom:8px">Nguồn tài liệu tham khảo</h3>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:var(--text-secondary);line-height:1.7">
          <li>Sách giáo khoa <strong>Khoa học tự nhiên 9</strong> – Bộ sách Kết nối tri thức với cuộc sống / Chân trời sáng tạo / Cánh diều (NXB Giáo dục Việt Nam).</li>
          <li>Quy ước màu CPK (Corey–Pauling–Koltun) cho mô hình cấu trúc phân tử hóa học 3D.</li>
          <li>Mô hình nguyên tắc bổ sung Watson–Crick và quy luật di truyền Mendel cổ điển.</li>
        </ul>
      </div>
    `;
  }

  return { render };
})();
