# Solo Việt • Duo 0.2.8

**Vị trí Dock** chuyển Dock và lưới cùng lúc. Nếu đang vuốt trang, đợi thao tác kết thúc.

**Căn giữa thư mục khi mở** mặc định bật cùng Dock dọc. Khung và tên thư mục dịch ngang theo vị trí thực tế trên iPhone dọc. Nếu phiên bản iOS không nhận diện được khung, bố cục giữ nguyên. Có thể tắt riêng tùy chọn này.

Bản thử 0.2.8 chỉ vẽ lại phần thay đổi và hoãn căn Dock khi đang vuốt trang. Có thể bật **Pin xanh trên 20% khi không sạc**. Mặc định giữ màu hệ thống. Chế độ tiết kiệm pin vẫn ưu tiên màu vàng. Tiện ích cập nhật vòng pin sau khi iOS bố trí lại thanh trạng thái. Chỉ áp dụng cho thanh trạng thái JinSB thấy trong SpringBoard. Không ép hiển thị khi ứng dụng ẩn thanh trạng thái hoặc tự vẽ thanh riêng.

Trong JinSB, làm mới nguồn [Solo](https://raw.githubusercontent.com/vclbeanh-hash/Samae-Themes/main/Solo/repo.json). Tắt bản cũ và làm mới SpringBoard nếu bố cục còn lệch trước khi cập nhật cùng mã gói. Bản thử này bỏ đồng hồ, lịch và lời nhắc.

- DuoBar hiển thị số phần trăm ở khe trên, Wi-Fi ở giữa và bốn chấm sóng bên dưới. Vạch chạy theo chiều kim đồng hồ từ dưới bên trái. Khi tắt số phần trăm, vòng liền thành chữ C. Màu ưu tiên lần lượt là xanh khi máy báo cắm điện, vàng khi tiết kiệm pin, đỏ khi còn 20% trở xuống và màu thanh trạng thái khi dùng bình thường. Tia sét có thể tắt riêng. Có thể chỉnh kích thước từ 28 đến 40 điểm, mặc định 34.
- Nền kính mờ cho Dock mặc định tắt. Tỷ lệ và độ dịch dọc của lưới chỉ áp dụng khi Dock dọc hoạt động. Để Dock bên trái giống ảnh mẫu, chọn **Vị trí Dock → Trái**.
- Mức sóng lấy từ mục di động chính của iOS. Không hiển thị riêng hai SIM. Khi chỉ có một tín hiệu, vòng hiển thị tín hiệu đó. Khi thiếu dữ liệu, vòng trở về số phần trăm và trả lại biểu tượng gốc. Nếu không nhận diện được hình sóng gốc, có thể còn biểu tượng bên ngoài.
- Dock dọc thu nhỏ từng trang, giữ nguyên vùng cuộn ngang và xoay Dock thường có bốn icon. Mặc định bên phải. Chỉ thử khi cầm iPhone dọc. Nếu không nhận ra lưới, Dock giữ nguyên.
- Tắt trước khi chỉnh bố cục. Nếu giao diện bị lệch sau khi JinSB dừng, làm mới SpringBoard. Không lưu thay đổi vào bố cục icon.

Đã thử bằng mô phỏng JavaScript. Chưa thử trên iPhone thật. Dựa trên thông số hình học và quy tắc màu trong [DuoBarView.m của 34306](https://github.com/34306/DuoBar/blob/main/DuoBarView.m), tham chiếu O.status của CATCHINGL. Bản JinSB ghép các điểm tròn UIKit để mô phỏng nét vẽ. Biểu tượng máy bay vẫn do iOS hiển thị riêng.
