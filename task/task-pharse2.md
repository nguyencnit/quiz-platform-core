# Giai Đoạn 2: Phát Triển Tính Năng Quản Trị (Admin Dashboard) & Nâng Cao

Mục tiêu: Xây dựng hệ thống quản trị nội dung và người dùng, hoàn thiện bảo mật và trải nghiệm người dùng.

## 1. Backend - Phân Quyền & Bảo Mật (Core)
- [ ] **Cập nhật User Entity:** Thêm trường `role` (enum: USER, ADMIN).
- [ ] **Roles Guard:** Tạo Decorator `@Roles('ADMIN')` và Guard để bảo vệ API.
- [ ] **Seed Admin User:** Tạo script tạo tài khoản Admin mặc định.

## 2. Backend - Admin APIs
### Quản lý Người dùng (User Management)
- [ ] `GET /admin/users`: Lấy danh sách người dùng (phân trang, tìm kiếm).
- [ ] `PATCH /admin/users/:id/status`: Khóa/Mở khóa tài khoản.
- [ ] `DELETE /admin/users/:id`: Xóa người dùng (Soft delete).

### Quản lý Nội dung (Content Management)
- [ ] **Topics:** CRUD API (`POST`, `PATCH`, `DELETE`).
- [ ] **Quizzes:** CRUD API (Cấu hình thời gian, số câu, điểm pass).
- [ ] **Questions:**
    - [ ] CRUD API chi tiết.
    - [ ] API Upload/Import câu hỏi từ file JSON/CSV.

## 3. Frontend - Admin Dashboard
- [ ] **Admin Layout:** Sidebar riêng, Header riêng cho Admin.
- [ ] **Route Protection:** Chặn user thường truy cập trang Admin.
- [ ] **User Management Page:** Bảng danh sách user, nút Ban/Delete.
- [ ] **Quiz Management Page:**
    - [ ] Danh sách Quiz.
    - [ ] Form tạo/sửa Quiz (cấu hình dynamic).
- [ ] **Question Bank Page:**
    - [ ] Danh sách câu hỏi (tích hợp bộ lọc/tìm kiếm như trang Analytics).
    - [ ] Form soạn thảo câu hỏi (Rich text editor nếu cần).

## 4. Tính Năng Nâng Cao (Advanced Features)
- [ ] **Mistake Bank (Ngân hàng câu sai):**
    - [ ] API lấy danh sách câu sai tích lũy.
    - [ ] Chế độ thi "Mistake Review" (chỉ ôn lại câu sai).
- [ ] **Spaced Repetition:** Gợi ý ôn tập dựa trên thời gian quên (Ebbinghaus).
- [ ] **Export PDF:** Xuất kết quả thi ra file PDF.

## 5. DevOps & Optimization
- [ ] **CI/CD Pipeline:** Tự động build và deploy khi push code (GitHub Actions).
- [ ] **Monitoring:** Tích hợp Prometheus/Grafana hoặc Sentry để theo dõi lỗi.
- [ ] **Caching:** Sử dụng Redis để cache các query nặng (như Analytics).