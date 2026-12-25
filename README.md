# 🦈 Vực Thẳm Sinh Tồn (Abyssal Ocean Survival RPG)

**Vực Thẳm Sinh Tồn** là tựa game sinh tồn đại dương kiểu *Hungry Shark* kết hợp nhập vai trang bị RPG, chạy đa nền tảng (**PC, iOS, Android** qua trình duyệt HTML5 Canvas 60 FPS HiDPI), đồng bộ trực tuyến trên **Firebase Hosting / Auth / Firestore**.

🌐 **Chơi trực tuyến ngay:** https://vuc-tham-sinh-ton-game.web.app

---

## ✨ Tính năng nổi bật

- **48 loài sinh vật biển với Sprite Sheet 3D HD (`1280×960`, 6 hàng × 8 khung = 48 frame/loài, `160×160px`/ô):**
  - **22 Cá Người Chơi** (Bậc 0: 1 loài + Bậc 1–7: mỗi bậc 3 loài, mỗi loài có nội tại riêng).
  - **19 Cá Quái Vật Biển** (Bậc 0: 5 loài + Bậc 1–7: mỗi bậc 2 loài, hành vi bầy đàn & tự tấn công theo độ sâu).
  - **7 Boss Canh Rương Bậc 1 → 7** (`B-01` → `B-07`) có thời gian hồi sinh riêng (`5p / 15p / 30p / 1h / 2h / 4h / 8h`) và rơi rương bậc tương ứng.
  - Đầy đủ 6 chuỗi hoạt ảnh mượt: **Bơi Trái**, **Bơi Phải**, **Bơi Lên**, **Bơi Xuống**, **Quay đầu 3D Trái → Phải** và **Quay đầu 3D Phải → Trái**, khử viền sắc nét & căn tâm chống rung khung hình.
- **Hồ Cá Tại Gia tương tác 3D:**
  - Thả tối đa **3 con cá** cùng bơi trong bể, tương tác trực tiếp (**Cho ăn**, **Chọc**, **Vuốt ve**, **Dọn bể**).
  - Cơ chế **ố vàng / đóng rêu theo thời gian** nếu lâu không dọn bể — hiển thị trực quan trên mặt kính và thanh **Độ sạch**.
  - **4 Slot Rương** tại nhà (`30p / 1h / 3h / 6h / 12h / 1 ngày / 3 ngày`), mở lần lượt từng rương hoặc rút ngắn bằng Kim Cương.
  - Hiển thị **Danh hiệu có cánh** ngay trên đầu cá (24 danh hiệu) và hào quang **Cộng hưởng Full Set (+3 / +6 / +9 / +12 / +15)**.
- **Đại Dương Sinh Tồn rộng lớn (`12,000 × 4,000m`, 7 tầng độ sâu):**
  - Chiến đấu cắn 360°: lao đối đầu cả hai mất máu, cắn vào thân/đuôi gây **+20% sát thương** không mất máu.
  - Hệ thống **Tự Đánh (AUTO)** có tùy chỉnh né bầy đàn, né Boss, ưu tiên Sao Biển, tự về nhà khi HP thấp.
  - **Về nhà an toàn** bảo toàn **100% điểm** & cất rương; **tử trận** giữ **60% điểm**, 100% Vàng/EXP/Sao Biển và rơi rương mang theo.
- **Hệ thống Trang Bị & Lò Rèn 15 Sao:**
  - **28 Set (168 món)** chia 7 bậc × 4 set (**Triều Cường, San Hô Huyết, Thạch Hải, Lôi Vương**), 6 ô trang bị.
  - **Đúc trang bị chọn món (50 Đá Bậc T)**, **Ghép đá (10 → 1)**, **Tách đồ dư (5–10 đá)**, **Cường hóa 15★** (gắn theo ô trang bị; thất bại tụt 1 cấp).
- **Hệ thống Cộng Đồng & Cửa Hàng đầy đủ:**
  - Đăng nhập / Đăng ký tài khoản + **GM Panel** cho Admin.
  - **Cửa Hàng** có chọn số lượng mua (`x1 / x5 / x10 / MAX`): đủ 7 bậc Rương, 7 bậc Đá Đúc, Túi Vàng và **4 gói Thức Ăn Cá**.
  - **Bảng Xếp Hạng** (top 3 bục rồng), **Kênh Chat** (Thế Giới / Bang Hội / Hệ Thống / Chat Riêng với Bạn Bè + biểu tượng cảm xúc), **Bạn Bè**, **Bang Hội** (tự tạo bang & 16 huy hiệu), **Nhiệm vụ**, **Thư**, **Bộ Sưu Tập**, **Sự Kiện**, **Hồ Sơ & 10 Avatar**.

---

## 🎮 Điều khiển

- **PC:** `WASD` / Phím mũi tên (hoặc giữ chuột trái để lái) • `SPACE` Lao nhanh (Dash) • `Q` Bật/tắt Auto-Battle.
- **iOS / Android:** Joystick ảo bên trái • Nút `LAO`, `AUTO`, `CÀI ĐẶT` bên phải • Nút `VỀ NHÀ` ở góc trên phải.

---

## 🚀 Chạy cục bộ & Kiểm thử

```bash
# 1. Chạy bộ 100 bài kiểm thử tự động (kinh tế, trang bị, cửa hàng, 48 sprite sheet HD, hoạt ảnh 3D)
node design/test_web_app.mjs

# 2. Chạy web local (từ thư mục gốc)
npx serve web_app
# Hoặc bằng Python / Firebase Hosting Emulator:
firebase emulators:start --only hosting
```

---

## 📁 Cấu trúc thư mục

```text
├── web_app/                  # Ứng dụng game HTML5/CSS3/Canvas 60 FPS (deploy live)
│   ├── index.html
│   ├── css/style.css
│   ├── data/game_data.json   # Toàn bộ dữ liệu 48 loài cá/quái/boss, 28 set trang bị, EXP, sao
│   ├── js/
│   │   ├── main.js           # Vòng lặp game & đồng bộ giao diện
│   │   ├── fish_animator.js  # Engine hoạt ảnh 3D HD 160px (6×8 frame, quay đầu 3D mượt)
│   │   ├── ocean_engine.js   # Bản đồ biển 12,000×4,000m, AI bầy đàn, Boss & chiến đấu 360°
│   │   ├── ui_home.js        # Bể cá tương tác 3 con, ố vàng, 4 slot rương & HUD
│   │   ├── ui_modals.js      # 16 màn hình menu, Pokédex 3D sống, Lò rèn, Chat & GM Panel
│   │   ├── economy.js        # Logic kinh tế, rương, đúc/cường hóa, bang hội, bạn bè
│   │   ├── firebase.js       # Xác thực & đồng bộ Firebase online/offline
│   │   └── audio.js          # WebAudio SFX & nhạc nền đại dương
│   └── assets/               # 48 Sprite Sheet 3D HD, 168 trang bị, 28 huy hiệu, UI kit
├── design/                   # Tài liệu GDD, bảng thiết kế & bộ kiểm thử test_web_app.mjs
├── functions/                # Firebase Cloud Functions (TypeScript)
├── firestore.rules           # Luật bảo mật Firestore
├── firebase.json             # Cấu hình Firebase Hosting & Firestore
└── project.godot / scripts/  # Bản prototype Godot 4 tham khảo ban đầu
```
