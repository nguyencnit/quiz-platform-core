# Mô Tả Dự Án: Ứng Dụng Luyện Thi Trắc Nghiệm AWS SAA-C03

Dự án này nhằm xây dựng một nền tảng web toàn diện hỗ trợ người dùng luyện thi chứng chỉ **AWS Certified Solutions Architect - Associate (SAA-C03)**. Hệ thống được thiết kế theo kiến trúc **Client-Server** hiện đại, tách biệt hoàn toàn giữa Frontend và Backend, đảm bảo hiệu suất cao và khả năng mở rộng dễ dàng.

---

## I. Công Nghệ Sử Dụng (Tech Stack)

### 1. Backend (Server-side)
- **Framework:** [NestJS](https://nestjs.com/) (Node.js framework, TypeScript).
- **Ngôn ngữ:** TypeScript.
- **Database:** MySQL.
- **ORM:** [TypeORM](https://typeorm.io/) (Quản lý kết nối, Schema và thao tác dữ liệu).
- **Xác thực:** JWT (JSON Web Tokens) & Passport.js.

### 2. Frontend (Client-side)
- **Framework:** [React](https://react.dev/).
- **Build Tool:** Vite.
- **Ngôn ngữ:** TypeScript.
- **State Management:** Context API / Redux Toolkit / Zustand (Tùy chọn).
- **UI Library:** Tailwind CSS (Khuyên dùng) hoặc Ant Design/MUI.

### 3. Hạ tầng & Triển khai (Infrastructure)
- **Môi trường Dev:** Docker & Docker Compose (để chạy MySQL).
- **Cloud Provider:** AWS (EC2, RDS for MySQL, S3, CloudFront).

---

## II. Tính Năng Chi Tiết

### 1. Quản lý người dùng (User Management)
- **Đăng ký/Đăng nhập:** Hỗ trợ đăng ký tài khoản mới và đăng nhập an toàn qua Email/Password.
- **Bảo mật:** Mật khẩu được mã hóa (hashing) trước khi lưu vào MySQL.
- **Profile:** Xem và cập nhật thông tin cá nhân.
- **Quản lý phiên:** Cơ chế Refresh Token/Access Token để duy trì đăng nhập.

### 2. Quản lý nội dung (Quiz Management)
- **Cấu trúc câu hỏi:**
  - Nội dung câu hỏi (hỗ trợ văn bản dài).
  - Danh sách đáp án (A, B, C, D...).
  - Đánh dấu đáp án đúng.
  - **Giải thích chi tiết (Explanation):** Hiển thị lý do tại sao đúng/sai.
- **Phân loại:**
  - **Theo chủ đề (Topic):** S3, EC2, VPC, IAM, RDS, DynamoDB...
  - **Theo độ khó:** Dễ (Easy), Trung bình (Medium), Khó (Hard).

### 3. Các chế độ thi (Examination Modes)
#### A. Chế độ Luyện tập (Practice Mode)
- Người dùng chủ động chọn Topic và số lượng câu hỏi.
- **Phản hồi tức thì:** Hệ thống hiển thị kết quả (Đúng/Sai) và giải thích ngay sau khi người dùng chọn đáp án.
- Không giới hạn thời gian làm bài.

#### B. Chế độ Thi thử (Exam Mode)
- Giả lập kỳ thi thực tế (Số lượng câu hỏi và thời gian cố định theo chuẩn AWS).
- **Đồng hồ đếm ngược:** Tự động nộp bài khi hết giờ.
- Ẩn kết quả và giải thích cho đến khi người dùng nộp bài hoàn tất.

#### C. Chế độ Tùy chỉnh (Custom Quiz)
- Cho phép người dùng tự tạo bài thi dựa trên các tiêu chí cá nhân (ví dụ: chỉ ôn tập các câu hỏi "Khó" thuộc phần "VPC").

### 4. Giao diện làm bài (Quiz Interface)
- Thiết kế tập trung (Focus mode).
- Hiển thị câu hỏi và các lựa chọn rõ ràng.
- Thanh điều hướng câu hỏi (Pagination).
- Chức năng **"Flag for Review"**: Đánh dấu câu hỏi nghi ngờ để xem lại trước khi nộp.
- Thanh tiến độ (Progress Bar).

### 5. Kết quả & Thống kê (Results & Analytics)
- **Báo cáo kết quả:**
  - Tổng điểm (Score).
  - Trạng thái: Đạt (Pass) / Trượt (Fail).
  - Số câu đúng/sai/bỏ qua.
- **Xem lại bài thi (Review):** Hiển thị lại toàn bộ đề thi kèm đáp án người dùng đã chọn, đáp án đúng và giải thích chi tiết.
- **Lịch sử:** Lưu trữ kết quả các lần thi trước đó trong MySQL để theo dõi sự tiến bộ.

### 6. Tiện ích học tập (Study Tools)
- **Bookmarks:** Lưu các câu hỏi hay vào danh sách yêu thích để ôn tập riêng.
- **Mistake Bank (Ngân hàng câu sai):** Tự động tổng hợp các câu hỏi người dùng hay làm sai.

---

## III. Cấu Trúc Cơ Sở Dữ Liệu (Dự kiến - MySQL)

Dự án sử dụng mô hình quan hệ (Relational Database) với các bảng chính:

1. **Users:** Lưu thông tin người dùng.
2. **Questions:** Lưu nội dung câu hỏi, topic, độ khó.
3. **Options:** Lưu các phương án trả lời cho mỗi câu hỏi (1-N với Questions).
4. **ExamSessions:** Lưu phiên làm bài thi của người dùng.
5. **UserAnswers:** Lưu chi tiết từng đáp án người dùng chọn trong phiên thi.
6. **Bookmarks:** Lưu danh sách câu hỏi được đánh dấu.

---

## IV. Cấu Trúc Mã Nguồn (Project Structure)

Dự án được tổ chức theo mô hình **Monorepo** đơn giản (thư mục gốc chứa cả Backend và Frontend) để tiện cho việc quản lý và phát triển cục bộ.

```text
aws-saa-prep/
├── backend/                # Source code Backend (NestJS)
├── frontend/               # Source code Frontend (React)
├── docker-compose.yml      # Cấu hình Docker (chạy MySQL)
├── .gitignore              # Git ignore global
└── README.md               # Tài liệu dự án

backend/
├── src/
│   ├── common/                 # Các thành phần dùng chung toàn app
│   │   ├── decorators/         # Custom decorators (vd: @CurrentUser)
│   │   ├── filters/            # Global Exception Filters
│   │   ├── guards/             # Auth Guards (JWT, Roles)
│   │   └── interceptors/       # Transform response data
│   │
│   ├── config/                 # Cấu hình hệ thống (TypeORM config, ENV...)
│   │
│   ├── modules/                # Các tính năng chính (Feature Modules)
│   │   ├── auth/               # Module Xác thực (Login/Register/JWT)
│   │   ├── users/              # Module Người dùng
│   │   │   ├── entities/       # User Entity
│   │   │   ├── dto/            # Data Transfer Objects
│   │   │   ├── users.controller.ts
│   │   │   └── users.service.ts
│   │   │
│   │   ├── questions/          # Module Câu hỏi (CRUD, Import)
│   │   │   ├── entities/       # Question, Option Entities
│   │   │   └── ...
│   │   │
│   │   └── exam-sessions/      # Module Quản lý phiên thi (Nộp bài, Chấm điểm)
│   │       ├── entities/       # ExamSession, UserAnswer Entities
│   │       └── ...
│   │
│   ├── app.module.ts           # Root Module
│   └── main.ts                 # Entry point
│
├── .env                        # Biến môi trường (DB Credentials)
├── package.json
└── tsconfig.json

2. Cấu trúc Frontend (React + Vite)
Frontend được tổ chức kết hợp giữa các thành phần dùng chung (components) và các trang chức năng (pages/features).

Plaintext

frontend/
├── src/
│   ├── assets/                 # Images, Fonts, Global Styles
│   │
│   ├── components/             # UI Components tái sử dụng (Atomic design)
│   │   ├── ui/                 # Base components (Button, Input, Modal - Shadcn/MUI)
│   │   ├── layout/             # Header, Sidebar, Footer
│   │   └── quiz/               # Components đặc thù cho Quiz (QuestionCard, Timer)
│   │
│   ├── hooks/                  # Custom React Hooks (useAuth, useTimer)
│   │
│   ├── pages/                  # Các màn hình chính (Route destinations)
│   │   ├── auth/               # LoginPage, RegisterPage
│   │   ├── dashboard/          # DashboardPage
│   │   ├── exam/               # ExamRoomPage (Màn hình làm bài)
│   │   └── result/             # ResultPage (Màn hình kết quả)
│   │
│   ├── services/               # Xử lý API (Axios instance)
│   │   ├── api.ts              # Cấu hình chung
│   │   ├── auth.service.ts
│   │   └── quiz.service.ts
│   │
│   ├── store/                  # State Management (Zustand/Redux)
│   │   ├── useAuthStore.ts
│   │   └── useQuizStore.ts     # Lưu trạng thái bài thi đang làm
│   │
│   ├── types/                  # TypeScript Interfaces/Types
│   │   ├── user.types.ts
│   │   └── quiz.types.ts
│   │
│   ├── App.tsx                 # Main Component & Routing setup
│   └── main.tsx                # Entry point
│
├── .env                        # Biến môi trường (API URL)
├── package.json
├── tailwind.config.js          # Cấu hình Tailwind CSS
└── vite.config.ts              # Cấu hình Vite