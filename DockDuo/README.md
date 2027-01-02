# DockDuo Việt 1.1.5

Thêm vào JinSB → Sources → +

https://raw.githubusercontent.com/vclbeanh-hash/Samae-Themes/main/DockDuo/repo.json

Tắt DockDuo gốc, Solo, DuoBar khác và các tweak can thiệp bố cục Dock. Respring rồi bật DockDuo Việt. Mặc định Dock bên phải 85%, độ cao 50%, biểu tượng 95% căn giữa.

Bản thử LEM ngày 02/01/2027. Mã nguồn nằm trong trường script của [gói cài đặt](packages/vn.lem.dockduo-1.1.5.json). Từ bản 1.1.4, repo.json chỉ chứa danh sách gói, đường dẫn và SHA-256. Dock và phần vẽ vòng dựa trên [DockDuo của YV5B0](https://github.com/damiienl/YV5B0Repo), [GPLv3](LICENSE). Cách căn vòng theo cụm pin tham khảo [34306/DuoBar](https://github.com/34306/DuoBar/blob/main/Tweak.x).

Bật “DuoBar trên thanh trạng thái (1.1.5)”. Vòng hiển thị mức pin bằng cung tròn, không có nền đen hoặc số phần trăm riêng. Bản này bỏ cửa sổ nổi và chế độ ghim, gắn vòng vào thanh trạng thái dọc khi tìm thấy biểu tượng pin. Khi app ẩn thanh trạng thái hoặc JinSB không tìm thấy biểu tượng pin, vòng sẽ không hiện.

Đã kiểm tra cú pháp và mô phỏng chuyển thanh trạng thái, khóa máy, tắt tính năng, lỗi vẽ và khôi phục biểu tượng. Chưa kiểm thử trên iPhone thật.

Thanh **Kích thước DuoBar (%)** chỉnh vòng trên thanh trạng thái từ 70% đến 150%, mỗi nấc 5%. Mặc định 100% giữ nguyên kích thước cũ. Vòng trên Dock và Dock dọc giữ nguyên.
