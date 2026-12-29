// ScienceLab 9 – Accurate 3D Molecular Data, Organic Chemistry Library & Chemical Reactions
window.ScienceLab = window.ScienceLab || {};
ScienceLab.data = ScienceLab.data || {};

ScienceLab.data.ELEMENTS = {
  C: { symbol: 'C', name: 'Carbon', color: '#475569', glow: '#94a3b8', r: 0.38, valence: 4, mass: 12 },
  H: { symbol: 'H', name: 'Hydrogen', color: '#e2e8f0', glow: '#f8fafc', r: 0.24, valence: 1, mass: 1 },
  O: { symbol: 'O', name: 'Oxygen', color: '#ef4444', glow: '#f87171', r: 0.35, valence: 2, mass: 16 },
  Br: { symbol: 'Br', name: 'Bromine', color: '#b45309', glow: '#f59e0b', r: 0.44, valence: 1, mass: 80 },
  Na: { symbol: 'Na', name: 'Sodium', color: '#6366f1', glow: '#818cf8', r: 0.46, valence: 1, mass: 23 }
};

function makeAtom(el, x, y, z) {
  const meta = ScienceLab.data.ELEMENTS[el];
  return { element: el, label: meta.symbol, color: meta.color, glow: meta.glow, r: meta.r, x, y, z };
}

