// ScienceLab 9 – Knowledge Library Curriculum (8-part structured lessons for KHTN 9)
window.ScienceLab = window.ScienceLab || {};
ScienceLab.data = ScienceLab.data || {};

ScienceLab.data.LESSONS = [
  {
    id: 'lesson-optics',
    subject: 'physics',
    title: 'Phản xạ, Khúc xạ & Thấu kính',
    subtitle: 'Quang học hình học & Tán sắc ánh sáng lớp 9',
    route: 'physics',
    sub: 'optics-convex',
    duration: '25 phút',
    objectives: [
      'Phát biểu và vận dụng định luật phản xạ ánh sáng (i\' = i) và định luật khúc xạ ánh sáng (n₁ sin i = n₂ sin r).',
      'Xác định được đường truyền của ba tia sáng đặc biệt qua thấu kính hội tụ và phân kỳ.',
      'Giải thích sự tạo ảnh thật/ảnh ảo qua thấu kính và hiện tượng tán sắc ánh sáng trắng qua lăng kính.'
    ],
    theory: 'Khi ánh sáng gặp mặt phân cách giữa hai môi trường trong suốt, một phần bị phản xạ theo quy luật góc phản xạ bằng góc tới, phần còn lại đi sang môi trường thứ hai và bị gãy khúc (khúc xạ). Thấu kính hội tụ có phần rìa mỏng hơn phần giữa, làm hội tụ chùm tia tới song song tại tiêu điểm chính F\'. Thấu kính phân kỳ có phần rìa dày hơn phần giữa, luôn tạo ảnh ảo cùng chiều, nhỏ hơn vật.',
    formulas: [
      'Định luật phản xạ:  i\' = i',
      'Định luật khúc xạ (Snell):  n₁ · sin(i) = n₂ · sin(r)',
      'Công thức thấu kính mỏng:  1/f = 1/d + 1/d\'   (TKPK: quy ước f < 0)',
      'Độ phóng đại ảnh:  k = -d\'/d   (|k| = h\'/h)'
    ],
    guide: 'Mở mô phỏng Thấu kính hội tụ. Kéo vật sáng AB từ ngoài 2f tiến dần về F rồi vào trong khoảng OF. Ghi nhận sự thay đổi của loại ảnh (thật/ảo), chiều ảnh và độ lớn ảnh.',
    quiz: {
      q: 'Đặt vật sáng AB vuông góc với trục chính của thấu kính hội tụ có tiêu cự f = 12 cm, cách thấu kính d = 8 cm. Ảnh thu được có tính chất gì?',
      options: ['Ảnh thật, ngược chiều, lớn hơn vật', 'Ảnh ảo, cùng chiều, lớn hơn vật', 'Ảnh ảo, cùng chiều, nhỏ hơn vật', 'Không có ảnh'],
      answer: 1,
      explain: 'Vì d = 8 cm < f = 12 cm (vật nằm trong khoảng tiêu cự OF), thấu kính hội tụ luôn cho ảnh ảo, cùng chiều và lớn hơn vật (d\' = -24 cm, |k| = 3).'
    },
    exercise: 'Tính khoảng cách ảnh d\' và độ phóng đại k khi đặt vật cách thấu kính hội tụ f = 10 cm một khoảng d = 30 cm. Kiểm chứng lại bằng thanh kéo trong Physics Lab.',
    refs: 'SGK Khoa học tự nhiên 9 (Kết nối tri thức / Chân trời sáng tạo / Cánh diều) – Chủ đề Ánh sáng.'
  },
  {
    id: 'lesson-energy',
    subject: 'physics',
    title: 'Công, Công suất & Cơ năng',
    subtitle: 'Động năng, Thế năng trọng trường và Định luật bảo toàn',
    route: 'physics',
    sub: 'energy',
    duration: '20 phút',
    objectives: [
      'Tính được công cơ học A = F·s và công suất P = A/t trong các tình huống thực tế.',
      'Phân biệt động năng (phụ thuộc khối lượng & bình phương vận tốc) và thế năng trọng trường.',
      'Giải thích sự chuyển hóa qua lại giữa động năng và thế năng, vai trò của ma sát sinh nhiệt năng.'
    ],
    theory: 'Năng lượng không tự sinh ra cũng không tự mất đi, chỉ chuyển hóa từ dạng này sang dạng khác. Khi một vật chuyển động trên máng trượt lý tưởng không ma sát, tổng cơ năng W = Wđ + Wt luôn không đổi. Trong thực tế có lực ma sát, một phần cơ năng chuyển hóa thành nhiệt năng làm nóng bề mặt tiếp xúc.',
    formulas: [
      'Công cơ học:  A = F · s   (J)',
      'Công suất:  P = A / t   (W)',
      'Động năng:  Wđ = ½ · m · v²   (J)',
      'Thế năng trọng trường:  Wt = m · g · h   (J)',
      'Cơ năng (bảo toàn khi không ma sát):  W = Wđ + Wt = const'
    ],
    guide: 'Trong Energy Lab, chọn chế độ Máng trượt. Chạy thử với ma sát = 0% và quan sát cột Cơ năng luôn cố định. Sau đó tăng ma sát lên 40% và quan sát cột Nhiệt năng tăng dần.',
    quiz: {
      q: 'Nếu giữ nguyên khối lượng m và tăng vận tốc v của vật lên gấp 2 lần thì động năng Wđ thay đổi thế nào?',
      options: ['Tăng 2 lần', 'Tăng 4 lần', 'Giảm 2 lần', 'Không đổi'],
      answer: 1,
      explain: 'Vì Wđ = ½mv² tỉ lệ thuận với bình phương vận tốc v², nên khi v tăng 2 lần thì Wđ tăng 2² = 4 lần.'
    },
    exercise: 'Một vật nặng 2 kg ở độ cao 5 m (g = 10 m/s²). Bỏ qua ma sát, tính vận tốc cực đại của vật khi xuống đến chân máng trượt (h = 0).',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Năng lượng và sự biến đổi.'
  },
  {
    id: 'lesson-electricity',
    subject: 'physics',
    title: 'Định luật Ôm & Mạch điện',
    subtitle: 'Mạch nối tiếp, mạch song song và đo lường điện',
    route: 'physics',
    sub: 'electricity',
    duration: '25 phút',
    objectives: [
      'Phát biểu định luật Ôm I = U / R và hiểu ý nghĩa vật lý của điện trở R.',
      'Tính được điện trở tương đương của đoạn mạch nối tiếp và song song.',
      'Biết cách mắc Ampe kế (nối tiếp) và Vôn kế (song song) đúng kỹ thuật.'
    ],
    theory: 'Cường độ dòng điện chạy qua dây dẫn tỉ lệ thuận với hiệu điện thế đặt vào hai đầu dây và tỉ lệ nghịch với điện trở của dây. Trong mạch nối tiếp, cường độ dòng điện như nhau tại mọi điểm; trong mạch song song, hiệu điện thế giữa hai đầu các nhánh bằng nhau.',
    formulas: [
      'Định luật Ôm:  I = U / R   (A)',
      'Mạch nối tiếp:  R_tđ = R₁ + R₂ ;  I = I₁ = I₂ ;  U = U₁ + U₂',
      'Mạch song song:  1/R_tđ = 1/R₁ + 1/R₂ ;  U = U₁ = U₂ ;  I = I₁ + I₂',
      'Công suất tiêu thụ:  P = U · I = I² · R   (W)'
    ],
    guide: 'Chuyển đổi giữa sơ đồ Nối tiếp và Song song trong Electricity Lab. Thay đổi điện trở R₁ và R₂ để quan sát sự thay đổi độ sáng bóng đèn và số chỉ Ampe kế.',
    quiz: {
      q: 'Hai điện trở R₁ = 6 Ω và R₂ = 12 Ω mắc song song vào nguồn U = 12 V. Cường độ dòng điện mạch chính là:',
      options: ['0.67 A', '1 A', '2 A', '3 A'],
      answer: 3,
      explain: 'R_tđ = (6×12)/(6+12) = 4 Ω. Suy ra I = U / R_tđ = 12 / 4 = 3 A.'
    },
    exercise: 'Tự thiết kế mạch gồm nguồn 12 V và 2 điện trở sao cho Ampe kế chỉ đúng 1.5 A.',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Điện.'
  },
  {
    id: 'lesson-hydrocarbon',
    subject: 'chemistry',
    title: 'Hydrocarbon: Alkane & Alkene',
    subtitle: 'Cấu trúc phân tử 3D, đồng đẳng và phản ứng đặc trưng',
    route: 'chemistry',
    sub: 'hydrocarbon',
    duration: '25 phút',
    objectives: [
      'Phân biệt công thức tổng quát của Alkane (CₙH₂ₙ₊₂) và Alkene (CₙH₂ₙ).',
      'Nhận diện liên kết đơn C–C, C–H (tứ diện) và liên kết đôi C=C (phẳng).',
      'Giải thích vì sao ethylene làm mất màu dung dịch Br₂ còn methane thì không.'
    ],
    theory: 'Hóa trị của Carbon trong hợp chất hữu cơ luôn là IV, Hydrogen là I, Oxygen là II. Alkane chỉ chứa các liên kết đơn bền vững nên phản ứng đặc trưng là thế. Alkene chứa liên kết đôi C=C có một liên kết kém bền nên dễ tham gia phản ứng cộng (ví dụ cộng Br₂) và trùng hợp.',
    formulas: [
      'Alkane:  CₙH₂ₙ₊₂  (n ≥ 1)   — Ví dụ: CH₄, C₂H₆, C₃H₈, C₄H₁₀',
      'Alkene:  CₙH₂ₙ  (n ≥ 2)     — Ví dụ: C₂H₄, C₃H₆',
      'Đốt cháy Alkane:  CₙH₂ₙ₊₂ + (3n+1)/2 O₂ → nCO₂ + (n+1)H₂O',
      'Cộng Brom của Alkene:  C₂H₄ + Br₂ → C₂H₄Br₂'
    ],
    guide: 'Mở Molecular Builder trong Hydrocarbon Lab, lắp ghép thử CH₄ (4 liên kết đơn) và C₂H₄ (1 liên kết đôi + 4 liên kết đơn) rồi kiểm tra hóa trị tự động.',
    quiz: {
      q: 'Thuốc thử nào dùng để phân biệt nhanh khí Methane (CH₄) và khí Ethylene (C₂H₄) ở điều kiện thường?',
      options: ['Nước cất', 'Dung dịch Bromine (Br₂)', 'Quỳ tím khô', 'Khí Oxygen'],
      answer: 1,
      explain: 'Ethylene có liên kết đôi C=C nên tham gia phản ứng cộng làm mất màu nâu đỏ của dung dịch Br₂ ngay ở điều kiện thường; methane không có phản ứng này.'
    },
    exercise: 'Dùng trình so sánh dãy đồng đẳng để lập bảng khối lượng mol và nhiệt độ sôi từ CH₄ đến C₄H₁₀.',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Hydrocarbon và nguồn nhiên liệu.'
  },
  {
    id: 'lesson-organic',
    subject: 'chemistry',
    title: 'Ethanol, Acetic acid & Ester hóa',
    subtitle: 'Nhóm chức –OH, –COOH và các phản ứng hữu cơ quan trọng',
    route: 'chemistry',
    sub: 'reactions',
    duration: '20 phút',
    objectives: [
      'Nêu được cấu tạo và tính chất đặc trưng của Ethanol (–OH) và Acetic acid (–COOH).',
      'Viết và cân bằng đúng phương trình phản ứng với Na, CaCO₃ và phản ứng ester hóa.',
      'Giải thích vai trò xúc tác và hút nước của H₂SO₄ đặc trong phản ứng ester hóa.'
    ],
    theory: 'Ethanol có nhóm –OH liên kết với gốc –C₂H₅ nên tác dụng với Na giải phóng H₂. Acetic acid có nhóm –COOH tạo tính acid yếu điển hình (làm quỳ tím hóa đỏ, tác dụng với đá vôi sủi bọt CO₂). Khi đun nóng hai chất này có xúc tác H₂SO₄ đặc sẽ xảy ra phản ứng thuận nghịch tạo ester ethyl acetate có mùi thơm.',
    formulas: [
      '2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑',
      '2CH₃COOH + CaCO₃ → (CH₃COO)₂Ca + H₂O + CO₂↑',
      'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O   (H₂SO₄ đặc, t°)'
    ],
    guide: 'Trong Reaction Lab, chọn lần lượt phản ứng của Ethanol với Na và phản ứng Ester hóa để quan sát hiện tượng và kiểm tra cân bằng nguyên tử trước/sau phản ứng.',
    quiz: {
      q: 'Trong phản ứng ester hóa giữa CH₃COOH và C₂H₅OH, H₂SO₄ đặc có vai trò gì?',
      options: ['Chất tham gia chính tạo mùi thơm', 'Chất xúc tác và hút nước', 'Chất làm lạnh hỗn hợp', 'Chất khử màu'],
      answer: 1,
      explain: 'H₂SO₄ đặc giúp tăng tốc độ phản ứng (xúc tác) và hút nước sinh ra để cân bằng chuyển dịch sang phải, tăng hiệu suất tạo ester.'
    },
    exercise: 'Phân biệt 3 lọ không nhãn chứa: Ethanol, Acetic acid và nước cất bằng phương pháp hóa học.',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Ethylic alcohol và Acetic acid.'
  },
  {
    id: 'lesson-dna',
    subject: 'biology',
    title: 'DNA, RNA, Nhân đôi & Phiên mã',
    subtitle: 'Cơ sở phân tử của hiện tượng di truyền',
    route: 'biology',
    sub: 'dna',
    duration: '25 phút',
    objectives: [
      'Mô tả cấu trúc xoắn kép của DNA và nguyên tắc bổ sung A–T, G–C.',
      'Phân biệt cấu trúc DNA (2 mạch, T) với RNA (1 mạch, U).',
      'Trình bày cơ chế nhân đôi DNA (bán bảo tồn) và phiên mã tạo mRNA.'
    ],
    theory: 'DNA gồm 2 mạch polynucleotide xoắn đều quanh trục tưởng tượng, liên kết theo nguyên tắc bổ sung: A liên kết T bằng 2 liên kết hydrogen, G liên kết C bằng 3 liên kết hydrogen. Khi nhân đôi, mỗi DNA con giữ lại 1 mạch cũ của mẹ và tổng hợp 1 mạch mới (bán bảo tồn). Khi phiên mã tạo mRNA, mạch khuôn DNA bắt cặp: A→U, T→A, G→C, C→G.',
    formulas: [
      'Nguyên tắc bổ sung DNA:  A = T ;  G = C  →  A + G = T + C = 50% N',
      'Số liên kết hydrogen:  H = 2A + 3G',
      'Phiên mã (Mạch khuôn DNA → mRNA):  A→U, T→A, G→C, C→G'
    ],
    guide: 'Trong DNA & RNA Lab, chuyển sang chế độ Transcription, nhập một trình tự DNA ngắn và nhấn Chạy phiên mã để theo dõi từng nucleotide mRNA được lắp ghép.',
    quiz: {
      q: 'Một đoạn mạch khuôn DNA có trình tự: 3\'-A-T-G-C-A-5\'. Trình tự mRNA tương ứng là:',
      options: ['5\'-T-A-C-G-T-3\'', '5\'-U-A-C-G-U-3\'', '5\'-A-U-G-C-A-3\'', '5\'-G-C-A-T-G-3\''],
      answer: 1,
      explain: 'Theo nguyên tắc bổ sung khi phiên mã: A→U, T→A, G→C, C→G, A→U → 5\'-U-A-C-G-U-3\'.'
    },
    exercise: 'Một gen có A = 600 nucleotide và G = 900 nucleotide. Tính tổng số nucleotide N và số liên kết hydrogen H của gen.',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Từ gene đến tính trạng.'
  },
  {
    id: 'lesson-division',
    subject: 'biology',
    title: 'Nhiễm sắc thể & Phân bào',
    subtitle: 'Nguyên phân, Giảm phân và sự ổn định bộ NST loài',
    route: 'biology',
    sub: 'division',
    duration: '25 phút',
    objectives: [
      'Trình bày các cấp độ xoắn từ DNA → Histone → Chromatin → Nhiễm sắc thể.',
      'Theo dõi chính xác số lượng và trạng thái NST ở từng kỳ của Nguyên phân và Giảm phân.',
      'So sánh sự khác nhau và ý nghĩa sinh học giữa Nguyên phân và Giảm phân.'
    ],
    theory: 'Nguyên phân giúp cơ thể sinh trưởng và duy trì ổn định bộ NST lưỡng bội (2n): từ 1 tế bào mẹ 2n tạo 2 tế bào con đều có 2n. Giảm phân xảy ra ở tế bào sinh dục chín gồm 2 lần phân bào liên tiếp, từ 1 tế bào 2n tạo 4 tế bào con đơn bội (n), kết hợp thụ tinh giúp duy trì bộ NST đặc trưng của loài qua các thế hệ.',
    formulas: [
      'Nguyên phân (kỳ sau):  4n NST đơn  →  2 tế bào con (2n đơn)',
      'Giảm phân I (kỳ sau I):  2n NST kép tách nhau  →  2 tế bào (n kép)',
      'Giảm phân II (kỳ cuối II):  4 tế bào con đơn bội (n đơn)'
    ],
    guide: 'Trong Cell Division Lab, chọn 2n = 4 và nhấn Tiếp từng kỳ ở cả Nguyên phân và Giảm phân để đối chiếu số NST kép, NST đơn và cromatit.',
    quiz: {
      q: 'Ở loài có bộ NST 2n = 8, một tế bào ở Kỳ sau của Nguyên phân có bao nhiêu NST đơn?',
      options: ['4 NST đơn', '8 NST đơn', '16 NST đơn', '8 NST kép'],
      answer: 2,
      explain: 'Ở kỳ sau nguyên phân, 8 NST kép tách tâm động thành 16 NST đơn di chuyển về hai cực tế bào.'
    },
    exercise: 'Lập bảng so sánh vị trí xảy ra, số lần phân bào và kết quả tế bào con giữa Nguyên phân và Giảm phân.',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Nhiễm sắc thể.'
  },
  {
    id: 'lesson-genetics',
    subject: 'biology',
    title: 'Di truyền học Mendel',
    subtitle: 'Quy luật phân li và phân li độc lập qua bảng Punnett',
    route: 'biology',
    sub: 'genetics',
    duration: '20 phút',
    objectives: [
      'Biết cách viết giao tử từ kiểu gen của bố và mẹ.',
      'Xây dựng bảng Punnett cho phép lai 1 cặp và 2 cặp tính trạng.',
      'Xác định đúng tỷ lệ kiểu gen và kiểu hình ở đời con F₁ / F₂.'
    ],
    theory: 'Theo quy luật phân li của Mendel, trong quá trình tạo giao tử mỗi nhân tố di truyền trong cặp phân li về một giao tử. Với cặp bố mẹ dị hợp Aa × Aa, đời con cho tỷ lệ kiểu gen 1 AA : 2 Aa : 1 aa và tỷ lệ kiểu hình 3 trội : 1 lặn. Với lai 2 cặp phân li độc lập AaBb × AaBb, tỷ lệ kiểu hình thu được là 9 : 3 : 3 : 1.',
    formulas: [
      'Lai 1 cặp dị hợp (Aa × Aa):  KG = 1:2:1  |  KH = 3 trội : 1 lặn',
      'Lai phân tích (Aa × aa):  KG = 1:1  |  KH = 1 trội : 1 lặn',
      'Lai 2 cặp (AaBb × AaBb):  KH = 9 : 3 : 3 : 1'
    ],
    guide: 'Trong Genetics Lab, thử cả phép lai Aa × Aa và AaBb × AaBb, sau đó bấm Gieo ngẫu nhiên 1000 cá thể để thấy quy luật xác suất tiệm cận tỷ lệ lý thuyết Mendel!',
    quiz: {
      q: 'Ở đậu Hà Lan, hạt vàng (A) trội hoàn toàn so với xanh (a), trơn (B) trội hoàn toàn so với nhăn (b). Phép lai AaBb × AaBb cho bao nhiêu phần trăm cây hạt xanh, nhăn?',
      options: ['56.25% (9/16)', '18.75% (3/16)', '6.25% (1/16)', '25% (4/16)'],
      answer: 2,
      explain: 'Kiểu hình hạt xanh, nhăn có kiểu gen aabb = (1/4 aa) × (1/4 bb) = 1/16 = 6.25%.'
    },
    exercise: 'Xác định kiểu gen của bố mẹ nếu đời con có tỷ lệ kiểu hình 1 đỏ : 1 trắng (đỏ A trội hoàn toàn trắng a).',
    refs: 'SGK Khoa học tự nhiên 9 – Chủ đề Di truyền học Mendel.'
  }
];
