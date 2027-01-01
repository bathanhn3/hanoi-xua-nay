# Hà Nội từ 1685 đến nay

Mô phỏng 3D Hà Nội theo từng năm, chạy ngay trong trình duyệt. Kéo thanh thời gian hoặc bấm nút phát để xem sông Hồng, hồ, thành quách và nhà cửa thay đổi từ thời Kẻ Chợ đến hôm nay.

**Xem trực tiếp: https://bathanhn3.github.io/hanoi-xua-nay/**

Hoặc tải `ha-noi-mot-file.html` về rồi mở bằng trình duyệt. Không cần cài đặt, không cần mạng. Xem trên máy tính sẽ mượt hơn điện thoại.

## Cách dùng

- **Nút phát:** lịch sử tự trôi, hết một lượt chừng hai phút, có 21 mốc sự kiện.
- **Bờ sông năm 1685:** vạch vàng cho thấy nước từng vào tới đâu.
- **Địa điểm:** bay tới từng nơi có trong năm đang xem.
- **Đi bộ:** xuống đường ở bất cứ năm nào.
- **Chuột:** kéo để di chuyển, nút phải để xoay, lăn để phóng.
- **Điện thoại:** một ngón để di chuyển, hai ngón để phóng và xoay.

## Phần nào thật, phần nào đoán

Đây là mô phỏng, không phải phục dựng chính xác.

- **Theo tư liệu:** năm của các sự kiện lớn và công trình có tên, cùng hướng bồi lở của sông.
- **Phỏng đoán:** từng ngôi nhà, đường bờ sông chính xác ở mỗi năm, năm từng vùng ngoại thành lên phố.
- **Chưa dựng:** bom đạn thời chiến, các trận lụt và nhiều đền chùa nhỏ.
- **Cố ý làm khác:** nhà, người và xe to hơn thật khoảng 4 lần so với khoảng cách. Cao ốc hạ thấp khoảng 40%.

Danh sách nguồn nằm trong nút dấu hỏi của trang.

## Sửa mã

Mã nằm trong `src/`. Sửa xong chạy `python3 build.py` để ghép lại thành bản web (`index.html`, `app.js`) và bản một file (`ha-noi-mot-file.html`).

| File | Việc |
| --- | --- |
| `world.js` | Sông, hồ, đường, màu đất theo năm |
| `build.js` | Hình khối nhà cửa, cầu, thuyền, xe |
| `main_a.js`, `main_b.js`, `main_c.js` | Cảnh, phố phường, ánh sáng, máy quay |
| `ui.js` | Địa điểm, sự kiện, thanh thời gian, điều khiển |

## Thành phần dùng lại

- [three.js](https://threejs.org), giấy phép MIT (`vendor/three.LICENSE`)
- Phông chữ Alegreya Sans, giấy phép OFL (`vendor/fonts/LICENSE`)

## Bản dựng theo bản đồ thật, 1885 đến 2026

https://bathanhn3.github.io/hanoi-xua-nay/ban-do/

Bảy mốc năm: 1885, 1911, 1925, 1936, 1942, 1968, 2026. Mỗi năm cũ dựng theo một tấm bản đồ đo đạc, nắn về toạ độ thật theo mạng phố còn đến nay. Nút “Bản đồ gốc” trải chính tấm bản đồ đó lên mặt đất để đối chiếu. Trang phải xem qua web vì dữ liệu tải dần.

- `ban-do/`: trang và dữ liệu các năm cũ. `2026/d/`: dữ liệu năm 2026.
- `cong-cu/`: mã Python đã dùng để tạo dữ liệu.
- Bản đồ gốc (phạm vi công cộng, qua Wikimedia Commons): Plan de la ville de Hanoï các năm 1885, 1911, 1925, 1936, 1942, Thư viện Quốc gia Pháp; Ha Noi loạt L909 tỷ lệ 1:12.500 năm 1968, quân đội Mỹ.
- Phần phỏng đoán: chiều cao nhà, mái, màu, cây, ranh từng nhà trong khu phố dày, nhà trong làng, và phần nằm ngoài mép mỗi tấm bản đồ.
- Dữ liệu 2026 và thửa nhà dùng lại cho các năm cũ dẫn xuất từ © những người đóng góp OpenStreetMap, giấy phép [ODbL](https://opendatacommons.org/licenses/odbl/), cùng Google Open Buildings (CC BY 4.0) và Microsoft Building Footprints (ODbL), lấy qua các kho [hanoi-traffic-model](https://github.com/mrdo19111911/hanoi-traffic-model), [Hanoi-LOD1-Buildings](https://github.com/hungv76/Hanoi-LOD1-Buildings) và [geojson-hanoi-data](https://github.com/IchigoMazone/geojson-hanoi-data).
