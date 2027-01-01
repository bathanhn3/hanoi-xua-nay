
/* ===== Địa điểm theo thời ===== b: năm xuất hiện, e: năm mất */
const PL = [
  { n: 'Phố phường Kẻ Chợ', b: 0, e: 1888, s: [421, 291], y: 12, d: 190, az: .75, p: 1.05, pr: 1, c: 1, t: 'Khu buôn bán kẹp giữa hoàng thành và sông. Dampier ước chừng 20.000 nóc nhà, phần lớn thấp, vách đất, lợp tranh. Mỗi mặt hàng thường bán ở một phố riêng.', f: 'William Dampier (1688), Samuel Baron (khoảng 1685)' },
  { n: 'Phố cổ', b: 1888, e: 9999, s: [421, 291], y: 20, d: 200, az: .75, p: 1.02, pr: 1, c: 1, t: 'Mạng phố cũ gần như giữ nguyên, nhưng nhà thì thay mấy lượt: nhà tranh, nhà ngói một tầng, nhà hai tầng thời Pháp, rồi nhà ống nhiều tầng từ những năm 1990.', f: 'Các bài về hình thái phố cổ; năm của từng nhà là phỏng đoán' },
  { n: 'Bến sông Nhị', b: 0, e: 1900, s: [466, 300], y: 9, d: 210, az: 1.9, p: 1.2, pr: 2, c: 1, t: 'Sông Hồng hồi đó gọi là sông Nhị, chảy sát đê. Thuyền mành, thuyền mui đậu dọc bến, chở hàng lên phố.', f: 'Dampier; tranh khắc của Baron' },
  { n: 'Cửa Tô Lịch, đền Bạch Mã', b: 0, e: 1889, s: [438, 279], y: 11, d: 130, az: .5, p: 1.08, pr: 3, c: 1, t: 'Sông Tô Lịch đổ ra sông Nhị ở đây. Chợ họp cạnh đền Bạch Mã, thuyền hàng vào bốc dỡ tận nơi.', f: 'Nghiên cứu về mạng lưới chợ Thăng Long' },
  { n: 'Điện Kính Thiên', b: 0, e: 1804, s: [343, 284], y: 26, d: 260, az: .35, p: 1, pr: 1, c: 1, t: 'Nơi vua Lê thiết triều. Vua ở đây nhưng quyền hành nằm bên phủ chúa. Nền điện và thềm rồng đá vẫn còn đến nay.', f: 'Các bản đồ thuộc nhóm bản đồ Hồng Đức' },
  { n: 'Cửa Đại Hưng', b: 0, e: 1804, s: [366, 327], y: 22, d: 150, az: -.25, p: 1.18, pr: 3, c: 1, t: 'Cửa nam của hoàng thành, gần Cửa Nam bây giờ. Người ngoại quốc không được tự do qua lại.', f: 'Dampier (1688)' },
  { n: 'Giảng Võ', b: 0, e: 1789, s: [178, 276], y: 12, d: 330, az: .5, p: .98, pr: 2, c: 1, t: 'Nửa phía tây hoàng thành là khu võ bị, với bãi tập và trại lính. Số trại và chỗ nhốt voi là phỏng đoán.', f: 'Bản đồ kinh thành Thăng Long thời Lê' },
  { n: 'Phủ chúa Trịnh', b: 0, e: 1788, s: [413, 388], y: 24, d: 270, az: .3, p: .98, pr: 1, c: 1, t: 'Trung tâm quyền lực thật sự. Sử sách kể phủ có tới 52 cung điện, phần lớn bằng gỗ. Mô hình chỉ dựng một phần.', f: 'Tài liệu về Thăng Long thời Lê – Trịnh' },
  { n: 'Hồ Gươm', b: 0, e: 9999, s: [434, 335], y: 13, d: 210, az: .7, p: 1, pr: 1, c: 1, t: 'Thời Lê, trên gò có đình Tả Vọng, phía nam còn một hồ nữa là Hữu Vọng. Tháp Rùa xây cuối thế kỷ XIX. Hồ nay hẹp hơn vì đã bị lấp bớt để làm phố.', f: 'Tài liệu giáo dục địa phương Hà Nội' },
  { n: 'Chùa và nền tháp Báo Thiên', b: 0, e: 1883, s: [403, 336], y: 12, d: 130, az: .2, p: 1, pr: 4, c: 0, t: 'Tháp Báo Thiên thời Lý từng rất cao. Các nguồn kể khác nhau về năm tháp đổ, nên mô hình chỉ dựng phần nền. Sau này nơi đây thành Nhà thờ Lớn.', f: 'Các bài khảo cứu về tháp Báo Thiên' },
  { n: 'Thương điếm Anh, Hà Lan', b: 0, e: 1700, s: [411, 205], y: 17, d: 130, az: 1.5, p: 1.1, pr: 2, c: 0, t: 'Vài ngôi nhà gạch hiếm hoi của Kẻ Chợ. Người Hà Lan đến buôn bán từ năm 1637 và rời đi năm 1700.', f: 'Dampier (1688), Baron' },
  { n: 'Kho vũ khí và bãi cát mới', b: 0, e: 1788, s: [470, 347], y: 10, d: 190, az: 1.5, p: 1.08, pr: 4, c: 0, t: 'Baron kể kho vũ khí của triều đình nằm trên bờ sông, gần một bãi cát mới bồi.', f: 'Baron (khoảng 1685)' },
  { n: 'Chùa Trấn Quốc', b: 0, e: 9999, s: [313, 174], y: 12, d: 190, az: .9, p: 1.08, pr: 3, c: 1, t: 'Năm 1615 bờ sông lở, dân dời chùa vào đảo trong Hồ Tây. Ngọn bảo tháp đỏ là công trình mới, cuối thế kỷ XX.', f: 'Sử liệu về chùa Trấn Quốc' },
  { n: 'Văn Miếu', b: 0, e: 9999, s: [318, 352], y: 13, d: 150, az: .4, p: 1, pr: 3, c: 1, t: 'Trường học và nơi thờ Khổng Tử từ thời Lý. Khuê Văn Các dựng thêm đầu thế kỷ XIX.', f: 'Lịch sử Văn Miếu – Quốc Tử Giám' },
  { n: 'Thành Hà Nội kiểu Vauban', b: 1806, e: 1894, s: [350, 290], y: 16, d: 420, az: .3, p: .85, pr: 1, c: 1, t: 'Thành vuông có hào nước và các góc nhô ra, nhỏ hơn hoàng thành thời Lê nhiều. Năm 1835 vua Minh Mạng còn cho hạ bớt chiều cao tường.', f: 'Wikipedia: Thăng Long; VUSTA' },
  { n: 'Cột Cờ', b: 1812, e: 9999, s: [343, 322.6], y: 38, d: 170, az: .4, p: 1.12, pr: 2, c: 1, t: 'Dựng năm 1812 ở phía nam thành. Khi thành bị phá, Cột Cờ được giữ lại và còn đến nay.', f: 'VUSTA; TTXVN' },
  { n: 'Cửa Bắc', b: 1895, e: 9999, s: [350, 248], y: 16, d: 130, az: .2, p: 1.1, pr: 4, c: 1, t: 'Cổng duy nhất của thành Vauban còn lại. Trước mặt nó từng là sông Tô Lịch, nay là phố Phan Đình Phùng.', f: 'VnExpress' },
  { n: 'Chùa Báo Ân', b: 1842, e: 1888, s: [456, 338], y: 17, d: 140, az: .9, p: 1.05, pr: 2, c: 1, t: 'Ngôi chùa lớn bên bờ đông Hồ Gươm, dựng khoảng năm 1842. Người Pháp phá khoảng năm 1888 để xây bưu điện, chỉ còn tháp Hòa Phong.', f: 'VnExpress, baoquocte.vn' },
  { n: 'Khu nhượng địa Đồn Thủy', b: 1876, e: 1945, s: [483, 396], y: 15, d: 190, az: 1.4, p: 1.05, pr: 3, c: 1, t: 'Khu đất triều Nguyễn cắt cho Pháp theo hiệp ước năm 1874. Khu phố Pháp bắt đầu từ đây.', f: 'Ashui; Wikipedia' },
  { n: 'Nhà thờ Lớn', b: 1886, e: 9999, s: [400, 340], y: 32, d: 150, az: 1.3, p: 1.1, pr: 3, c: 1, t: 'Xây xong khoảng 1886–1887 trên đất chùa Báo Thiên cũ.', f: 'Ashui; Biên niên sử Hà Nội' },
  { n: 'Chợ Đồng Xuân', b: 1890, e: 9999, s: [405, 262], y: 16, d: 150, az: .2, p: 1.05, pr: 4, c: 1, t: 'Xây trên đoạn sông Tô Lịch vừa bị lấp năm 1889. Năm vòm mái là nét quen của chợ thời Pháp.', f: 'Báo Pháp luật Việt Nam' },
  { n: 'Cầu Long Biên', b: 1902, e: 9999, s: [480, 213], y: 24, d: 330, az: .9, p: 1.15, pr: 1, c: 1, t: 'Khởi công năm 1898, xong năm 1902. Lúc mới xây tên là cầu Doumer. Khi đó dưới cầu phía Hà Nội vẫn còn nhiều nước, nay phần lớn là bãi.', f: 'Hà Nội Mới, VnExpress' },
  { n: 'Ga Hà Nội', b: 1903, e: 9999, s: [357, 368], y: 17, d: 170, az: 1.2, p: 1.05, pr: 4, c: 1, t: 'Ga bắt đầu hoạt động khoảng năm 1902–1903, gọi là ga Hàng Cỏ.', f: 'Biên niên sử Hà Nội' },
  { n: 'Phủ Toàn quyền, nay là Phủ Chủ tịch', b: 1906, e: 9999, s: [306, 262], y: 22, d: 180, az: 1.2, p: 1.05, pr: 4, c: 1, t: 'Xây từ khoảng 1901 đến 1906, trong khu đất phía tây thành cũ.', f: '36pho.com; Nhân Dân' },
  { n: 'Nhà hát Lớn', b: 1911, e: 9999, s: [469, 366], y: 28, d: 170, az: -1.3, p: 1.08, pr: 2, c: 1, t: 'Xây từ 1901 đến 1911 ở đầu phố Tràng Tiền, theo mẫu nhà hát Opéra Paris.', f: 'Wikipedia; 36pho.com' },
  { n: 'Bãi giữa sông Hồng', b: 1905, e: 9999, s: [512, 262], y: 8, d: 420, az: 1.2, p: .9, pr: 2, c: 1, t: 'Bãi nổi giữa dòng, trước thuộc đất làng Cơ Xá. Đầu thế kỷ XX bắt đầu có người ra ở, rồi thành nơi trồng ngô, khoai, dâu.', f: 'Tạp chí Kiến Trúc; Hà Nội Mới' },
  { n: 'Phúc Tân, Bạch Đằng', b: 1975, e: 9999, s: [484, 318], y: 22, d: 260, az: 1.6, p: 1.02, pr: 1, c: 1, t: 'Nơi này năm 1685 là lòng sông. Cát bồi dần từ cuối thế kỷ XIX, rồi dân ra dựng nhà ngoài đê. Bật "Bờ sông năm 1685" để thấy nước từng vào tới đâu.', f: 'Hà Nội Mới; năm dân ra ở là ước chừng' },
  { n: 'Lăng Bác', b: 1975, e: 9999, s: [302, 286], y: 26, d: 180, az: 1.4, p: 1.05, pr: 2, c: 1, t: 'Khánh thành năm 1975 bên quảng trường Ba Đình.', f: 'Sử liệu phổ thông' },
  { n: 'Khu tập thể Kim Liên', b: 1962, e: 9999, s: [310, 502], y: 24, d: 240, az: .4, p: 1, pr: 3, c: 1, t: 'Khởi công năm 1960 trên cánh đồng làng Kim Liên. Thiết kế đầu gồm 22 nhà bốn tầng.', f: 'Tạp chí Dân tộc học' },
  { n: 'Cầu Chương Dương', b: 1985, e: 9999, s: [508, 277], y: 24, d: 300, az: .9, p: 1.12, pr: 3, c: 1, t: 'Cầu thứ hai nối phố cổ với Gia Lâm, khánh thành năm 1985.', f: 'Báo chí về các cầu sông Hồng' },
  { n: 'Cầu Vĩnh Tuy', b: 2010, e: 9999, s: [655, 530], y: 22, d: 380, az: .5, p: 1.05, pr: 4, c: 1, t: 'Thông xe khoảng 2009–2010, nối Hai Bà Trưng với Long Biên.', f: 'VietNamNet' },
  { n: 'Cầu Nhật Tân', b: 2015, e: 9999, s: [176, -92], y: 58, d: 520, az: .4, p: 1.15, pr: 3, c: 1, t: 'Cầu dây văng năm trụ, khánh thành ngày 4/1/2015.', f: 'VietNamNet' },
  { n: 'Keangnam', b: 2011, e: 9999, s: [-29, 417], y: 214, d: 620, az: .8, p: 1.12, pr: 2, c: 1, t: 'Xong năm 2011, tòa nhà cao nhất Hà Nội. Trong mô hình, cao ốc thấp hơn thật khoảng 40% để không lấn át cả thành phố.', f: 'Báo Đầu tư; Skyscraper Center' },
  { n: 'Lotte', b: 2014, e: 9999, s: [160, 308], y: 170, d: 460, az: .6, p: 1.12, pr: 3, c: 1, t: 'Hoàn thành năm 2014, 65 tầng.', f: 'Báo Đầu tư' },
  { n: 'Tàu Cát Linh – Hà Đông', b: 2021.8, e: 9999, s: [240, 398], y: 22, d: 300, az: .5, p: 1.05, pr: 3, c: 1, t: 'Tuyến metro đầu tiên của Hà Nội, chạy từ ngày 6/11/2021. Tuyến Nhổn – Cầu Giấy chạy từ 8/8/2024.', f: 'SGGP, VietnamPlus' },
  { n: 'Phố Kim Ngưu sau này', b: 0, e: 1961, s: [493, 511], y: 14, d: 230, az: .15, p: 1.02, pr: 1, c: 1, hot: 1, t: 'Vùng ngoại thành, ngoài luỹ đất và sông Kim Ngưu cổ. Quanh đây là các làng như Thanh Nhàn, Lạc Trung với đầm ao, rau muống, tre và cau.', f: 'Báo Người Hà Nội, Hà Nội Mới' },
  { n: 'Phố Kim Ngưu', b: 1961, e: 9999, s: [493, 513], y: 22, d: 240, az: .15, p: 1, pr: 1, c: 1, hot: 1, t: 'Khoảng 1961–1962, con ngòi nhỏ thả rau muống được đào thẳng thành sông. Nhà cửa kín dần hai bờ, đường bờ đông được đặt tên phố Kim Ngưu năm 2002.', f: 'Báo Người Hà Nội; năm của từng nhà là phỏng đoán' }
];
/* ===== Dòng sự kiện ===== */
const EV = [
  { y: 1685, n: 'Kinh thành Kẻ Chợ', t: 'Hà Nội lúc này là Thăng Long, dân gọi là Kẻ Chợ. Sông Nhị chảy sát chân đê, nhà phần lớn vách đất lợp tranh.', c: [425, 302, 820, .95, 1.08] },
  { y: 1787, n: 'Phủ chúa Trịnh bị đốt', t: 'Vua Lê Chiêu Thống sai đốt phủ chúa. Lửa cháy chừng mười ngày, khu cung điện phía nam Hồ Gươm thành bãi đất trống.', c: [418, 380, 430, .5, 1.02] },
  { y: 1805, n: 'Thành mới kiểu Vauban', t: 'Nhà Nguyễn phá hoàng thành cũ, xây một thành vuông nhỏ hơn, có hào nước. Cột Cờ dựng năm 1812 vẫn còn đến nay.', c: [345, 292, 520, .3, .88] },
  { y: 1836, n: 'Cát bồi mạn bắc', t: 'Đầu thế kỷ XIX thuyền đá còn vào sát lò vôi gần đường Thanh Niên. Đến giữa thế kỷ, bãi cát lan ra giữa sông, không ai nhắc tới lò vôi nữa.', c: [425, 165, 620, 1.1, .95] },
  { y: 1842, n: 'Chùa Báo Ân bên Hồ Gươm', t: 'Một ngôi chùa lớn mọc lên ở bờ đông hồ. Gần nửa thế kỷ sau nó bị phá để xây bưu điện.', c: [447, 334, 230, .9, 1.02] },
  { y: 1875, n: 'Nhượng địa Đồn Thủy', t: 'Theo hiệp ước năm 1874, triều đình cắt khu Đồn Thủy bên sông cho Pháp. Khu phố Pháp bắt đầu từ đây.', c: [476, 388, 330, 1.4, 1.02] },
  { y: 1886, n: 'Nhà thờ Lớn, Tháp Rùa, phố Tràng Tiền', t: 'Nhà thờ Lớn xây trên đất chùa Báo Thiên vừa bị phá. Phố kiểu Pháp đầu tiên mở ở phía nam hồ.', c: [425, 342, 330, .5, 1] },
  { y: 1890, n: 'Lấp sông Tô Lịch', t: 'Từ năm 1889, đoạn sông từ cửa Chợ Gạo qua Hàng Lược tới Thụy Khuê bị lấp để mở phố và xây chợ Đồng Xuân.', c: [405, 255, 380, .5, .9] },
  { y: 1895, n: 'Phá thành Hà Nội', t: 'Từ 1894 đến 1897 tường thành bị san phẳng, hào bị lấp, lấy đất làm trại lính, công sở, đường phố.', c: [348, 292, 520, .2, .88] },
  { y: 1902, n: 'Cầu Long Biên và đường tàu', t: 'Cầu xong năm 1902, tàu hỏa chạy vào giữa phố. Tàu điện đã chạy từ năm 1901. Bãi giữa sông lớn dần.', c: [470, 225, 480, .95, 1.1] },
  { y: 1911, n: 'Thành phố kiểu Pháp', t: 'Nhà hát Lớn khánh thành. Phía nam Hồ Gươm giờ là phố ô bàn cờ với biệt thự tường vàng.', c: [440, 380, 480, .4, 1] },
  { y: 1927, n: 'Sông bỏ bờ Hà Nội', t: 'Nhánh sông sát phố bị cát lấp, dòng chính dạt sang Gia Lâm, bến tàu phải dời xuống Bình Lao. Kè đá đắp sau lũ 1913 và 1915 góp phần làm phía Hà Nội bồi thêm.', c: [482, 290, 640, 1.15, .9] },
  { y: 1954, n: 'Hà Nội sau ngày 10/10/1954', t: 'Thành phố vẫn gọn trong vòng La Thành. Bên ngoài còn là làng và ruộng.', c: [400, 360, 1250, .3, .88] },
  { y: 1962, n: 'Khu tập thể và sông Kim Ngưu mới', t: 'Kim Liên khởi công năm 1960. Khoảng 1961–1962, đoạn sông thẳng giữa phố Kim Ngưu được đào từ một con ngòi nhỏ.', c: [478, 510, 400, .2, .95] },
  { y: 1975, n: 'Lăng Bác, nhà lắp ghép', t: 'Lăng khánh thành năm 1975. Các khu Trung Tự, Thành Công, Giảng Võ mọc lên trên ruộng cũ.', c: [290, 320, 720, .7, .95] },
  { y: 1985, n: 'Cầu Chương Dương', t: 'Cầu thứ hai sang Gia Lâm, sau hơn 80 năm chỉ có cầu Long Biên.', c: [495, 275, 480, 1, 1.08] },
  { y: 1997, n: 'Nhà ống phủ kín', t: 'Sau Đổi mới, dân tự xây nhà ống nhiều tầng khắp nơi. Ngoài đê, chỗ từng là lòng sông, thành khu dân cư Phúc Tân, Chương Dương, Bạch Đằng.', c: [478, 325, 430, 1.35, 1] },
  { y: 2012, n: 'Cao ốc phía tây', t: 'Keangnam xong năm 2011, Lotte năm 2014. Ruộng phía tây thành khu đô thị.', c: [130, 360, 1250, -.9, 1.12] },
  { y: 2016, n: 'Cầu Nhật Tân', t: 'Cầu dây văng năm trụ, thông xe ngày 4/1/2015.', c: [215, -40, 760, .6, 1.1] },
  { y: 2022, n: 'Tàu điện trên cao', t: 'Cát Linh – Hà Đông chạy từ tháng 11/2021, Nhổn – Cầu Giấy từ tháng 8/2024.', c: [225, 400, 480, .5, 1.02] },
  { y: 2026, n: 'Hà Nội hôm nay', t: 'Vạch vàng là bờ sông năm 1685: cả dải nhà ngoài đê từng là nước. Cầu Tứ Liên và cầu Trần Hưng Đạo đang xây.', c: [470, 320, 900, 1.05, .95], bank: 1 }
];
const ANCH = [[1685, 0], [1782, .075], [1792, .125], [1802, .15], [1816, .2], [1832, .235], [1846, .285], [1872, .33], [1884, .385], [1898, .5], [1904, .55], [1914, .595], [1930, .66], [1952, .695], [1966, .755], [1978, .795], [1988, .835], [2000, .885], [2014, .94], [2026.9, 1]];
const p2y = p => { for (let i = 1; i < ANCH.length; i++) if (p <= ANCH[i][1]) return lerp(ANCH[i - 1][0], ANCH[i][0], (p - ANCH[i - 1][1]) / (ANCH[i][1] - ANCH[i - 1][1])); return 2026.9; };
const y2p = y => { for (let i = 1; i < ANCH.length; i++) if (y <= ANCH[i][0]) return lerp(ANCH[i - 1][1], ANCH[i][1], (y - ANCH[i - 1][0]) / (ANCH[i][0] - ANCH[i - 1][0])); return 1; };
const ERA = y => y < 1788 ? 'Kẻ Chợ, thời Lê – Trịnh' : y < 1802 ? 'Thăng Long, thời Tây Sơn' : y < 1831 ? 'Thăng Long, đầu thời Nguyễn' : y < 1888 ? 'Hà Nội, tỉnh thành nhà Nguyễn' : y < 1945 ? 'Hà Nội, thời Pháp' : y < 1954 ? 'Hà Nội, 1945–1954' : y < 1986 ? 'Hà Nội, sau 1954' : y < 2010 ? 'Hà Nội, thời Đổi mới' : 'Hà Nội ngày nay';