ScienceLab.data.MOLECULES = [
  {
    id: 'ch4',
    name: 'Methane (Metan)',
    formula: 'CH₄',
    structural: 'CH₄  (4 liên kết đơn C–H)',
    category: 'alkane',
    mass: 16,
    bp: -161.5,
    state: 'Khí (đktc)',
    geometry: 'Tứ diện đều (góc liên kết ≈ 109.5°)',
    description: 'Hydrocarbon đơn giản nhất thuộc dãy đồng đẳng Alkane (CₙH₂ₙ₊₂). Phân tử chỉ chứa các liên kết đơn C–H.',
    physical: 'Chất khí không màu, không mùi, nhẹ hơn không khí (d = 16/29 ≈ 0.55), rất ít tan trong nước.',
    chemical: 'Phản ứng cháy tỏa nhiều nhiệt tạo CO₂ và H₂O; phản ứng thế với Cl₂ khi có ánh sáng.',
    uses: 'Thành phần chính của khí thiên nhiên, khí biogas; dùng làm nhiên liệu và nguyên liệu tổng hợp hóa chất.',
    atoms: [
      makeAtom('C', 0, 0, 0),
      makeAtom('H', 0.9, 0.9, 0.9),
      makeAtom('H', 0.9, -0.9, -0.9),
      makeAtom('H', -0.9, 0.9, -0.9),
      makeAtom('H', -0.9, -0.9, 0.9)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 }
    ]
  },
  {
    id: 'c2h6',
    name: 'Ethane (Etan)',
    formula: 'C₂H₆',
    structural: 'CH₃–CH₃',
    category: 'alkane',
    mass: 30,
    bp: -88.6,
    state: 'Khí (đktc)',
    geometry: 'Hai tứ diện nối qua liên kết đơn C–C (109.5°)',
    description: 'Alkane thứ hai trong dãy đồng đẳng, có 1 liên kết đơn C–C và 6 liên kết đơn C–H.',
    physical: 'Chất khí không màu, không mùi, ít tan trong nước, nặng hơn không khí một chút.',
    chemical: 'Tương tự methane: tham gia phản ứng cháy và phản ứng thế với halogen.',
    uses: 'Nguyên liệu quan trọng để cracking sản xuất ethylene (C₂H₄) phục vụ ngành nhựa.',
    atoms: [
      makeAtom('C', -0.8, 0, 0),
      makeAtom('C', 0.8, 0, 0),
      makeAtom('H', -1.25, 0.92, 0.3),
      makeAtom('H', -1.25, -0.2, -0.95),
      makeAtom('H', -1.25, -0.72, 0.65),
      makeAtom('H', 1.25, -0.92, -0.3),
      makeAtom('H', 1.25, 0.2, 0.95),
      makeAtom('H', 1.25, 0.72, -0.65)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 },
      { from: 1, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 }
    ]
  },
  {
    id: 'c3h8',
    name: 'Propane (Propan)',
    formula: 'C₃H₈',
    structural: 'CH₃–CH₂–CH₃',
    category: 'alkane',
    mass: 44,
    bp: -42.1,
    state: 'Khí (đktc)',
    geometry: 'Mạch carbon gấp khúc (góc C–C–C ≈ 109.5°)',
    description: 'Alkane có 3 nguyên tử C liên kết đơn thành mạch hở.',
    physical: 'Khí không màu, dễ hóa lỏng dưới áp suất vừa phải, nặng hơn không khí.',
    chemical: 'Cháy hoàn toàn tạo 3CO₂ + 4H₂O và tỏa nhiều nhiệt lượng.',
    uses: 'Thành phần chính của khí đốt hóa lỏng (LPG / bình gas gia đình).',
    atoms: [
      makeAtom('C', -1.35, -0.35, 0),
      makeAtom('C', 0, 0.45, 0),
      makeAtom('C', 1.35, -0.35, 0),
      makeAtom('H', -2.15, 0.2, 0),
      makeAtom('H', -1.45, -0.95, 0.78),
      makeAtom('H', -1.45, -0.95, -0.78),
      makeAtom('H', 0, 1.05, 0.78),
      makeAtom('H', 0, 1.05, -0.78),
      makeAtom('H', 2.15, 0.2, 0),
      makeAtom('H', 1.45, -0.95, 0.78),
      makeAtom('H', 1.45, -0.95, -0.78)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 }, { from: 0, to: 5, order: 1 },
      { from: 1, to: 6, order: 1 }, { from: 1, to: 7, order: 1 },
      { from: 2, to: 8, order: 1 }, { from: 2, to: 9, order: 1 }, { from: 2, to: 10, order: 1 }
    ]
  },
  {
    id: 'c4h10',
    name: 'Butane (Butan)',
    formula: 'C₄H₁₀',
    structural: 'CH₃–CH₂–CH₂–CH₃',
    category: 'alkane',
    mass: 58,
    bp: -0.5,
    state: 'Khí (đktc)',
    geometry: 'Mạch zic-zac 4 carbon sp³',
    description: 'Alkane mạch thẳng 4 carbon (n-butane); bắt đầu xuất hiện đồng phân mạch nhánh (isobutane).',
    physical: 'Khí không màu, hóa lỏng dễ dàng ở áp suất thấp.',
    chemical: 'Tham gia phản ứng cháy và phản ứng thế tương tự các alkane khác.',
    uses: 'Nhiên liệu trong bật lửa, bếp gas mini và phối trộn LPG.',
    atoms: [
      makeAtom('C', -1.9, -0.35, 0),
      makeAtom('C', -0.65, 0.4, 0),
      makeAtom('C', 0.65, -0.4, 0),
      makeAtom('C', 1.9, 0.35, 0),
      makeAtom('H', -2.7, 0.25, 0),
      makeAtom('H', -2.0, -0.95, 0.72),
      makeAtom('H', -2.0, -0.95, -0.72),
      makeAtom('H', -0.65, 1.0, 0.75),
      makeAtom('H', -0.65, 1.0, -0.75),
      makeAtom('H', 0.65, -1.0, 0.75),
      makeAtom('H', 0.65, -1.0, -0.75),
      makeAtom('H', 2.7, -0.25, 0),
      makeAtom('H', 2.0, 0.95, 0.72),
      makeAtom('H', 2.0, 0.95, -0.72)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 }, { from: 1, to: 2, order: 1 }, { from: 2, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 }, { from: 0, to: 5, order: 1 }, { from: 0, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 }, { from: 1, to: 8, order: 1 },
      { from: 2, to: 9, order: 1 }, { from: 2, to: 10, order: 1 },
      { from: 3, to: 11, order: 1 }, { from: 3, to: 12, order: 1 }, { from: 3, to: 13, order: 1 }
    ]
  },
  {
    id: 'c2h4',
    name: 'Ethylene (Etilen)',
    formula: 'C₂H₄',
    structural: 'CH₂=CH₂  (1 liên kết đôi C=C)',
    category: 'alkene',
    mass: 28,
    bp: -103.7,
    state: 'Khí (đktc)',
    geometry: 'Phẳng (tam giác đều, góc ≈ 120°)',
    description: 'Alkene đơn giản nhất (CₙH₂ₙ), có 1 liên kết đôi C=C gồm 1 liên kết bền và 1 liên kết kém bền dễ bị phá vỡ.',
    physical: 'Chất khí không màu, không mùi, ít tan trong nước, nhẹ hơn không khí (28 < 29).',
    chemical: 'Làm mất màu dung dịch Br₂ (phản ứng cộng), tham gia phản ứng trùng hợp tạo PE và cháy tỏa nhiệt.',
    uses: 'Sản xuất nhựa polyethylene (PE), ethanol, acetic acid và kích thích trái cây chín.',
    atoms: [
      makeAtom('C', -0.72, 0, 0),
      makeAtom('C', 0.72, 0, 0),
      makeAtom('H', -1.35, 0.9, 0),
      makeAtom('H', -1.35, -0.9, 0),
      makeAtom('H', 1.35, 0.9, 0),
      makeAtom('H', 1.35, -0.9, 0)
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 1, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 }
    ]
  },
  {
    id: 'c3h6',
    name: 'Propylene (Propilen)',
    formula: 'C₃H₆',
    structural: 'CH₂=CH–CH₃',
    category: 'alkene',
    mass: 42,
    bp: -47.6,
    state: 'Khí (đktc)',
    geometry: 'Đoạn C=C phẳng (120°), nhóm –CH₃ tứ diện (109.5°)',
    description: 'Alkene thứ hai trong dãy đồng đẳng với 1 liên kết đôi C=C và 1 liên kết đơn C–C.',
    physical: 'Chất khí không màu, ít tan trong nước.',
    chemical: 'Tương tự ethylene: làm mất màu nước brom, tham gia trùng hợp tạo nhựa PP.',
    uses: 'Nguyên liệu sản xuất nhựa polypropylene (PP), bao bì, ống dẫn và sợi tổng hợp.',
    atoms: [
      makeAtom('C', -1.3, 0, 0),
      makeAtom('C', 0.1, 0, 0),
      makeAtom('C', 1.35, 0.7, 0),
      makeAtom('H', -1.9, 0.88, 0),
      makeAtom('H', -1.9, -0.88, 0),
      makeAtom('H', 0.15, -1.0, 0),
      makeAtom('H', 2.2, 0.1, 0),
      makeAtom('H', 1.4, 1.35, 0.75),
      makeAtom('H', 1.4, 1.35, -0.75)
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 1, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 },
      { from: 2, to: 6, order: 1 }, { from: 2, to: 7, order: 1 }, { from: 2, to: 8, order: 1 }
    ]
  },
  {
    id: 'c2h5oh',
    name: 'Ethanol (Rượu etylic)',
    formula: 'C₂H₅OH (C₂H₆O)',
    structural: 'CH₃–CH₂–OH',
    category: 'organic',
    mass: 46,
    bp: 78.3,
    state: 'Lỏng (đktc)',
    geometry: 'Hai C tứ diện, nhóm chức –OH tạo góc ≈ 104.5°',
    description: 'Hợp chất hữu cơ chứa nhóm chức hydroxyl (–OH) liên kết với gốc hydrocarbon –C₂H₅.',
    physical: 'Chất lỏng không màu, mùi đặc trưng, nhẹ hơn nước (D ≈ 0.789 g/mL), tan vô hạn trong nước, sôi ở 78.3°C.',
    chemical: 'Cháy với ngọn lửa xanh nhạt; tác dụng với Na giải phóng H₂; tác dụng với acetic acid (ester hóa).',
    uses: 'Dung môi công nghiệp, cồn sát khuẩn (70°), nhiên liệu sinh học E5/E10, sản xuất đồ uống có cồn (có kiểm soát).',
    atoms: [
      makeAtom('C', -1.25, -0.2, 0),
      makeAtom('C', 0.15, 0.45, 0),
      makeAtom('O', 1.25, -0.45, 0),
      makeAtom('H', 2.05, 0.05, 0),
      makeAtom('H', -2.0, 0.4, 0),
      makeAtom('H', -1.35, -0.82, 0.78),
      makeAtom('H', -1.35, -0.82, -0.78),
      makeAtom('H', 0.2, 1.08, 0.76),
      makeAtom('H', 0.2, 1.08, -0.76)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 }, { from: 1, to: 2, order: 1 }, { from: 2, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 }, { from: 0, to: 5, order: 1 }, { from: 0, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 }, { from: 1, to: 8, order: 1 }
    ]
  },
  {
    id: 'ch3cooh',
    name: 'Acetic acid (Axit axetic)',
    formula: 'CH₃COOH (C₂H₄O₂)',
    structural: 'CH₃–C(=O)–OH',
    category: 'organic',
    mass: 60,
    bp: 118.1,
    state: 'Lỏng (đktc)',
    geometry: 'Carbon nhóm –COOH phẳng (sp²), –CH₃ tứ diện (sp³)',
    description: 'Acid hữu cơ chứa nhóm chức carboxyl (–COOH), quyết định tính acid đặc trưng.',
    physical: 'Chất lỏng không màu, vị chua, tan vô hạn trong nước, sôi ở 118.1°C. Giấm ăn chứa khoảng 2–5% CH₃COOH.',
    chemical: 'Làm quỳ tím hóa đỏ, tác dụng với kim loại hoạt động, base, oxide base, muối carbonate (CaCO₃ → CO₂↑) và ester hóa với ethanol.',
    uses: 'Sản xuất giấm ăn, tơ nhân tạo, dược phẩm, chất tẩy rửa và dung môi ester.',
    atoms: [
      makeAtom('C', -1.25, 0, 0),
      makeAtom('C', 0.2, 0.2, 0),
      makeAtom('O', 0.7, 1.35, 0),
      makeAtom('O', 0.95, -0.95, 0),
      makeAtom('H', 1.9, -0.7, 0),
      makeAtom('H', -1.7, 0.85, 0),
      makeAtom('H', -1.5, -0.5, 0.82),
      makeAtom('H', -1.5, -0.5, -0.82)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 2 },
      { from: 1, to: 3, order: 1 },
      { from: 3, to: 4, order: 1 },
      { from: 0, to: 5, order: 1 }, { from: 0, to: 6, order: 1 }, { from: 0, to: 7, order: 1 }
    ]
  },
  {
    id: 'co2',
    name: 'Carbon dioxide',
    formula: 'CO₂',
    structural: 'O=C=O',
    category: 'inorganic',
    mass: 44,
    bp: -78.5,
    state: 'Khí (đktc)',
    geometry: 'Thẳng (góc liên kết = 180°)',
    description: 'Sản phẩm chính khi đốt cháy hoàn toàn các hợp chất hữu cơ.',
    physical: 'Khí không màu, không duy trì sự cháy, nặng hơn không khí.',
    chemical: 'Làm đục nước vôi trong Ca(OH)₂ tạo kết tủa trắng CaCO₃.',
    uses: 'Quang hợp ở thực vật, bình chữa cháy, đồ uống có ga.',
    atoms: [
      makeAtom('C', 0, 0, 0),
      makeAtom('O', -1.35, 0, 0),
      makeAtom('O', 1.35, 0, 0)
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 2 }
    ]
  },
  {
    id: 'h2o',
    name: 'Nước (Water)',
    formula: 'H₂O',
    structural: 'H–O–H',
    category: 'inorganic',
    mass: 18,
    bp: 100,
    state: 'Lỏng (đktc)',
    geometry: 'Góc (góc liên kết ≈ 104.5°)',
    description: 'Dung môi phân cực quan trọng nhất đối với sự sống và phản ứng hóa học.',
    physical: 'Chất lỏng không màu, không mùi, sôi ở 100°C (1 atm).',
    chemical: 'Sản phẩm của phản ứng đốt cháy hydrocarbon và phản ứng ester hóa.',
    uses: 'Cần thiết cho mọi sinh vật sống và công nghiệp hóa chất.',
    atoms: [
      makeAtom('O', 0, 0.25, 0),
      makeAtom('H', -0.95, -0.5, 0),
      makeAtom('H', 0.95, -0.5, 0)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 }
    ]
  },
  {
    id: 'ester',
    name: 'Ethyl acetate (Etyl axetat)',
    formula: 'CH₃COOC₂H₅',
    structural: 'CH₃–C(=O)–O–CH₂–CH₃',
    category: 'organic',
    mass: 88,
    bp: 77.1,
    state: 'Lỏng (đktc)',
    geometry: 'Chứa nhóm ester –COO–',
    description: 'Sản phẩm của phản ứng ester hóa giữa acetic acid và ethanol (xúc tác H₂SO₄ đặc, đun nóng).',
    physical: 'Chất lỏng không màu, mùi thơm dễ chịu (giống mùi trái cây chín), rất ít tan trong nước, nổi trên mặt nước.',
    chemical: 'Phản ứng thủy phân ngược lại trong môi trường acid hoặc kiềm.',
    uses: 'Hương liệu thực phẩm, dung môi pha sơn, keo dán.',
    atoms: [
      makeAtom('C', -2.1, -0.1, 0),
      makeAtom('C', -0.75, 0.2, 0),
      makeAtom('O', -0.35, 1.38, 0),
      makeAtom('O', 0.1, -0.82, 0),
      makeAtom('C', 1.45, -0.55, 0),
      makeAtom('C', 2.25, 0.6, 0),
      makeAtom('H', -2.6, 0.72, 0),
      makeAtom('H', -2.4, -0.65, 0.75),
      makeAtom('H', -2.4, -0.65, -0.75),
      makeAtom('H', 1.75, -1.25, 0.7),
      makeAtom('H', 1.75, -1.25, -0.7),
      makeAtom('H', 3.25, 0.4, 0),
      makeAtom('H', 2.1, 1.25, 0.72),
      makeAtom('H', 2.1, 1.25, -0.72)
    ],
    bonds: [
      { from: 0, to: 1, order: 1 }, { from: 1, to: 2, order: 2 },
      { from: 1, to: 3, order: 1 }, { from: 3, to: 4, order: 1 }, { from: 4, to: 5, order: 1 },
      { from: 0, to: 6, order: 1 }, { from: 0, to: 7, order: 1 }, { from: 0, to: 8, order: 1 },
      { from: 4, to: 9, order: 1 }, { from: 4, to: 10, order: 1 },
      { from: 5, to: 11, order: 1 }, { from: 5, to: 12, order: 1 }, { from: 5, to: 13, order: 1 }
    ]
  }
];

