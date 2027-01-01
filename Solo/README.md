# Solo Việt • Duo 0.3.2

## Thẻ Solo phía trên

Bản 0.3.2 ưu tiên khung màn hình chính. Khi đang chờ Dock hoặc khi không dựng được thẻ đầy đủ, bản thử dùng một dòng dự phòng hiển thị giờ kèm lời chào hoặc thông tin đang phát. Thẻ gọn không có trang vuốt hoặc nút nhạc. Nếu chưa thấy thẻ, kiểm tra dòng Solo 0.3.2 trong nhật ký JinSB.

Bật **Dock dọc** và **Thẻ Solo phía trên**. Lưới giữ số cột cũ và dịch xuống để chừa chỗ. Tắt thẻ để trở về bố cục 0.3.0.

1. **Nhạc** hiện ảnh bìa, tên bài và nghệ sĩ khi iOS cung cấp. Có nút bài trước, phát hoặc tạm dừng và bài tiếp theo. Khi dừng phát, thẻ hiện lời chào theo giờ địa phương.
2. **Đồng hồ** hiển thị Cupertino, Tokyo, Sydney và Paris.
3. **Thời tiết** đọc nhiệt độ có sẵn trên máy, ưu tiên thành phố địa phương rồi đến thành phố đã lưu đầu tiên. Dữ liệu có thể cũ hoặc không khả dụng. Thẻ không gửi yêu cầu định vị hay tải dự báo riêng.
4. **Lịch tuần** đánh dấu hôm nay. Không đọc sự kiện cá nhân.

Vuốt ngang trong thẻ để đổi trang. Bản thử chưa xác nhận trên máy thật. Khả năng đọc nhạc và điều khiển phát phụ thuộc dữ liệu và lệnh iOS cho phép trong JinSB. Khi thiếu ảnh bìa, thẻ dùng nốt nhạc.

## Bốn tính năng thử nghiệm trên iOS 27

Bật Dock dọc trước khi thử. Bản này giữ nền kính mờ cũ, không thêm Liquid Glass.

- **Vuốt cạnh**. Vuốt lên hoặc xuống trên vạch trắng nhỏ ngay dưới Dock để ẩn hoặc hiện bốn ứng dụng. Lưới giữ nguyên. Tắt tùy chọn vuốt để hiện lại Dock.
- **Tìm kiếm**. Di chuyển nút có sẵn xuống góc dưới đối diện Dock. Nếu iOS ẩn nút hoặc khung chứa quá nhỏ, tiện ích giữ bố cục gốc.
- **Độ nảy**. Mặc định 6 điểm sau khi vuốt sang trang khác. Đặt 0 để tắt.
- **Mở khóa**. Lưới trượt nhẹ và hiện dần khi iOS đóng màn hình phủ. Mặc định 0,36 giây. Hiệu ứng này cũng có thể xuất hiện khi đóng Trung tâm thông báo. Thanh chỉnh chỉ thay đổi thời gian hiệu ứng.

Tắt **Hiệu ứng chuyển động** để dùng các tiện ích tĩnh. Các hiệu ứng mới tự ngừng khi máy báo chế độ nguồn điện thấp. Bản thử dùng các thành phần giao diện do JinSB nhận diện, có thể thiếu hiệu ứng trên một số phiên bản iOS.

## Tùy chọn sẵn có

**Vị trí Dock** chuyển Dock và lưới cùng lúc. Nếu đang vuốt trang, đợi thao tác kết thúc.

**Căn giữa thư mục khi mở** mặc định bật cùng Dock dọc. Khung và tên thư mục dịch ngang theo vị trí thực tế trên iPhone dọc. Nếu phiên bản iOS không nhận diện được khung, bố cục giữ nguyên. Có thể tắt riêng tùy chọn này.

Bản thử 0.3.2 chỉ vẽ lại phần thay đổi và hoãn căn Dock khi đang vuốt trang. Có thể bật **Pin xanh trên 20% khi không sạc**. Mặc định giữ màu hệ thống. Chế độ tiết kiệm pin vẫn ưu tiên màu vàng. Tiện ích cập nhật vòng pin sau khi iOS bố trí lại thanh trạng thái. Chỉ áp dụng cho thanh trạng thái JinSB thấy trong SpringBoard. Không ép hiển thị khi ứng dụng ẩn thanh trạng thái hoặc tự vẽ thanh riêng.

Trong JinSB, làm mới nguồn [Solo](https://raw.githubusercontent.com/vclbeanh-hash/Samae-Themes/main/Solo/repo.json). Tắt bản cũ và làm mới SpringBoard nếu bố cục còn lệch trước khi cập nhật cùng mã gói. Bản thử này bỏ đồng hồ, lịch và lời nhắc.

- DuoBar hiển thị số phần trăm ở khe trên, Wi-Fi ở giữa và bốn chấm sóng bên dưới. Vạch chạy theo chiều kim đồng hồ từ dưới bên trái. Khi tắt số phần trăm, vòng liền thành chữ C. Màu ưu tiên lần lượt là xanh khi máy báo cắm điện, vàng khi tiết kiệm pin, đỏ khi còn 20% trở xuống và màu thanh trạng thái khi dùng bình thường. Tia sét có thể tắt riêng. Có thể chỉnh kích thước từ 28 đến 40 điểm, mặc định 34.
- Nền kính mờ cho Dock mặc định tắt. Tỷ lệ và độ dịch dọc của lưới chỉ áp dụng khi Dock dọc hoạt động. Để Dock bên trái giống ảnh mẫu, chọn **Vị trí Dock → Trái**.
- Mức sóng lấy từ mục di động chính của iOS. Không hiển thị riêng hai SIM. Khi chỉ có một tín hiệu, vòng hiển thị tín hiệu đó. Khi thiếu dữ liệu, vòng trở về số phần trăm và trả lại biểu tượng gốc. Nếu không nhận diện được hình sóng gốc, có thể còn biểu tượng bên ngoài.
- Dock dọc thu nhỏ từng trang, giữ nguyên vùng cuộn ngang và xoay Dock thường có bốn icon. Mặc định bên phải. Chỉ thử khi cầm iPhone dọc. Nếu không nhận ra lưới, Dock giữ nguyên.
- Tắt trước khi chỉnh bố cục. Nếu giao diện bị lệch sau khi JinSB dừng, làm mới SpringBoard. Không lưu thay đổi vào bố cục icon.

Đã thử bằng mô phỏng JavaScript. Chưa thử trên iPhone thật. Dựa trên thông số hình học và quy tắc màu trong [DuoBarView.m của 34306](https://github.com/34306/DuoBar/blob/main/DuoBarView.m), tham chiếu O.status của CATCHINGL. Bản JinSB ghép các điểm tròn UIKit để mô phỏng nét vẽ. Biểu tượng máy bay vẫn do iOS hiển thị riêng.