const layer = $('#labels'), mkTag = (p, now) => { const e = document.createElement(now ? 'span' : 'button'); e.className = 'tag' + (now ? ' now' : '') + (p.hot ? ' hot' : ''); e.textContent = p.n; if (!now) { e.type = 'button'; e.tabIndex = -1; e.onclick = () => openPlace(p); } layer.append(e); p.el = e; p.v = new THREE.Vector3(wx(p.s[0]), .5 + p.y, wz(p.s[1])); p.w = e.offsetWidth; };
const BANKT = { n: 'Bờ sông năm 1685', s: ROFF(330, 42), y: 12 }; PL.forEach(p => mkTag(p)); mkTag(BANKT, 1); document.fonts && document.fonts.ready.then(() => [...PL, BANKT].forEach(p => p.w = p.el.offsetWidth));
const list = $('#placeList'); PL.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.n; if (p.hot) b.className = 'hot'; b.onclick = () => { openPlace(p); togglePlaces(false); }; list.append(b); p.btn = b; });
const isOn = p => YEAR >= p.b && YEAR < p.e; let cur = null, bankOn = false; const card = $('#card'), evBox = $('#event');
function togglePlaces(v) { const o = v ?? list.hidden; list.hidden = !o; $('#places').setAttribute('aria-expanded', o); if (o) PL.forEach(p => p.btn.hidden = !isOn(p)); }
$('#places').onclick = () => togglePlaces();
function openPlace(p) { if (playing) setPlay(false); if (walk) exitWalk(true); cur = p; card.hidden = false; $('#cTitle').textContent = p.n; $('#cText').textContent = p.t; $('#cSrc').textContent = p.f; $('#cSure').textContent = p.c ? 'Vị trí dựa theo tư liệu' : 'Vị trí ước đoán'; $('#cSure').className = p.c ? '' : 'guess'; document.body.classList.add('carded'); fly(wx(p.s[0]), wz(p.s[1]), p.d, p.az, p.p); }
function closeCard() { card.hidden = true; cur = null; document.body.classList.remove('carded'); }
$('#cClose').onclick = closeCard; $('#cWalk').onclick = () => enterWalk(cur ? cur.s : null);

