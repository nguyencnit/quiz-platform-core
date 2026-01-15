# Giai Đoạn 2: Phát Triển Tính Năng Quản Trị (Admin Dashboard) & Nâng Cao

Mục tiêu: Xây dựng hệ thống quản trị nội dung và người dùng, hoàn thiện bảo mật và trải nghiệm người dùng.

## 1. Backend - Phân Quyền & Bảo Mật (Core) - [DONE]
- [x] **Cập nhật User Entity:** Thêm trường `role` (enum: USER, ADMIN).
- [x] **Roles Guard:** Tạo Decorator `@Roles('ADMIN')` và Guard để bảo vệ API.
- [x] **Seed Admin User:** Tạo script tạo tài khoản Admin mặc định.

## 2. Backend - Admin APIs - [DONE]
### Quản lý Người dùng (User Management)
- [x] `GET /users`: Lấy danh sách người dùng.
- [x] `PATCH /users/:id/status`: Khóa/Mở khóa tài khoản.
- [x] `DELETE /users/:id`: Xóa người dùng.

### Quản lý Nội dung (Content Management)
- [x] **Topics:** API `GET /topics`.
- [x] **Quizzes:** CRUD API (`POST`, `GET`, `PATCH`, `DELETE`).
- [x] **Questions:**
    - [x] CRUD API chi tiết (phân trang, tìm kiếm).
    - [x] API Upload/Import câu hỏi từ file JSON.

## 3. Frontend - Admin Dashboard - [DONE]
- [x] **Admin Layout:** Sidebar riêng, Header riêng cho Admin.
- [x] **Route Protection:** Chặn user thường truy cập trang Admin.
- [x] **User Management Page:** Bảng danh sách user, nút Ban/Delete.
- [x] **Quiz Management Page:** Danh sách Quiz, Form tạo/sửa.
- [x] **Question Bank Page:** Danh sách câu hỏi, Form tạo/sửa, Import JSON.

## 4. Tính Năng Nâng Cao (Advanced Features) - [DONE]
- [x] **Mistake Bank:** API và UI ôn tập câu sai.
- [x] **Spaced Repetition:** Entity LearningProgress và thuật toán lặp lại.
- [x] **Export PDF:** Xuất kết quả thi ra file PDF.

## 5. Tiện Ích Người Dùng (User Utilities) - [TODO]
- [ ] **User Profile:** Trang thông tin cá nhân.
- [ ] **Change Password:** Đổi mật khẩu.
- [ ] **Forgot Password:** Gửi email reset mật khẩu (Mock email service).

## 6. DevOps & Optimization - [TODO]
- [ ] **Docker Optimization:** Tối ưu Dockerfile (Multi-stage build đã có, cần review).
- [ ] **CI/CD:** GitHub Actions workflow (Build & Test).
- [ ] **Logging:** Tích hợp Logger chuyên nghiệp (Winston).

## 7. UI/UX Improvements - [TODO]
- [ ] **Loading Skeletons:** Hiệu ứng loading mượt mà hơn.
- [ ] **Responsive Tables:** Tối ưu bảng trên mobile.
- [ ] **Toast Notifications:** Thông báo đẹp thay vì `alert()`.