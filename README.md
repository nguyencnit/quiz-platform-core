# AWS SAA-C03 Quiz Platform

Nền tảng luyện thi trắc nghiệm chứng chỉ AWS Solutions Architect Associate (SAA-C03) với đầy đủ tính năng quản lý, thi thử, và phân tích kết quả.

## 🚀 Tính Năng Chính

*   **Thi Trắc Nghiệm:**
    *   **Practice Mode:** Luyện tập với giải thích chi tiết ngay lập tức.
    *   **Exam Mode:** Thi thử với áp lực thời gian (130 phút/65 câu).
    *   **Custom Quiz:** Tự tạo bài thi theo chủ đề.
*   **Phân Tích & Thống Kê (Analytics):**
    *   **Mistake Bank:** Tự động lưu các câu sai để ôn tập lại.
    *   **Spaced Repetition:** Gợi ý ôn tập dựa trên thuật toán lặp lại ngắt quãng.
    *   **Progress Tracking:** Theo dõi tiến độ theo từng Topic.
    *   **Export PDF:** Xuất kết quả bài thi ra file PDF.
*   **Quản Trị (Admin Portal):**
    *   Quản lý Người dùng (Ban/Delete).
    *   Quản lý Ngân hàng câu hỏi (CRUD, Import JSON).
    *   Quản lý Đề thi (Quiz Configuration).

## 🛠️ Công Nghệ Sử Dụng

*   **Backend:** NestJS (Node.js), TypeORM, MySQL, JWT, Passport, Nodemailer.
*   **Frontend:** React (Vite), TypeScript, Tailwind CSS, Zustand (State Management).
*   **DevOps:** Docker, Docker Compose, GitHub Actions.

## ⚙️ Yêu Cầu Hệ Thống

*   Node.js v18+
*   Docker & Docker Compose
*   MySQL 8.0 (nếu chạy local không qua Docker)

## 📦 Hướng Dẫn Cài Đặt & Chạy

### Cách 1: Chạy bằng Docker (Khuyên dùng)

Đây là cách nhanh nhất để dựng toàn bộ hệ thống (Database + Backend + Frontend).

1.  **Clone dự án:**
    ```bash
    git clone https://github.com/your-username/quiz-platform-core.git
    cd quiz-platform-core
    ```

2.  **Chạy script deploy:**
    ```bash
    # Trên Linux/Mac
    chmod +x deploy.sh
    ./deploy.sh

    # Trên Windows (Git Bash)
    ./deploy.sh
    ```
    Script này sẽ tự động build Docker images, khởi tạo Database và seed dữ liệu mẫu.

3.  **Truy cập:**
    *   Frontend: `http://localhost`
    *   Backend API: `http://localhost:3000`

### Cách 2: Chạy Local (Phát triển)

1.  **Khởi tạo Database (MySQL):**
    ```bash
    docker-compose up -d db
    ```

2.  **Cài đặt & Chạy Backend:**
    ```bash
    cd backend
    
    # Tạo file .env (copy từ .env.example và cập nhật thông tin)
    cp .env.example .env
    
    npm install
    
    # Seed dữ liệu (Admin, Câu hỏi mẫu)
    npm run seed:full
    npm run seed:admin
    
    # Chạy server
    npm run start:dev
    ```

3.  **Cài đặt & Chạy Frontend:**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    Truy cập: `http://localhost:5173`

## 🔑 Tài Khoản Mặc Định

*   **Admin:**
    *   Email: `admin@example.com`
    *   Password: `admin123`
*   **User:** Đăng ký tài khoản mới tại trang Login.

## 📂 Cấu Trúc Dự Án

```text
quiz-platform-core/
├── backend/                # NestJS Source Code
│   ├── src/
│   │   ├── modules/        # Feature Modules (Auth, Users, Questions...)
│   │   ├── common/         # Shared (Guards, Decorators, Services)
│   │   └── scripts/        # Seeding Scripts
├── frontend/               # React Source Code
│   ├── src/
│   │   ├── components/     # Reusable Components
│   │   ├── pages/          # Page Components (Admin, Dashboard...)
│   │   ├── store/          # Zustand State
│   │   └── services/       # API Client
├── docker-compose.yml      # Docker Configuration
└── deploy.sh               # Deployment Script
```

## 📝 License

This project is licensed under the MIT License.