const V = new THREE.Vector3();
function labels() {
  const W = innerWidth, Hh = innerHeight - dockH, used = [], rs = [card, evBox, list, $('#zoom')].filter(e => !e.hidden && e.offsetWidth).map(e => e.getBoundingClientRect()), all = [...(bankOn ? [BANKT] : []), ...PL.filter(isOn).sort((a, b) => (b === cur) - (a === cur) || (b.hot || 0) - (a.hot || 0) || a.pr - b.pr)]; const shown = new Set();
  for (const p of all) { V.copy(p.v).project(cam); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * Hh, dist = p.v.distanceTo(cam.position), w = p.w / 2 + 5; let on = V.z < 1 && x > w && x < W - w && y > 38 && y < Hh - 20 && (walk ? dist > 25 && dist < 420 : dist < (p.pr > 2 ? 1000 : p.pr > 1 ? 1900 : 4200)); const r = [x - w, y - 34, x + w, y]; if (on) for (const c of rs) if (r[2] > c.left - 4 && r[0] < c.right + 4 && r[3] > c.top - 4 && r[1] < c.bottom + 4) { on = false; break; } if (on) for (const u of used) if (r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]) { on = false; break; } if (on) { used.push(r); shown.add(p); p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }
  for (const p of [...PL, BANKT]) { const on = shown.has(p); if (p.on !== on) { p.on = on; p.el.style.visibility = on ? 'visible' : 'hidden'; } }
}