ScienceLab.data.REACTIONS = [
  {
    id: 'ch4_burn',
    title: 'Đốt cháy Methane',
    category: 'Alkane',
    reactants: 'CH₄ + O₂',
    condition: 'Khơi mào nhiệt độ cao (t°)',
    equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
    type: 'Phản ứng cháy (Oxi hóa hoàn toàn)',
    visual: 'flame_blue',
    phenomenon: 'Khí methane cháy với ngọn lửa màu xanh, tỏa nhiều nhiệt. Trên thành ống nghiệm úp ngược xuất hiện hơi nước; dẫn khí sản phẩm vào nước vôi trong làm vẩn đục (tạo CaCO₃).',
    mechanism: 'Các liên kết C–H và O=O bị phá vỡ ở nhiệt độ cao, tạo thành liên kết bền vững hơn trong CO₂ (C=O) và H₂O (O–H), giải phóng năng lượng dưới dạng nhiệt và ánh sáng.',
    atomBalance: { C: '1 = 1', H: '4 = 4', O: '4 = 4' },
    beforeMols: [{ label: 'CH₄', count: 1, color: '#38bdf8' }, { label: 'O₂', count: 2, color: '#ef4444' }],
    afterMols: [{ label: 'CO₂', count: 1, color: '#94a3b8' }, { label: 'H₂O', count: 2, color: '#60a5fa' }],
    deltaNote: 'Phản ứng tỏa nhiệt mạnh (≈ 890 kJ/mol CH₄).'
  },
  {
    id: 'c2h4_br2',
    title: 'Ethylene làm mất màu dung dịch Bromine',
    category: 'Alkene',
    reactants: 'C₂H₄ + Br₂ (dd)',
    condition: 'Điều kiện thường',
    equation: 'CH₂=CH₂ + Br₂ → CH₂Br–CH₂Br',
    type: 'Phản ứng cộng (Đặc trưng của Alkene)',
    visual: 'decolorize',
    phenomenon: 'Dung dịch bromine từ màu nâu đỏ (hoặc da cam nhạt) nhạt dần rồi mất màu hoàn toàn tạo chất lỏng không màu 1,2-dibromoethane.',
    mechanism: 'Trong liên kết đôi C=C có 1 liên kết kém bền dễ đứt ra, hai nguyên tử Br cộng vào hai nguyên tử C để tạo liên kết đơn bền vững hơn. Đây là phản ứng dùng để nhận biết alkene so với alkane!',
    atomBalance: { C: '2 = 2', H: '4 = 4', Br: '2 = 2' },
    beforeMols: [{ label: 'C₂H₄', count: 1, color: '#34d399' }, { label: 'Br₂', count: 1, color: '#d97706' }],
    afterMols: [{ label: 'C₂H₄Br₂', count: 1, color: '#cbd5e1' }],
    deltaNote: 'Không cần đun nóng hay xúc tác ánh sáng.'
  },
  {
    id: 'c2h4_burn',
    title: 'Đốt cháy Ethylene',
    category: 'Alkene',
    reactants: 'C₂H₄ + O₂',
    condition: 't° (Khơi mào lửa)',
    equation: 'C₂H₄ + 3O₂ → 2CO₂ + 2H₂O',
    type: 'Phản ứng cháy',
    visual: 'flame_yellow',
    phenomenon: 'Ethylene cháy tạo ngọn lửa sáng vàng (do hàm lượng carbon cao hơn methane), tỏa nhiệt, sinh ra CO₂ và H₂O.',
    mechanism: 'Tỉ lệ mol n(CO₂) : n(H₂O) = 1 : 1 là dấu hiệu đặc trưng khi đốt cháy hoàn toàn mọi alkene (CₙH₂ₙ).',
    atomBalance: { C: '2 = 2', H: '4 = 4', O: '6 = 6' },
    beforeMols: [{ label: 'C₂H₄', count: 1, color: '#34d399' }, { label: 'O₂', count: 3, color: '#ef4444' }],
    afterMols: [{ label: 'CO₂', count: 2, color: '#94a3b8' }, { label: 'H₂O', count: 2, color: '#60a5fa' }],
    deltaNote: 'So sánh với alkane: khi cháy alkane luôn có n(H₂O) > n(CO₂).'
  },
  {
    id: 'ethanol_na',
    title: 'Ethanol tác dụng với Natri (Na)',
    category: 'Ethanol',
    reactants: 'C₂H₅OH + Na',
    condition: 'Điều kiện thường',
    equation: '2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑',
    type: 'Phản ứng thế nguyên tử H của nhóm –OH',
    visual: 'bubbles',
    phenomenon: 'Mẩu natri tan dần (chậm hơn khi thả vào nước), sủi bọt khí không màu (H₂) bay lên. Khí H₂ cháy với ngọn lửa xanh mờ khi đưa que diêm lại gần.',
    mechanism: 'Chỉ có nguyên tử H linh động trong nhóm hydroxyl (–OH) bị nguyên tử Na thay thế, tạo muối sodium ethoxide (C₂H₅ONa) và giải phóng khí hydrogen.',
    atomBalance: { C: '4 = 4', H: '12 = 12', O: '2 = 2', Na: '2 = 2' },
    beforeMols: [{ label: 'C₂H₅OH', count: 2, color: '#34d399' }, { label: 'Na', count: 2, color: '#818cf8' }],
    afterMols: [{ label: 'C₂H₅ONa', count: 2, color: '#a78bfa' }, { label: 'H₂↑', count: 1, color: '#f8fafc' }],
    deltaNote: 'Chứng minh cấu tạo phân tử ethanol có nhóm –OH.'
  },
  {
    id: 'acid_caco3',
    title: 'Acetic acid tác dụng với đá vôi (CaCO₃)',
    category: 'Acetic acid',
    reactants: 'CH₃COOH + CaCO₃',
    condition: 'Điều kiện thường',
    equation: '2CH₃COOH + CaCO₃ → (CH₃COO)₂Ca + H₂O + CO₂↑',
    type: 'Phản ứng acid – muối carbonate',
    visual: 'bubbles_strong',
    phenomenon: 'Đá vôi tan dần, sủi nhiều bọt khí CO₂ không màu làm đục nước vôi trong.',
    mechanism: 'Nhóm carboxyl (–COOH) trong acetic acid phân li tạo ion H⁺ yếu, phản ứng với CO₃²⁻ tạo H₂CO₃ không bền phân hủy thành H₂O + CO₂↑.',
    atomBalance: { C: '5 = 5', H: '8 = 8', O: '7 = 7', Ca: '1 = 1' },
    beforeMols: [{ label: 'CH₃COOH', count: 2, color: '#fb7185' }, { label: 'CaCO₃', count: 1, color: '#cbd5e1' }],
    afterMols: [{ label: '(CH₃COO)₂Ca', count: 1, color: '#94a3b8' }, { label: 'H₂O', count: 1, color: '#60a5fa' }, { label: 'CO₂↑', count: 1, color: '#e2e8f0' }],
    deltaNote: 'Giải thích vì sao giấm ăn dùng để tẩy cặn canxi trong ấm đun nước.'
  },
  {
    id: 'esterification',
    title: 'Phản ứng Ester hóa',
    category: 'Ester',
    reactants: 'CH₃COOH + C₂H₅OH',
    condition: 'H₂SO₄ đặc, đun nóng (t°)',
    equation: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O',
    type: 'Phản ứng thuận nghịch (Ester hóa)',
    visual: 'ester_layer',
    phenomenon: 'Sau khi đun cách thủy và đổ vào nước lạnh, xuất hiện lớp chất lỏng không màu nổi lên trên mặt nước có mùi thơm dễ chịu đặc trưng của ethyl acetate.',
    mechanism: 'H₂SO₄ đặc đóng vai trò vừa là chất xúc tác tăng tốc độ phản ứng, vừa hút nước giúp chuyển dịch cân bằng về phía tạo nhiều ester hơn.',
    atomBalance: { C: '4 = 4', H: '10 = 10', O: '3 = 3' },
    beforeMols: [{ label: 'CH₃COOH', count: 1, color: '#fb7185' }, { label: 'C₂H₅OH', count: 1, color: '#34d399' }],
    afterMols: [{ label: 'CH₃COOC₂H₅', count: 1, color: '#fbbf24' }, { label: 'H₂O', count: 1, color: '#60a5fa' }],
    deltaNote: 'Đây là phản ứng thuận nghịch (dấu ⇌), hiệu suất thực tế luôn < 100%.'
  }
];
