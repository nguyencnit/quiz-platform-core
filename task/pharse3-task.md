# Giai Đoạn 3: Hoàn Thiện Hệ Thống Quản Trị & Tối Ưu Trải Nghiệm (Admin & UX)

Mục tiêu: Xây dựng đầy đủ các công cụ quản trị nội dung, nâng cao trải nghiệm người dùng (UX) và chuẩn bị cho việc vận hành thực tế.

## 1. Quản Lý Chủ Đề (Topic Management)
- [ ] **Backend API:**
    - `POST /topics`: Tạo chủ đề mới.
    - `PATCH /topics/:id`: Cập nhật tên/mô tả chủ đề.
    - `DELETE /topics/:id`: Xóa chủ đề (Kiểm tra ràng buộc khóa ngoại với câu hỏi/quiz).
- [ ] **Frontend Admin:**
    - Trang `TopicManagement`: Danh sách chủ đề.
    - Form `TopicForm`: Thêm/Sửa chủ đề.

## 2. Nâng Cao Dashboard Admin (Analytics)
- [ ] **Biểu đồ thống kê:**
    - Tích hợp thư viện biểu đồ (Recharts hoặc Chart.js).
    - Biểu đồ: Số lượng bài thi theo ngày (Last 7 days).
    - Biểu đồ: Tỷ lệ Pass/Fail toàn hệ thống.
- [ ] **Danh sách hoạt động gần đây:**
    - Hiển thị 5-10 bài thi mới nhất vừa được nộp.

## 3. Cải Thiện UX/UI (User Experience)
- [ ] **Toast Notifications:**
    - Thay thế `alert()` bằng thư viện `react-hot-toast` hoặc `react-toastify`.
    - Thông báo đẹp mắt cho các hành động: Login, Submit, Save, Delete.
- [ ] **Loading States:**
    - Thay thế text "Loading..." bằng Skeleton UI (khung xương) để giảm cảm giác chờ đợi.
- [ ] **Mobile Responsive:**
    - Kiểm tra và tinh chỉnh giao diện Admin trên mobile (ẩn sidebar, hamburger menu).

## 4. Quản Lý File & Media (Optional but Recommended)
- [ ] **Upload Ảnh cho Câu hỏi:**
    - Backend: API upload ảnh (lưu local hoặc S3).
    - Frontend: Rich Text Editor hoặc nút upload ảnh trong form tạo câu hỏi.
    - Hiển thị ảnh trong bài thi.

## 5. System Settings (Cấu hình hệ thống)
- [ ] **Trang Cấu hình:**
    - Cho phép Admin chỉnh sửa các tham số hệ thống (VD: Điểm pass mặc định, Thời gian thi mặc định) mà không cần sửa code.
    - Lưu cấu hình vào bảng `Settings` trong DB.