/* ===== Thời gian ===== */
const tl = $('#time'), ticks = $('#ticks'); let pos = 0, playing = false, follow = true, speed = 1, evCur = null, lastRef = -99, yearV = 1685;
EV.forEach(e => { const i = document.createElement('button'); i.type = 'button'; i.style.left = y2p(e.y) * 100 + '%'; i.title = `${e.y}: ${e.n}`; i.setAttribute('aria-label', `Tới năm ${e.y}: ${e.n}`); i.onclick = () => { setPlay(false); goYear(Math.min(2026.9, e.y + (e.y === 1685 ? 0 : e.y === 1787 ? .2 : 2)), true); showEvent(e, true); }; ticks.append(i); e.el = i; });
[1685, 1805, 1889, 1902, 1954, 2000, 2026].forEach(y => { const s = document.createElement('span'); s.textContent = y; s.style.left = y2p(y) * 100 + '%'; $('#marks').append(s); });
function setYear(y, force) { yearV = y; applyYear(y); if (force || Math.abs(y - lastRef) > .55) { refreshAll(); lastRef = y; shadowDirty = true; if (!list.hidden) PL.forEach(p => p.btn.hidden = !isOn(p)); } else if (playing) shadowDirty = true; const Y = Math.min(2026, Math.floor(y)); $('#year').textContent = Y; $('#era').textContent = ERA(Y); tl.value = pos; $('#rail').style.setProperty('--p', pos * 100 + '%'); tl.setAttribute('aria-valuetext', `năm ${Y}, ${ERA(Y)}`); robes(y); setMarket(market); $('#market').hidden = y > 1949; const fa = sstep(1786.3, 1787, y) * (1 - sstep(1788.3, 1789.5, y)); fire.p.visible = fa > 0; fire.m.uniforms.a.value = fa; if (cur && !isOn(cur)) closeCard(); if (walk && Math.abs(y - colY) > .7) rebuildCol(); }
function goYear(y) { pos = y2p(y); setYear(y, true); }
function showEvent(e, cam_) { evCur = e; evBox.hidden = false; $('#eYear').textContent = e.y; $('#eTitle').textContent = e.n; $('#eText').textContent = e.t; EV.forEach(q => q.el.classList.toggle('on', q === e)); if (cam_ && !walk) { closeCard(); fly(wx(e.c[0]), wz(e.c[1]), e.c[2], e.c[3], e.c[4], playing ? .75 : 1.3); } if (e.bank && !bankOn) setBank(true); }
function setPlay(v) { playing = v; $('#play').setAttribute('aria-pressed', v); $('#play').setAttribute('aria-label', v ? 'Dừng lại' : 'Cho lịch sử trôi'); document.body.classList.toggle('playing', v); if (v) { closeCard(); togglePlaces(false); if (pos > .995) { setBank(false); goYear(1685); } evCur = null; } }
$('#play').onclick = () => setPlay(!playing);
tl.oninput = () => { setPlay(false); pos = +tl.value; const y = p2y(pos); setYear(y); const e = EV.filter(q => q.y <= y + .5).pop(); if (e && e !== evCur) showEvent(e, false); }; tl.onchange = () => setYear(p2y(pos), true);
function tickTime(dt) { const y0 = p2y(pos); let f = 1; for (const e of EV) { const d = y0 - e.y; if (e.y > 1685 && d > -.6 && d < 3.2) f = Math.min(f, d > 2.4 ? .6 : .3); } pos = Math.min(1, pos + dt * speed * f / 72); const y = p2y(pos); setYear(y); const e = EV.filter(q => q.y - 1.2 <= y).pop(); if (e && e !== evCur) showEvent(e, follow); else if (follow && !walk && !REDUCED) goal.az += dt * .022; if (pos >= 1) { setPlay(false); setYear(2026.9, true); } }
$('#follow').onclick = () => { follow = !follow; $('#follow').setAttribute('aria-pressed', follow); if (follow && evCur) showEvent(evCur, true); };
$('#speed').onclick = () => { speed = speed === 1 ? 2 : speed === 2 ? .5 : 1; $('#speed').textContent = speed === .5 ? 'Tốc độ: chậm' : speed === 2 ? 'Tốc độ: nhanh' : 'Tốc độ: vừa'; };
function setBank(v) { bankOn = v; nowG.visible = v; $('#bank').setAttribute('aria-pressed', v); } $('#bank').onclick = () => setBank(!bankOn);
const unfollow = () => { if (playing && follow) { follow = false; $('#follow').setAttribute('aria-pressed', false); } };

