# Giai Đoạn 3: Tương Tác Học Tập & Tích Hợp AI

Mục tiêu: Xây dựng các công cụ giúp người dùng tương tác trực tiếp với nội dung câu hỏi (Highlight) và sử dụng AI để hỗ trợ phân tích.

## 1. Ưu Tiên 1: Tính Năng Highlight (Tô Đậm Thủ Công)

Cho phép người dùng và Admin đánh dấu các từ khóa quan trọng trong câu hỏi và câu trả lời.

### Yêu Cầu Chức Năng
1.  **User Highlight:**
    - Người dùng bôi đen một đoạn văn bản -> Hiển thị menu "Highlight".
    - Đoạn văn bản được tô màu (VD: Vàng).
    - Dữ liệu được lưu riêng cho user đó.
2.  **Admin Highlight (Global):**
    - Admin bôi đen -> Chọn "Global Highlight".
    - Đoạn văn bản được tô màu (VD: Xanh lá hoặc Cam).
    - Tất cả người dùng khi làm bài đều nhìn thấy highlight này.
3.  **Hiển thị:**
    - Hỗ trợ highlight trên cả **Nội dung câu hỏi** và **Các đáp án**.
    - Nếu User và Admin highlight trùng nhau, ưu tiên hiển thị của User (hoặc trộn màu).

### Kế Hoạch Thực Hiện (Technical)

#### Bước 1: Backend - Database & API
- [ ] **Entity `QuestionHighlight`:**
    - `id`: PK.
    - `userId`: Nullable (Nếu null -> Admin/Global highlight).
    - `questionId`: FK to Question.
    - `optionId`: Nullable (Nếu null -> Highlight ở nội dung câu hỏi. Nếu có -> Highlight ở đáp án).
    - `startIndex`: Int (Vị trí bắt đầu).
    - `endIndex`: Int (Vị trí kết thúc).
    - `text`: String (Lưu đoạn text để kiểm tra tính toàn vẹn).
    - `color`: String (Mã màu, VD: 'yellow', 'green').
- [ ] **API CRUD:**
    - `POST /highlights`: Tạo highlight.
    - `DELETE /highlights/:id`: Xóa highlight.
    - `GET /questions/:id/highlights`: Lấy danh sách highlight (Gộp của User hiện tại + Global).

#### Bước 2: Frontend - Text Selection & Rendering
- [ ] **Text Selection Handler:**
    - Xử lý sự kiện `onMouseUp` để lấy vị trí bôi đen (`window.getSelection()`).
    - Tính toán offset so với container cha.
    - Hiển thị Popover/Tooltip nút "Highlight".
- [ ] **Highlight Renderer:**
    - Viết hàm utility để "inject" các thẻ `<mark>` vào chuỗi văn bản gốc dựa trên danh sách `startIndex`/`endIndex`.
    - Xử lý xung đột nếu các đoạn highlight chồng lấn nhau (Overlapping).

---

## 2. Ưu Tiên 2: Tích Hợp AI (AI Analysis)

Sử dụng AI để tự động phân tích nếu Admin chưa highlight thủ công.

### Bước 1: Cập Nhật Database (Backend)
- [ ] **Entity `Question`:** Thêm các trường metadata.
    - `keywords`: JSON array.
    - `subTopic`: String.
    - `aiExplanation`: Text.

### Bước 2: Tích Hợp OpenAI
- [ ] **AiService:** Gửi prompt phân tích câu hỏi.
- [ ] **Admin Trigger:** API để Admin bấm nút "Auto Analyze" cho các câu hỏi.

### Bước 3: Hiển Thị AI Insights
- [ ] Hiển thị Keywords tự động (nếu không có highlight thủ công).
- [ ] Hiển thị giải thích của AI trong phần Review.