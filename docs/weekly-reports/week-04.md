# Sprint Report – Sprint 04 (Tuần 04)

**Sinh viên:** Nguyễn Quang Minh – GCH221127
**Sprint Goal:** Hoàn thiện trải nghiệm khách hàng tìm kiếm, lọc đa tiêu chí đồng bộ URL, xem chi tiết xe (đổi màu/phiên bản) bằng dữ liệu thật qua TanStack Query và kiểm chứng sớm Gemini API Function Calling.
**Tiến độ tổng:** ~33% (4/12 tuần) · **Release:** `v0.4.0`
**Demo online:** https://car-showroom-virid.vercel.app/
**Agile Board:** https://github.com/users/Minh22052004/projects/1/views/2

## 1. Kết quả Sprint

| Story | Mô tả | Story Points | Trạng thái | PR |
|---|---|:-:|---|---|
| US-10 | API tìm kiếm, lọc đa tiêu chí (`$elemMatch`, `$in`), sắp xếp & phân trang + TanStack Query + Trang chủ dữ liệu thật | 3 | ✅ Done | #29 |
| US-11 | Trang Danh sách xe (`/vehicles`) có Sidebar bộ lọc đồng bộ URL (`useSearchParams`) & phân trang | 5 | ✅ Done | #30 |
| US-12 | Trang Chi tiết xe (`/vehicles/:slug`) đổi màu đổi ảnh, đổi phiên bản đổi giá & bảng thông số kỹ thuật | 5 | ✅ Done | #31 |
| US-13 | Script thử nghiệm Gemini API (`@google/genai` Interactions API) Function Calling tra cứu trực tiếp MongoDB | 2 | ✅ Done | #28 |

- **Cam kết:** 15 điểm · **Hoàn thành:** 15 điểm (**100%**)
- **Velocity Sprint 04:** 15 điểm · **Velocity trung bình (Sprint 02–04):** 16 điểm/sprint

## 2. Demo (Sprint Review)
- Trang danh sách & lọc xe: https://car-showroom-virid.vercel.app/vehicles
- Trang chi tiết xe mẫu: https://car-showroom-virid.vercel.app/vehicles/vinfast-vf-6

### Hình ảnh minh họa
![Danh sách và bộ lọc xe](../screenshots/week-04-catalog-filter.png)
![Chi tiết xe với bộ chọn màu và phiên bản](../screenshots/week-04-vehicle-detail.png)
![Thử nghiệm Gemini API Function Calling](../screenshots/week-04-gemini-spike.png)

## 3. Retrospective (Rút kinh nghiệm)
- **Keep (Giữ lại):**
  - Lưu trạng thái bộ lọc trực tiếp trên URL (`useSearchParams`) kết hợp cache của TanStack Query giúp trải nghiệm lọc mượt và chia sẻ được link lọc.
  - Kiểm chứng sớm Gemini API Function Calling ở tuần 4 giúp giảm thiểu rủi ro kỹ thuật cho giai đoạn xây dựng Chatbot ở tuần 10.
- **Problem (Vấn đề gặp phải):**
  - Một số mẫu xe đã nhập cần đồng bộ thêm ảnh riêng theo từng màu ngoại thất để tính năng đổi màu đổi ảnh hiển thị đầy đủ hơn.
- **Try (Thử cải thiện ở Sprint 05):**
  - Tranh thủ tuần 5 nhẹ nhàng để vừa hoàn thành Wishlist / So sánh / Bản đồ Showroom, vừa nhập thêm dữ liệu xe chuẩn bị cho bộ dữ liệu 40–60 xe.

## 4. Kế hoạch Sprint 05 (Tuần 05)
- Tính năng Xe yêu thích (Wishlist) cho Khách hàng đã đăng nhập (`wishlist:manage`)
- So sánh 2–4 mẫu xe cạnh nhau, tự tô sáng các thông số khác biệt
- CRUD Hệ thống Showroom + Bản đồ Leaflet / OpenStreetMap có nút chỉ đường
- CRUD Tin tức & Khuyến mãi