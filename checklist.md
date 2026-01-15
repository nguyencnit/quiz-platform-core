# Checklist Kiểm Tra Tính Năng Hệ Thống

## 1. Xác Thực & Người Dùng (Authentication & User)
- [ ] **Đăng ký (Register):** Tạo tài khoản mới thành công.
- [ ] **Đăng nhập (Login):**
    - [ ] Đăng nhập User thường -> Chuyển hướng về Dashboard.
    - [ ] Đăng nhập Admin -> Chuyển hướng về Admin Portal.
- [ ] **Quên mật khẩu (Forgot Password):**
    - [ ] Gửi email reset password thành công.
    - [ ] Link reset password hoạt động.
    - [ ] Đổi mật khẩu mới thành công.
- [ ] **Thông tin cá nhân (Profile):**
    - [ ] Cập nhật Full Name.
    - [ ] Đổi mật khẩu (yêu cầu mật khẩu cũ đúng).
- [ ] **Đăng xuất (Logout):** Xóa session, chuyển về trang Login.

## 2. Admin Portal (Quản Trị)
- [ ] **Dashboard:**
    - [ ] Hiển thị đúng số liệu tổng quan (Users, Quizzes, Questions).
    - [ ] Biểu đồ (Chart) hiển thị dữ liệu.
    - [ ] Bảng "Recent Activity" cập nhật đúng.
- [ ] **Quản lý User:**
    - [ ] Hiển thị danh sách user.
    - [ ] Ban/Unban user (thay đổi trạng thái Active).
    - [ ] Xóa user.
- [ ] **Quản lý Topic:**
    - [ ] Thêm Topic mới.
    - [ ] Sửa tên/mô tả Topic.
    - [ ] Xóa Topic (kiểm tra ràng buộc nếu có câu hỏi).
- [ ] **Quản lý Quiz:**
    - [ ] Tạo Quiz mới (chọn Topic, thời gian, số câu).
    - [ ] Sửa thông tin Quiz.
    - [ ] Xóa Quiz.
- [ ] **Quản lý Câu hỏi (Question Bank):**
    - [ ] Thêm câu hỏi mới (nhập tay).
    - [ ] Upload ảnh vào nội dung câu hỏi (MinIO).
    - [ ] Import câu hỏi từ file JSON.
    - [ ] Xem/Copy JSON của câu hỏi.
    - [ ] Sửa/Xóa câu hỏi.
    - [ ] Tìm kiếm và phân trang hoạt động đúng.

## 3. Thi Trắc Nghiệm (Exam & Practice)
- [ ] **Dashboard:**
    - [ ] Hiển thị danh sách Quiz.
    - [ ] Hiển thị thẻ "Mistake Bank" với số lượng câu sai.
- [ ] **Phòng Thi (Exam Room):**
    - [ ] Hiển thị đúng nội dung câu hỏi (Markdown, Ảnh).
    - [ ] Chọn đáp án (Single/Multi select).
    - [ ] **Highlight:** Tô màu văn bản, lưu lại và hiển thị đúng.
    - [ ] **Timer:** Đồng hồ đếm ngược hoạt động (Exam Mode).
    - [ ] **Bookmark:** Đánh dấu câu hỏi.
    - [ ] **View JSON:** Xem cấu trúc JSON của câu hỏi.
    - [ ] **Nộp bài:** Nút Finish hoạt động, chuyển hướng sang Result.
- [ ] **Kết Quả (Result Page):**
    - [ ] Hiển thị điểm số, Pass/Fail.
    - [ ] Question Map (Xanh/Đỏ/Xám) hiển thị đúng trạng thái.
    - [ ] **Download PDF:** Tải file báo cáo thành công.

## 4. Xem Lại & Phân Tích (Review & Analytics)
- [ ] **Review Page:**
    - [ ] Hiển thị từng câu hỏi (Single View).
    - [ ] Hiển thị đáp án đúng/sai rõ ràng.
    - [ ] Hiển thị giải thích (Explanation).
    - [ ] Hiển thị thống kê cá nhân (Attempts, Accuracy) cho từng câu.
- [ ] **Lịch sử (History):**
    - [ ] Danh sách các bài thi đã làm.
    - [ ] Xóa lịch sử thi.
- [ ] **Analytics (Topic):**
    - [ ] Biểu đồ tiến độ theo Topic.
    - [ ] Nút "Practice Unattempted" hoạt động (tạo bài thi với câu chưa làm).
- [ ] **Analytics (Quiz):**
    - [ ] Thống kê chi tiết cho từng Quiz.
    - [ ] Tìm kiếm/Lọc/Sắp xếp câu hỏi trong bảng thống kê.

## 5. Hệ Thống & Hạ Tầng
- [ ] **Docker:** Các container (App, DB, MinIO) chạy ổn định.
- [ ] **MinIO:** Upload và truy xuất ảnh thành công.
- [ ] **Responsive:** Giao diện hiển thị tốt trên Mobile.