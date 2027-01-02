# Solo Việt • Duo 0.4.1

Bản thử trên nền 0.3.10. Dùng riêng một tiện ích thay vòng pin tại một thời điểm. Nếu đang dùng Duo27 của ZYN, tắt Duo27 trước khi bật DuoBar của Solo để tránh hai tiện ích cùng thay đổi thanh trạng thái.

## Màu DuoBar

- Chọn màu chính trong 26 màu, chọn theo iOS hoặc chọn HSB rồi chỉnh sắc độ, độ bão hòa và độ sáng. Có thể đặt màu riêng cho vòng, số pin, Wi-Fi và máy bay, chấm sóng và tia sét.
- Bật **RGB đồng bộ DuoBar**. Cả năm công tắc thành phần mặc định bật. Vòng pin, phần trăm, Wi-Fi hoặc máy bay, chấm sóng và tia sét dùng chung màu ở mỗi nhịp, kể cả khi sạc. Phần chưa nạp và mức sóng yếu vẫn có độ sáng khác để phân biệt trạng thái.
- Chọn **Cầu vồng** để dùng một trong 12 bảng màu hoặc **Hai màu** để chuyển qua lại giữa màu đầu và cuối. Thời gian một chu kỳ từ 3 đến 30 giây. RGB dùng chung một bộ hẹn giờ, tối đa 8 nhịp mỗi giây. Tiết kiệm pin tạm dừng RGB.
- Tắt RGB riêng từng phần để dùng màu tĩnh. Khi RGB của vòng pin tắt, màu tự động có thể ưu tiên trạng thái sạc, tiết kiệm pin, pin yếu và tùy chọn xanh trên 20%.
- Nếu nâng cấp từ 0.4.0, kiểm tra lại công tắc RGB chính vì Solo giữ cài đặt cũ. Đây là bản triển khai độc lập của kiểu đồng bộ, chưa đối chiếu từng khung hình với Duo27.
- Có thể dịch vòng ngang 20 điểm và dọc 10 điểm theo mỗi hướng. Đưa hai thanh về 0 nếu bị cắt. Ký hiệu máy bay phụ thuộc dữ liệu iOS cung cấp khi Wi-Fi tắt. iOS có thể vẫn hiện ký hiệu riêng.
- Nếu gặp lỗi hiển thị, tắt RGB rồi tắt DuoBar. Có thể quay lại [nguồn 0.3.10](https://raw.githubusercontent.com/vclbeanh-hash/Samae-Themes/4469c63425550834b579d6a377fa72ffaa88687e/Solo/repo.json).

Các tùy chọn màu lấy cảm hứng từ Duo27 của ZYN (NightVibes33). Phần xử lý được viết riêng cho Solo.

## Bố cục và chuyển động

**Ưu tiên hoạt ảnh iOS** bật mặc định, kể cả khi nâng cấp từ 0.3.9. Solo để iOS điều khiển thu phóng khi mở và đóng app, hoãn cập nhật định kỳ khi phát hiện chuyển cảnh và bỏ hiệu ứng nảy trang, trượt lưới khi mở khóa. Tắt tùy chọn này để dùng lại các hiệu ứng riêng. Dock dọc vẫn cần thu nhỏ lưới, nên điểm thu về của icon có thể khác bố cục gốc. Chưa đo tốc độ khung hình trên iPhone.

Bản thử dựa trên 0.3.0. Khi iOS tạm đổi kích thước một icon, Solo giữ nguyên các trang khác và Dock. Khi vuốt vạch cạnh, Dock trượt ngang trong 0,19 giây. Thử mở và đóng Telegram nhiều lần rồi vuốt ẩn, hiện Dock ở cả hai bên.

Khi chỉnh sửa, Solo giữ Dock dọc cùng kích thước lưới và cố định hướng của từng icon Dock, kể cả dấu trừ và số thông báo. Bấm ✓ để gỡ hiệu ứng giữ hướng. Thử cả hai bên, kiểm tra vị trí chạm và kéo thả trước khi sắp xếp nhiều icon. Nếu vùng chạm lệch, thoát chế độ sửa và tắt Dock dọc.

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

Bản thử 0.3.10 chỉ vẽ lại phần thay đổi và hoãn căn Dock khi đang vuốt trang. Có thể bật **Pin xanh trên 20% khi không sạc**. Mặc định giữ màu hệ thống. Chế độ tiết kiệm pin vẫn ưu tiên màu vàng. Tiện ích cập nhật vòng pin sau khi iOS bố trí lại thanh trạng thái. Chỉ áp dụng cho thanh trạng thái JinSB thấy trong SpringBoard. Không ép hiển thị khi ứng dụng ẩn thanh trạng thái hoặc tự vẽ thanh riêng.

Trong JinSB, làm mới nguồn [Solo](https://raw.githubusercontent.com/vclbeanh-hash/Samae-Themes/main/Solo/repo.json). Tắt bản cũ và làm mới SpringBoard nếu bố cục còn lệch trước khi cập nhật cùng mã gói. Bản thử này bỏ đồng hồ, lịch và lời nhắc.

- DuoBar hiển thị số phần trăm ở khe trên, Wi-Fi ở giữa và bốn chấm sóng bên dưới. Vạch chạy theo chiều kim đồng hồ từ dưới bên trái. Khi tắt số phần trăm, vòng liền thành chữ C. Màu ưu tiên lần lượt là xanh khi máy báo cắm điện, vàng khi tiết kiệm pin, đỏ khi còn 20% trở xuống và màu thanh trạng thái khi dùng bình thường. Tia sét có thể tắt riêng. Có thể chỉnh kích thước từ 28 đến 40 điểm, mặc định 34.
- Nền kính mờ cho Dock mặc định tắt. Tỷ lệ và độ dịch dọc của lưới chỉ áp dụng khi Dock dọc hoạt động. Để Dock bên trái giống ảnh mẫu, chọn **Vị trí Dock → Trái**.
- Mức sóng lấy từ mục di động chính của iOS. Không hiển thị riêng hai SIM. Khi chỉ có một tín hiệu, vòng hiển thị tín hiệu đó. Khi thiếu dữ liệu, vòng trở về số phần trăm và trả lại biểu tượng gốc. Nếu không nhận diện được hình sóng gốc, có thể còn biểu tượng bên ngoài.
- Dock dọc thu nhỏ từng trang, giữ nguyên vùng cuộn ngang và xoay Dock thường có bốn icon. Mặc định bên phải. Chỉ thử khi cầm iPhone dọc. Nếu không nhận ra lưới, Dock giữ nguyên.
- Nếu giao diện bị lệch sau khi JinSB dừng, làm mới SpringBoard. Không lưu thay đổi vào bố cục icon.

Đã thử bằng mô phỏng JavaScript. Chưa thử trên iPhone thật. Dựa trên thông số hình học và quy tắc màu trong [DuoBarView.m của 34306](https://github.com/34306/DuoBar/blob/main/DuoBarView.m), tham chiếu O.status của CATCHINGL. Bản JinSB ghép các điểm tròn UIKit để mô phỏng nét vẽ. 