/* ===== Điều khiển khác ===== */
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'], slider = $('#hour'); function showHour(h) { const hh = Math.floor(h) % 24, s = `${hh}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, '0')}`; $('#hourText').textContent = s; slider.setAttribute('aria-valuetext', s + ', giờ ' + CHI[Math.floor(((h + 1) % 24) / 2)]); }
slider.oninput = () => { setHour(+slider.value); showHour(hour); };
$('#market').onclick = () => { setMarket(!market); $('#market').setAttribute('aria-pressed', market); say(market ? 'Ngày phiên: dân các làng đổ về, phố chật người.' : 'Ngày thường: phố thưa người hơn.'); };
$('#walk').onclick = () => { walk ? exitWalk() : enterWalk(cur ? cur.s : null); };
const about = $('#about'); $('#info').onclick = () => about.showModal(); $('#aClose').onclick = () => about.close(); about.onclick = e => { if (e.target === about) about.close(); };
let sayT; function say(m, ms = 3600) { const e = $('#say'); e.textContent = m; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), ms); }
/* va chạm theo năm */
const COL = new Uint8Array(ON * ON); let colY = -1; const DIM = [[5.4, 8], [5.4, 8], [5.2, 10], [10, 9], [5, 10], [5, 10], [5, 10], [5, 10], [36, 26], [36, 26], [36, 26], [36, 26], [36, 26], [52, 10], [1, 1], [1, 1], [1, 1]];
function rebuildCol() { colY = YEAR; COL.fill(0); const put = k => { if (k >= 0) COL[k] = 1; }; BLOCKS.forEach(b => { if (YEAR > b[5] + .5 && YEAR < b[6]) rectCells(b[0], b[1], b[2], b[3], b[4], put); }); DIM.forEach((D, i) => { const L = LIFE[i], e = new THREE.Matrix4(); for (let k = 0; k < L.n; k++) if (YEAR > L.b[k] + .5 && YEAR < L.e[k]) { const o = k * 16, m = L.m, sx = Math.hypot(m[o], m[o + 2]), sz = Math.hypot(m[o + 8], m[o + 10]); if (walk && Math.hypot(m[o + 12] - walk.x, m[o + 14] - walk.z) > 900) continue; rectCells(m[o + 12], m[o + 14], D[0] * sx, D[1] * sz, Math.atan2(-m[o + 2], m[o]), put); } }); }
/* ---------- Đi bộ ---------- */
const stick = { x: 0, y: 0 }, keys = {};
const canGo = (x, z) => { const k = occI(x, z); return k >= 0 && !COL[k] && waterAt(sxOf(x), syOf(z)) < .42; };
function enterWalk(s) {
  walk = null; rebuildCol();
  let best = null, bd = 1e9; const tx = s ? wx(s[0]) : view.x, tz = s ? wz(s[1]) : view.z; [...STREETS, ...ROADS].filter(live).forEach(st => st.W.forEach((p, i) => { const d = Math.hypot(p[0] - tx, p[1] - tz) + (st.w < 1.3 ? 14 : 0); if (d < bd && canGo(p[0], p[1])) { bd = d; best = [st, i]; } })); if (!best) return;
  const [st, i] = best, p = st.W[i], q = along(st, clamp(st.acc[i] + 3, 0, 1e9)); let yaw = Math.atan2(-q.ux, -q.uz); const toT = Math.atan2(-(tx - p[0]), -(tz - p[1])); if (s && bd > 25) yaw = toT; else if (i > st.W.length * .6) yaw += Math.PI;
  walk = { x: p[0], z: p[1], yaw, pitch: .02, y: H(p[0], p[1]) + 1.75, bob: 0 }; closeCard(); document.body.classList.add('walking'); $('#walk').setAttribute('aria-pressed', true); $('#walkText').textContent = 'Bay lên'; cam.near = .15; cam.fov = innerWidth < innerHeight ? 74 : 62; cam.updateProjectionMatrix(); shadowDirty = true; say(MOBILE ? 'Cần gạt để đi, kéo màn hình để nhìn quanh.' : 'Phím mũi tên hoặc W A S D để đi, kéo chuột để nhìn quanh.', 5200);
}
function exitWalk(silent) { if (!walk) return; const w = walk; walk = null; stick.x = stick.y = 0; document.body.classList.remove('walking'); $('#walk').setAttribute('aria-pressed', false); $('#walkText').textContent = 'Đi bộ'; Object.assign(view, { x: w.x, z: w.z, d: 34, az: w.yaw, pol: 1.3 }); if (!silent) fly(w.x, w.z, 190, w.yaw, 1.02); shadowDirty = true; }
function stepWalk(dt) {
  let f = -stick.y, r = stick.x; if (keys.ArrowUp || keys.KeyW) f += 1; if (keys.ArrowDown || keys.KeyS) f -= 1; if (keys.KeyD) r += 1; if (keys.KeyA) r -= 1; if (keys.ArrowLeft) walk.yaw += dt * 1.7; if (keys.ArrowRight) walk.yaw -= dt * 1.7; const l = Math.hypot(f, r), sp = (keys.ShiftLeft || keys.ShiftRight ? 17 : 8.5) * Math.min(1, l);
  if (l > .05) { f /= l; r /= l; const s = Math.sin(walk.yaw), c = Math.cos(walk.yaw), dx = (-s * f + c * r) * sp * dt, dz = (-c * f - s * r) * sp * dt, pad = .5; const stuck = !canGo(walk.x, walk.z); if (stuck || canGo(walk.x + dx + Math.sign(dx) * pad, walk.z)) walk.x += dx; if (stuck || canGo(walk.x, walk.z + dz + Math.sign(dz) * pad)) walk.z += dz; walk.bob += sp * dt; }
  const th = Math.max(H(walk.x, walk.z), WATER_Y + .3) + 1.75; walk.y = lerp(walk.y, th, 1 - Math.exp(-dt * 10)); cam.position.set(walk.x, walk.y + (REDUCED ? 0 : Math.sin(walk.bob * 1.1) * .045), walk.z); cam.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
}

