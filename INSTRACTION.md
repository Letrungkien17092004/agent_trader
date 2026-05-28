# Project Context: Agent trader chạy trên web bằng reactJS

## 1. Tổng quan dự án
- Tôi đang phát triển một **Agent trader**. Đây là một agent thông minh giúp phân tích, đưa ra
lời khuyên về mua bán crypto.
- Agent này nhận vào 2 đầu vào
 - 1. Giá trị dự đoán log_return (thang 100%) từ mô hình machine/deep learning
 - 2. Dữ liệu cào được từ internet bao gồm các tin thức thời sự có ảnh hưởng đến crypto

## 2. Tech Stack (Công nghệ sử dụng)
Khi viết code hoặc đề xuất giải pháp, hãy luôn tuân thủ bộ công nghệ này:
- **Runtime:** Node.js, Vite.
- **Language:** TypeScript.
- **Web Framework:** ReactJS, tailwindcss

## 3. Quy ước lập trình (Coding Conventions)
- **Phong cách đặt tên biến** camelCase
- **Phong cách tạo component**: function functionName(props) {}
- **Async/Await:** Ưu tiên sử dụng async/await thay vì callback.
- **Cấu trúc thư mục:**
    - `/src/services`: service gọi API bên thứ 3 (LLM API, API từ python server của model).
    - `/src/components`: Các component.
    - `/src/router`: Định nghĩa router, sử dụng createRouter thay vì dùng thẻ
    - `/src/hooks`: Nơi định nghĩa các hooks
    - `/src/pages`: Nơi định nghĩa các trang

## 4. Trạng thái hiện tại & Nhiệm vụ tiếp theo
- Xây dựng cấu trúc thư mục dự án

## 5. Chỉ dẫn dành cho AI (AI Instructions)
- Trước khi sửa đổi code, hãy tóm tắt giải pháp bạn định thực hiện.
- Nếu cần thêm thư viện mới, hãy hỏi ý kiến tôi trước.