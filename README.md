# 📰 vn_news — Chuyên Gia Nghiệp Vụ Báo Chí & Truyền Thông Công Vụ Việt Nam

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Skills.sh](https://img.shields.io/badge/Agent%20Skills-vn__news-brightgreen.svg)](https://skills.sh)
[![Nghị định 30/2020/NĐ-CP](https://img.shields.io/badge/Chuẩn%20thể%20thức-NĐ%2030%2F2020%2FNĐ--CP-red.svg)](https://chinhphu.vn)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/phanthanhvan190196-cpu/vn_news)

`vn_news` là bộ kỹ năng Agent Skill chuyên sâu dành cho các AI Coding Assistant (Antigravity, Claude Code, Codex, Cursor...) hỗ trợ phóng viên, biên tập viên, cán bộ truyền thông và chuyên viên công vụ tại Việt Nam tác nghiệp theo chuẩn mực báo chí hiện đại và quy chuẩn thể thức nhà nước.

---

## 🌟 TÍNH NĂNG NỔI BẬT

1. **Lập Checklist lấy tin "May đo" (Pre-reporting Checklist Generator):** Nhập sự kiện và chủ đề $\rightarrow$ AI tự động phân rã và xuất bảng kiểm 4 tầng (văn bản cần xin, số liệu bắt buộc hỏi, kịch bản phỏng vấn 3 nhóm nhân vật, góc chụp ảnh hiện trường).
2. **Thẩm định tính thực chất của hoạt động (Thematic Event Auditor):** Tích hợp bản đồ kiến thức 40 điểm Cải cách hành chính công (CCHC), bộ lọc "3 Cổng", quy tắc "5 KHÔNG", ma trận 12 tiêu chí chấm điểm để bóc tách tính thực chất, chống bệnh thành tích và tô hồng phong trào.
3. **Chấp bút luận chứng sự kiện gắn với chủ đề (Interactive Gap Probing):** Viết bài chứng minh hoạt động cơ sở gắn với chủ trương lớn của Đảng và Nhà nước. AI chủ động quét lỗ hổng thông tin và tương tác hỏi thêm người dùng dữ liệu còn thiếu để bài viết đạt sức thuyết phục cao nhất.
4. **Định hình bài viết theo 5 Mô hình Báo chí Chuẩn mực Việt Nam:**
   * 🔻 **Mô hình Hình tháp ngược (Inverted Pyramid):** Tin tức nhanh, tin hội nghị, thông cáo báo chí.
   * 💎 **Mô hình Viên kim cương (Diamond):** Phóng sự chuyên sâu, bài phản ánh, điển hình tiên tiến.
   * ⏳ **Mô hình Đồng hồ cát (Hourglass):** Tin vụ việc, tai nạn, cứu hộ, diễn biến phiên tòa.
   * 🏛️ **Mô hình Kết cấu đóng (Chính luận 3 phần):** Bình luận, xã luận, bài chuyên trang báo Đảng.
   * 🎨 **Mô hình Đa phương tiện (Emagazine / Megastory):** Chuyên đề lớn, vinh danh, kỷ niệm.
5. **Rào chắn Thể thức & Pháp chế (Nghị định 30/2020/NĐ-CP & VN-PDPL):** Tự động soát lỗi viết hoa chức danh cấp cao, trật tự xướng danh ngoại giao, định dạng số/ngày tháng Việt Nam, bảo vệ dữ liệu cá nhân và thực thi nguyên tắc suy đoán vô tội.

---

## 📁 CẤU TRÚC THƯ MỤC

```
vn_news/
├── SKILL.md                            # File điều phối trung tâm (4 Chế độ tác nghiệp, Iron Rules)
├── README.md                           # Hướng dẫn chi tiết và giới thiệu
├── render.yaml                         # Cấu hình triển khai tự động lên Render.com
├── web/                                # Giao diện Web tương tác trực tiếp
│   └── index.html                      # Web App tra cứu mô hình & checklist
└── references/                         # Thư viện tham chiếu chuyên sâu
    ├── cchc-knowledge-base.md          # Bản đồ kiến thức 40 điểm & 13 quy tắc CCHC
    ├── journalistic-models.md          # Bản vẽ chi tiết 5 mô hình kết cấu bài báo
    └── legal-and-style-guide.md        # Chuẩn thể thức NĐ 30, lễ tân & bộ lọc Red Flags
```

---

## 🚀 CÁCH CÀI ĐẶT & SỬ DỤNG

### 1. Cài đặt vào Agent bằng Skills CLI
```bash
npx skills add <your-github-username>/vn_news -g -y
```

### 2. Kích hoạt trong trò chuyện cùng AI
* **Lập checklist trước khi đi sự kiện:**
  > *"Ngày mai tôi đi lấy tin về Hội thi Dịch vụ công trực tuyến tại trường Cao đẳng Y tế X, thuộc chủ đề CCHC. Hãy lập cho tôi checklist lấy tin."*
* **Thẩm định báo cáo sự kiện:**
  > *"Đây là báo cáo về Ngày hội chuyển đổi số của Sở X, hãy thẩm định xem hoạt động này có đáp ứng thực chất chủ đề CCHC không?"*
* **Viết bài và truy vấn dữ liệu:**
  > *"Tôi có dữ liệu về việc triển khai Kiot đón tiếp thông minh tại Bệnh viện Y, hãy viết bài báo chứng minh hoạt động này là bước tiến CCHC và y tế số."*
* **Chuyển đổi mô hình bài báo:**
  > *"Hãy chuyển thể nội dung này thành bài viết theo Mô hình Viên kim cương chuyên sâu."*

---

## 📜 GIẤY PHÉP
Phát hành theo giấy phép [MIT License](LICENSE).