/* ---------- Chuột, chạm, phím ---------- */
const cv = $('#gl'), ptr = new Map(); let pinch = null, moved = 0;
const pan = (dx, dy) => { const k = view.d * (cam.fov / 42) * .0017, s = Math.sin(view.az), c = Math.cos(view.az), y = dy / Math.max(.45, Math.cos(view.pol)); goal.x -= (c * dx + s * y) * k; goal.z -= (-s * dx + c * y) * k; flyK = 12; clampGoal(); };
const turn = (dx, dy) => { goal.az -= dx * .005; goal.pol -= dy * .004; flyK = 12; clampGoal(); };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY, e.button || (e.shiftKey || e.ctrlKey ? 2 : 0)]); moved = 0; unfollow(); togglePlaces(false); pinch = null; if (!walk && ptr.size === 1) Object.assign(goal, view); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (walk) { walk.yaw += dx * .0042; walk.pitch = clamp(walk.pitch + dy * .0036, -1, 1.1); return; } if (ptr.size === 1) p[2] ? turn(dx, dy) : pan(dx, dy); else if (ptr.size === 2) { const [a, b] = [...ptr.values()], n = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), y: (a[1] + b[1]) / 2 }; if (pinch) { goal.d *= pinch.d / n.d; let da = n.a - pinch.a; if (da > 3.1) da -= 6.2832; if (da < -3.1) da += 6.2832; goal.az += da; goal.pol -= (n.y - pinch.y) * .004; flyK = 12; clampGoal(); } pinch = n; } });
const up = e => { ptr.delete(e.pointerId); pinch = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); unfollow(); if (walk) { if (e.deltaY > 0) exitWalk(); return; } const k = e.deltaMode ? 30 : 1; if (e.ctrlKey || Math.abs(e.deltaX) < Math.abs(e.deltaY)) goal.d *= Math.exp(clamp(e.deltaY * k, -120, 120) * .0016); else goal.az += e.deltaX * .002; flyK = 9; clampGoal(); }, { passive: false });
addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input') || about.open) return; if (e.code === 'Space' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); setPlay(!playing); return; } keys[e.code] = 1; if (e.code.startsWith('Arrow')) e.preventDefault(); if (e.code === 'Escape') { if (walk) exitWalk(); else { setPlay(false); closeCard(); togglePlaces(false); } } }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { unfollow(); const k = b.dataset.z; if (k === '+') goal.d /= 1.45; if (k === '-') goal.d *= 1.45; if (k === 'l') goal.az -= .5; if (k === 'r') goal.az += .5; if (k === 't') goal.pol = goal.pol > .7 ? .2 : 1.1; flyK = 5; clampGoal(); });
const st = $('#stick'), kn = $('#knob'); let sid = null; const sm = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * .36), y = (e.clientY - r.top - r.height / 2) / (r.height * .36); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; kn.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
st.addEventListener('pointerdown', e => { sid = e.pointerId; st.setPointerCapture(sid); sm(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === sid) sm(e); }); const su = () => { sid = null; stick.x = stick.y = 0; kn.style.transform = ''; }; st.addEventListener('pointerup', su); st.addEventListener('pointercancel', su);

