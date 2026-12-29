// ScienceLab 9 – Built-in Context-Aware AI Science Assistant Knowledge Engine
window.ScienceLab = window.ScienceLab || {};
ScienceLab.data = ScienceLab.data || {};

ScienceLab.data.aiKnowledge = {
  answer(question, ctx) {
    const q = (question || '').toLowerCase();
    const liveParams = Object.entries(ctx.params || {})
      .map(([k, v]) => `• **${k}**: \`${v}\``)
      .join('\n');
    const contextBlock = liveParams ? `\n\nDữ liệu hiện tại trên phòng thí nghiệm (**${ctx.simName}**):\n${liveParams}` : '';

    // Context-specific analysis triggers
    if (q.includes('phân tích') || q.includes('kết quả hiện tại') || q.includes('đang chạy')) {
      return `Mình đang đọc trực tiếp trạng thái mô phỏng **${ctx.simName}**. ${ctx.summary || ''}${contextBlock}\n\n**Gợi ý khám phá tiếp theo:** Hãy thay đổi 1 thông số mỗi lần (giữ cố định các thông số còn lại) để kiểm chứng mối quan hệ nhân – quả rồi bấm **Lưu vào Sổ tay** để so sánh hai lần đo!`;
    }

    // Physics topics
    if (q.includes('thấu kính') || q.includes('ảnh ảo') || q.includes('ảnh thật') || q.includes('tiêu cự')) {
      return `**Nguyên lý Thấu kính (KHTN 9):**\nCông thức thấu kính mỏng: \`1/f = 1/d + 1/d'\` và độ phóng đại \`k = -d'/d\`.\n- **Thấu kính hội tụ (f > 0):**\n  • \`d > 2f\`: ảnh thật, ngược chiều, nhỏ hơn vật.\n  • \`f < d < 2f\`: ảnh thật, ngược chiều, lớn hơn vật.\n  • \`d < f\`: **ảnh ảo, cùng chiều, lớn hơn vật** (ứng dụng làm kính lúp!).\n- **Thấu kính phân kỳ (f < 0):** luôn cho **ảnh ảo, cùng chiều, nhỏ hơn vật** ở mọi vị trí đặt vật.${contextBlock}`;
    }
    if (q.includes('khúc xạ') || q.includes('snell') || q.includes('phản xạ toàn phần') || q.includes('chiết suất')) {
      return `**Định luật Khúc xạ ánh sáng (Snell):**\n\`n₁ · sin(i) = n₂ · sin(r)\`\n- Khi ánh sáng đi từ môi trường chiết suất nhỏ sang lớn (\`n₁ < n₂\`), tia sáng gãy **gần pháp tuyến hơn** (\`r < i\`).\n- Khi đi từ môi trường chiết suất lớn sang nhỏ (\`n₁ > n₂\`) và \`i ≥ i_gh\` với \`sin(i_gh) = n₂/n₁\`, xảy ra hiện tượng **phản xạ toàn phần** (ứng dụng trong cáp quang!).${contextBlock}`;
    }
    if (q.includes('phản xạ') || q.includes('góc tới')) {
      return `**Định luật Phản xạ ánh sáng:**\nTia phản xạ nằm trong mặt phẳng chứa tia tới và pháp tuyến; góc phản xạ luôn **bằng** góc tới (\`i' = i\`).\n⚠️ Lưu ý bẫy hay gặp: góc tới được đo giữa **tia tới và pháp tuyến**, KHÔNG phải với mặt gương!${contextBlock}`;
    }
    if (q.includes('tán sắc') || q.includes('lăng kính') || q.includes('cầu vồng')) {
      return `**Tán sắc ánh sáng trắng qua lăng kính:**\nÁnh sáng trắng là hỗn hợp của vô số ánh sáng đơn sắc có bước sóng khác nhau (từ Đỏ đến Tím). Vì chiết suất thủy tinh với tia **tím lớn hơn tia đỏ** (\`n_tím > n_đỏ\`), tia tím bị lệch nhiều nhất và tia đỏ lệch ít nhất khi đi qua lăng kính.${contextBlock}`;
    }
    if (q.includes('động năng') || q.includes('thế năng') || q.includes('cơ năng') || q.includes('ma sát')) {
      return `**Năng lượng cơ học:**\n- Động năng: \`Wđ = ½·m·v²\` (phụ thuộc **bình phương** vận tốc!)\n- Thế năng trọng trường: \`Wt = m·g·h\`\n- Khi **bỏ qua ma sát**: tổng cơ năng \`W = Wđ + Wt\` được bảo toàn.\n- Khi **có ma sát**: một phần cơ năng chuyển hóa thành **nhiệt năng (Q)** nên đỉnh độ cao vật đạt được giảm dần.${contextBlock}`;
    }
    if (q.includes('công suất') || q.includes('công cơ học')) {
      return `**Công cơ học & Công suất:**\n- Công cơ học: \`A = F · s\` (đơn vị Jun – J). Nếu lực hợp góc α với phương dịch chuyển thì \`A = F · s · cos(α)\`.\n- Công suất: \`P = A / t\` (đơn vị Oát – W), cho biết tốc độ thực hiện công nhanh hay chậm.${contextBlock}`;
    }
    if (q.includes('mạch điện') || q.includes('định luật ôm') || q.includes('điện trở') || q.includes('ampe') || q.includes('vôn')) {
      return `**Định luật Ôm & Phân tích mạch:**\n- \`I = U / R\`\n- **Nối tiếp:** \`R_tđ = R₁ + R₂\`, dòng điện như nhau qua mọi linh kiện (\`I = I₁ = I₂\`).\n- **Song song:** \`1/R_tđ = 1/R₁ + 1/R₂\`, hiệu điện thế hai nhánh bằng nhau (\`U = U₁ = U₂\`).\n- **Ampe kế** luôn mắc nối tiếp; **Vôn kế** luôn mắc song song với đoạn mạch cần đo.${contextBlock}`;
    }

    // Chemistry topics
    if (q.includes('alkane') || q.includes('alkene') || q.includes('brom') || q.includes('hydrocarbon') || q.includes('methane') || q.includes('ethylene')) {
      return `**Phân biệt Alkane và Alkene:**\n- **Alkane (CₙH₂ₙ₊₂):** chỉ có liên kết đơn C–C, C–H bền vững. Cấu trúc quanh C là **tứ diện (109.5°)**. Không làm mất màu dung dịch Br₂ ở điều kiện thường.\n- **Alkene (CₙH₂ₙ):** có 1 liên kết đôi C=C phẳng (**120°**) chứa 1 liên kết kém bền. **Làm mất màu dung dịch Br₂** ngay điều kiện thường theo phản ứng cộng: \`C₂H₄ + Br₂ → C₂H₄Br₂\`.${contextBlock}`;
    }
    if (q.includes('ester') || q.includes('ethanol') || q.includes('acetic') || q.includes('giấm') || q.includes('rượu')) {
      return `**Ethanol & Acetic acid:**\n- **Ethanol (C₂H₅OH):** chứa nhóm **–OH**, tan vô hạn trong nước, tác dụng Na sinh khí H₂.\n- **Acetic acid (CH₃COOH):** chứa nhóm **–COOH**, làm quỳ tím hóa đỏ, tác dụng CaCO₃ giải phóng CO₂↑.\n- **Phản ứng Ester hóa:** \`CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O\` (xúc tác H₂SO₄ đặc, t°). H₂SO₄ đặc vừa xúc tác vừa hút nước để tăng hiệu suất tạo ester thơm.${contextBlock}`;
    }
    if (q.includes('hóa trị') || q.includes('liên kết')) {
      return `**Quy tắc hóa trị trong Hóa học hữu cơ lớp 9:**\n- **Carbon (C):** hóa trị **IV** (luôn có tổng số nét liên kết = 4)\n- **Oxygen (O):** hóa trị **II** (tổng số nét liên kết = 2)\n- **Hydrogen (H):** hóa trị **I** (chỉ 1 liên kết đơn)\nHãy thử lắp ghép trực tiếp trong **Hydrocarbon Lab → Molecular Builder** để tự kiểm chứng!`;
    }

    // Biology topics
    if (q.includes('dna') || q.includes('rna') || q.includes('phiên mã') || q.includes('nhân đôi') || q.includes('adenine') || q.includes('uracil')) {
      return `**DNA, RNA & Nguyên tắc bổ sung:**\n- **DNA (2 mạch xoắn kép):** gồm A, T, G, C. Liên kết: \`A=T\` (2 liên kết H), \`G≡C\` (3 liên kết H). Khi nhân đôi theo nguyên tắc **bán bảo tồn**, mỗi DNA con giữ lại 1 mạch cũ.\n- **RNA (1 mạch):** gồm A, U, G, C (dùng **Uracil U** thay cho Thymine T).\n- **Phiên mã (từ mạch khuôn DNA → mRNA):** \`A→U, T→A, G→C, C→G\`.${contextBlock}`;
    }
    if (q.includes('nguyên phân') || q.includes('giảm phân') || q.includes('nst') || q.includes('nhiễm sắc thể') || q.includes('cromatit')) {
      return `**Nguyên phân vs Giảm phân:**\n- **Nguyên phân (tế bào sinh dưỡng):** 1 lần phân bào → 2 tế bào con có bộ NST **2n** giống mẹ.\n- **Giảm phân (tế bào sinh dục chín):** 2 lần phân bào liên tiếp (GP I tách cặp tương đồng, GP II tách cromatit) → 4 tế bào con đơn bội **n**.\n💡 Mẹo nhớ: ở Kỳ sau Nguyên phân có \`4n NST đơn\`; ở Kỳ sau GP I có \`2n NST kép\`.${contextBlock}`;
    }
    if (q.includes('mendel') || q.includes('punnett') || q.includes('kiểu gen') || q.includes('kiểu hình') || q.includes('giao tử')) {
      return `**Quy luật di truyền Mendel:**\n- **Lai 1 cặp (Aa × Aa):** giao tử mỗi bên là 1/2 A : 1/2 a → F₁: **1 AA : 2 Aa : 1 aa** (3 trội : 1 lặn).\n- **Lai phân tích (Aa × aa):** 1 trội : 1 lặn (dùng để kiểm tra kiểu gen của cá thể mang tính trạng trội).\n- **Lai 2 cặp phân li độc lập (AaBb × AaBb):** tỷ lệ kiểu hình **9 : 3 : 3 : 1**.${contextBlock}`;
    }

    if (q.includes('câu hỏi') || q.includes('nâng cao') || q.includes('thử thách') || q.includes('luyện')) {
      const suggestions = {
        physics: 'Câu hỏi nâng cao cho bạn: **Một thấu kính hội tụ f = 15 cm tạo ảnh thật lớn gấp 2 lần vật. Hãy tính khoảng cách từ vật đến ảnh (d + d\')?** (Gợi ý: k = -2 ⇒ d\' = 2d).',
        chemistry: 'Câu hỏi nâng cao cho bạn: **Đốt cháy hoàn toàn một hydrocarbon X thu được số mol H₂O lớn hơn số mol CO₂. X thuộc dãy đồng đẳng Alkane hay Alkene? Giải thích!**',
        biology: 'Câu hỏi nâng cao cho bạn: **Một loài có 2n = 14 (như đậu Hà Lan). Ở Kỳ giữa Giảm phân I và Kỳ giữa Giảm phân II, số NST kép trong mỗi tế bào là bao nhiêu?**'
      };
      return suggestions[ctx.subject] || 'Bạn hãy mở một mô phỏng Vật lý, Hóa học hoặc Sinh học, rồi hỏi mình câu hỏi nâng cao — mình sẽ đặt câu hỏi bám sát đúng mô phỏng bạn đang thực hành!';
    }

    return `Mình là **Trợ lý AI Khoa học** tích hợp sẵn cho KHTN 9 (chế độ cục bộ, không cần API key). Hiện bạn đang ở **${ctx.simName}**.${contextBlock}\n\nBạn có thể hỏi mình về:\n- Giải thích **công thức** (thấu kính, định luật Ôm, Wđ/Wt, liên kết hydrogen DNA...)\n- **Phân tích kết quả hiện tại** trên mô phỏng\n- Phân biệt **Alkane vs Alkene**, **Nguyên phân vs Giảm phân**\n- Gợi ý **thí nghiệm** hoặc **câu hỏi nâng cao**!`;
  }
};
