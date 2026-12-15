# Ma trận phân công trách nhiệm dự án (RACI Matrix)

> **Lưu ý:** Dự án được thực hiện theo phương pháp **Agile/Scrum có điều chỉnh cho dự án cá nhân** (mỗi Sprint kéo dài 1 tuần). Bảng RACI dưới đây mô tả trách nhiệm của các bên liên quan trong vòng đời dự án (khác với Permission Matrix dùng cho phân quyền bên trong phần mềm).

## Giải thích ký hiệu
- **R (Responsible):** Người trực tiếp thực hiện công việc.
- **A (Accountable):** Người chịu trách nhiệm cuối cùng / phê duyệt kết quả (mỗi hoạt động chỉ có **đúng 1 A**).
- **C (Consulted):** Người được tham vấn ý kiến, góp ý chuyên môn.
- **I (Informed):** Người được thông báo tiến độ, kết quả.

## Bảng RACI

| Giai đoạn / Hoạt động | Sinh viên | GV hướng dẫn | Người dùng thử | Hội đồng |
|---|:-:|:-:|:-:|:-:|
| Xác định đề tài, mục tiêu và phạm vi | R | **A** | – | I |
| Thu thập & phân tích yêu cầu (User Stories) | **A / R** | C | C | – |
| Thiết kế hệ thống (Use Case, DB, Wireframe, Permission Matrix) | R | **A** | – | – |
| Quản lý Product Backlog & lập kế hoạch Sprint | **A / R** | C | – | – |
| Lập trình hệ thống (Frontend, Backend, AI Chatbot) | **A / R** | C | – | – |
| Kiểm thử chức năng, bảo mật & đánh giá độ chính xác AI | **A / R** | C | C | – |
| Kiểm thử chấp nhận người dùng (UAT & khảo sát) | R | C | **A** | – |
| Triển khai hệ thống (Vercel, Render, MongoDB Atlas) | **A / R** | I | – | – |
| Báo cáo tiến độ định kỳ (Sprint Review hàng tuần) | R | **A** | – | – |
| Viết báo cáo tốt nghiệp hoàn chỉnh | R | **A** | – | I |
| Bảo vệ đồ án trước hội đồng | R | C | – | **A** |