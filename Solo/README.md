# Solo Việt 0.1.0 cho JinSB

Bản thử giao diện độc lập, lấy cảm hứng từ Solo của OaksTheAwesome. Gói này không chứa mã nhị phân, hình ảnh hoặc tệp cấu hình của Solo. Chỉ dành cho iPhone dọc. Chưa kiểm thử trên thiết bị thật.

## Thêm nguồn

Trong JinSB 2.2.1 mở **Sources → +** rồi dán đường dẫn sau.

```
https://raw.githubusercontent.com/vclbeanh-hash/Samae-Themes/main/Solo/repo.json
```

Chọn **Solo Việt** và cài đặt. Kiểm tra công tắc trong **Tweaks**. Nếu JinSB báo chờ phiên tiếp theo thì bắt đầu phiên như thường lệ. Trở lại màn hình chính.

## Thử giao diện

- Dải gọn là mặc định. Vuốt ngang ngay trên thẻ để xem đồng hồ, lịch tuần và lời nhắc tự nhập. Màu nền, vị trí và luân phiên 15 giây có thể chỉnh trong phần cài đặt của gói.
- Thẻ lớn có đồng hồ kim, tùy chọn giây và thanh tiến độ ngày. Chừa trống hàng đầu trên các trang trước khi bật vì thẻ nằm trên lưới hiện có. Gói không tự sắp xếp ứng dụng.
- Nếu thẻ che icon, trở về Dải gọn hoặc tắt Solo Việt trong Tweaks. Nếu chưa thấy thẻ, mở trang chính và bật lại. Không cần khôi phục các icon hay cài lại theme.
- Chưa có Dock dọc, widget hệ thống, nhạc, thời tiết, sự kiện cá nhân, hiệu ứng mở khóa hoặc hỗ trợ ngang. Thẻ dùng giờ địa phương và lời nhắc tự nhập.

## Kiểm tra

Gói được đóng bằng [make_source.py của JinSB 2.2.1](https://github.com/34306/jinsb/blob/2.2.1/tools/make_source.py). Chạy `node Solo/test.cjs` từ thư mục gốc của repo để kiểm tra dữ liệu và mô phỏng vòng đời thẻ. Mô phỏng không xác nhận việc hiển thị trên SpringBoard.