/* ---------- Vòng lặp ---------- */
let dockH = 90; function resize() { dockH = $('#dock').offsetHeight; const w = innerWidth, h = Math.max(120, innerHeight - dockH); cv.style.height = h + 'px'; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); document.documentElement.style.setProperty('--dock', dockH + 'px'); } addEventListener('resize', resize); new ResizeObserver(resize).observe($('#dock'));
let needPR = 0, last = 0, T = 0, slow = 0, frames = 0, shT = 0;
function frame(now) {
  requestAnimationFrame(frame); if (needPR) { PR = needPR; needPR = 0; renderer.setPixelRatio(PR); lampMat.uniforms.pr.value = PR; resize(); } const raw = (now - last) / 1000 || .016; last = now; const dt = Math.min(raw, .06); T += dt; U.uT.value = T;
  if (playing) tickTime(dt);
  if (walk) stepWalk(dt); else { if (keys.ArrowLeft || keys.KeyA) pan(700 * dt, 0); if (keys.ArrowRight || keys.KeyD) pan(-700 * dt, 0); if (keys.ArrowUp || keys.KeyW) pan(0, 500 * dt); if (keys.ArrowDown || keys.KeyS) pan(0, -500 * dt); if (keys.KeyQ) turn(-260 * dt, 0); if (keys.KeyE) turn(260 * dt, 0); const k = 1 - Math.exp(-dt * flyK * 1.35); for (const a of ['x', 'z', 'az', 'pol']) view[a] += (goal[a] - view[a]) * k; view.d = Math.exp(lerp(Math.log(view.d), Math.log(goal.d), k)); applyOrbit(); }
  const near = walk || view.d < 850; if (near) movePeople(dt, T); else robeM.visible = headM.visible = bareM.visible = poleM.visible = false; if (walk || view.d < 1150) fleets.forEach(f => f.move(dt)); else fleets.forEach(f => f.m.visible = false); moveTrains(dt); moveEles(dt, T); moveBoats(dt, T);
  sky.position.copy(cam.position); shT += dt; const mv = Math.hypot(view.x - lastSh[0], view.z - lastSh[1]) > view.d * .05 || Math.abs(view.d - lastSh[2]) > view.d * .05, wm = walk && Math.hypot(cam.position.x - lastSh[3], cam.position.z - lastSh[4]) > 14; if ((shadowDirty || mv || wm) && shT > (playing ? .3 : .09)) { updShadow(); shT = 0; }
  cullView(now); renderer.render(scene, cam); labels();
  if (raw < .25) frames++; if (raw < .25 && frames > 40) { slow = slow * .95 + raw * .05; if (frames % 60 === 0 && slow > .034 && (PR > .8 || QL > .4)) { if (PR > .8) needPR = Math.max(.8, PR * .82); else QL = Math.max(.4, QL * .7); slow = .02; } }
}
function start() {
  const h0 = 8.4; setHour(h0); slider.value = h0; showHour(h0); goYear(1685); resize(); applyOrbit(); movePeople(0, 0); updShadow(); showEvent(EV[0], false); Object.assign(view, { d: REDUCED ? 820 : 1900, az: REDUCED ? .95 : 1.5, pol: REDUCED ? 1.06 : .85 }); fly(wx(425), wz(302), 800, .95, 1.1, .7);
  requestAnimationFrame(t => { last = t; frame(t); document.body.classList.add('ready'); setTimeout(() => $('#load').remove(), 900); }); window.__kc = { scene, view, goal, setHour, enterWalk, exitWalk, PL, EV, renderer, SRV, LIFE, goYear, showEvent, setPlay, setBank, get walk() { return walk; }, get year() { return YEAR; }, openPlace };
}
start();
