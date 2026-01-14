# Danh Sách Công Việc - Ứng Dụng Luyện Thi Trắc Nghiệm AWS SAA-C03

Đây là danh sách các công việc cần thực hiện để phát triển ứng dụng, dựa trên yêu cầu trong `project.md`.

### Giai đoạn 1: Thiết lập Hạ tầng & Backend Core

1.  **Cấu hình Môi trường & Database:**
    *   [x] Cấu hình `docker-compose.yml` để chạy MySQL.
    *   [x] Cấu hình TypeORM trong NestJS kết nối tới MySQL.
    *   [x] Thiết lập biến môi trường (`.env`) cho Backend.

2.  **Module Người dùng (Users) & Xác thực (Auth):**
    *   [x] Tạo `User` entity (bảng `users`).
    *   [x] Implement `AuthModule` (JWT, Passport, Login/Register).
    *   [x] Implement `UsersModule` (Profile).
    *   [x] Bảo mật mật khẩu (Hashing) và Guard cho API.

3.  **Module Câu hỏi (Questions):**
    *   [x] Tạo `Question` entity và `Option` entity (quan hệ 1-N).
    *   [x] Tạo API CRUD cho câu hỏi (hỗ trợ Topic, Difficulty, Explanation).
    *   [ ] Viết script/API để import dữ liệu câu hỏi (Seed data) - **Cần làm**.

### Giai đoạn 2: Thiết lập Frontend Core

4.  **Khởi tạo & Cấu hình Frontend:**
    *   [x] Cài đặt/Cấu hình Tailwind CSS.
    *   [x] Thiết lập Routing (React Router).
    *   [x] Cấu hình Axios/API Client để gọi Backend.
    *   [x] Thiết lập State Management (Zustand).

5.  **Giao diện Xác thực & Dashboard:**
    *   [x] Trang Đăng nhập / Đăng ký.
    *   [x] Trang Dashboard (Hiển thị danh sách Topic, nút vào thi).

### Giai đoạn 3: Phát triển Tính năng Thi (Core Business)

6.  **Backend - Quản lý Phiên thi (Exam Sessions):**
    *   [x] Tạo `ExamSession` entity (lưu trạng thái bài thi, điểm số).
    *   [x] Tạo `UserAnswer` entity (lưu đáp án người dùng chọn).
    *   [x] API `POST /exam-sessions/start`: Bắt đầu bài thi (Practice/Exam mode).
    *   [x] API `POST /exam-sessions/submit`: Nộp bài và chấm điểm.

7.  **Frontend - Giao diện Làm bài:**
    *   [x] Màn hình vào thi (Chọn chế độ, Topic).
    *   [x] Giao diện câu hỏi (Question Card, Pagination).
    *   [ ] Logic đếm ngược thời gian (cho Exam Mode) - **Cần làm**.
    *   [ ] Hiển thị kết quả tức thì (cho Practice Mode) - **Cần làm**.

### Giai đoạn 4: Hoàn thiện & Mở rộng

8.  **Kết quả & Xem lại (Review):**
    *   [x] Backend: API lấy lịch sử thi, chi tiết bài thi (`GET /exam-sessions/:id`).
    *   [x] Frontend: Trang Kết quả (Score, Pass/Fail).
    *   [ ] Frontend: Trang Xem lại bài thi (Hiển thị đáp án đúng/sai/giải thích) - **Cần làm**.

9.  **Tiện ích học tập:**
    *   [ ] Tính năng Bookmarks (Lưu câu hỏi hay) - **Cần làm**.
    *   [ ] Tính năng Mistake Bank (Ôn lại câu sai) - **Cần làm**.

10. **Triển khai (Deployment):**
    *   [ ] Kiểm tra Docker build cho cả Backend và Frontend - **Cần làm**.
    *   [ ] Cấu hình triển khai lên AWS (EC2/RDS/S3) - **Cần làm**.