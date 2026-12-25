# 🦈 VỰC THẲM SINH TỒN — Bảng Kế Hoạch & Thiết Kế Game (GDD v1.0)

> [!IMPORTANT]
> Tài liệu này tổng hợp **toàn bộ bản vẽ thiết kế, kiến trúc tính năng, công thức cân bằng, thông số chi tiết (90 loài cá, 28 set = 168 món trang bị, 15 cấp sao cường hóa, 100 cấp độ EXP)** và **lộ trình phát triển** cho nền tảng **PC, iOS và Android** — trước khi bắt đầu code sản xuất.
>
> **Bảng thiết kế tương tác đi kèm:** Mở [design_board.html](file:///C:/Users/Quan%20le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/design_board.html) để trực tiếp bấm thử 4 slot rương, pin map biển, kéo góc cắn 360°, lọc 90 loài cá, kéo thanh cộng hưởng 0★–15★, và đập thử cường hóa sao!

---

## 1. Tổng Quan Dự Án & Vòng Lặp Gameplay

| Hạng mục | Định hướng thiết kế |
|---|---|
| **Tên dự án (tạm gọi)** | **Vực Thẳm Sinh Tồn** *(Abyssal Survival RPG)* |
| **Thể loại** | Survival Action RPG dưới đại dương (tương tự *Hungry Shark*, mở rộng chiều sâu RPG, rèn trang bị, bầy đàn, Boss & sưu tầm) |
| **Nền tảng** | **PC** (Windows/Web/Steam) • **iOS** • **Android** (dùng chung 1 codebase & đồng bộ tài khoản đám mây) |
| **Chế độ chơi** | Solo dưới biển (không gặp người chơi khác), **Bảng xếp hạng bất đồng bộ (Async Leaderboard)** theo map |
| **Tài nguyên lõi** | **Level (1–100)** • **Vàng** (mở cá, cường hóa sao) • **Kim cương** (cá Thủ Lĩnh, tăng tốc rương, tiện ích) • **Đá Hải Tinh B1–B7** (đúc trang bị) • **Sao Biển** (sưu tầm & buff) |
| **Quy mô nội dung v1.0** | **90 loài cá khác nhau** (50 cá người chơi + 40 cá quái thường) • **7 Boss Rương + 5 Boss Ẩn** • **28 Set (168 món trang bị)** • **Map 12,000 × 4,000m** |

```mermaid
flowchart LR
    A["🏠 Hồ Cá Tại Gia\n(4 Slot Rương, Rèn, Trang Bị, Menu)"] -->|"Bấm CHIẾN"| B["🌊 Map Biển 7 Tầng Sâu\n(12,000 × 4,000m)"]
    B --> C["⚔️ Săn cá / Đấu bầy đàn /\nNhặt Sao Biển / Khám phá Hầm Ngục"]
    C --> D["👑 Hạ Boss Canh Rương\n(Bậc 1–7, hồi 5p → 8h)"]
    D --> E{"Rút về Nhà an toàn\nhay Tử trận?"}
    E -->|"Rút về an toàn"| F["✅ Bảo toàn 100% Điểm số\n+ Đưa Rương vào 4 Slot\n+ Ghi danh BXH Map"]
    E -->|"Chết"| G["⚠️ Về Nhà: Giữ 60% điểm cao nhất,\ngiữ Vàng & Sao Biển đã nhặt"]
    F --> H["⏳ Mở Rương (30p → 3 ngày)\nNhận Trang Bị + Đá B1–B7"]
    G --> H
    H --> I["🔨 Rèn: Ghép Đá (10→1), Đúc Set (50 Đá),\nNâng 15★ (mốc an toàn 3/6/9/12)"]
    I --> A
```

---

## 2. Thiết Kế Giao Diện Nhà Riêng (Hồ Cá Tại Gia) & Hệ Thống Menu

Bố cục được giữ **gọn, dễ thao tác bằng 1 tay trên điện thoại lẫn chuột trên PC**, bám sát đúng đặc tả:
- **Phía trên**: Thanh Menu chính (`Cửa hàng`, `Rèn`, `Trang bị`, `Nhiệm vụ`, `Thư`, `Cài đặt`) + chỉ số (`Level`, `Vàng`, `Kim cương`).
- **Bên trái**: Cột **4 Slot Rương** rõ trạng thái (*Đang mở*, *Chờ mở*, *Sẵn sàng nhận*, *Trống*).
- **Bên phải (trung tâm sân khấu)**: Hồ cá sống động trưng bày **con cá đang sở hữu** (có thể vuốt/nhấn đổi cá), và **ngay bên dưới cá là nút `CHIẾN`** nổi bật nhất màn hình.
- **Dock phụ dưới gọn gàng**: 7 tính năng còn lại (`Bảng xếp hạng`, `Kênh chat`, `Bang Hội`, `Danh Hiệu`, `Bộ Sưu Tập`, `Sự kiện`, `Cá`) để giữ màn hình chính thoáng sạch, không che cá.

![Mockup Giao diện Nhà Riêng - Hồ Cá Tại Gia](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/ui_home_aquarium_1798161041909.jpg)

### Thiết kế chi tiết 13 tính năng trong Menu

![Mockup 4 nhóm màn hình Menu phụ: Cửa hàng, Bang Hội & Chat, Bộ Sưu Tập & Danh Hiệu, Nhiệm Vụ & Thư](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/ui_menu_features_1798161047932.jpg)

| Vị trí | Tính năng | Chức năng chi tiết & Thiết kế UX |
|---|---|---|
| Thanh trên | **Cửa hàng** | Bán gói Vàng, Kim cương, Rương B1–B5 (giới hạn lượt mua/ngày để cân bằng không pay-to-win), vé x2 điểm chuyến đi, skin hồ cá tại gia. |
| Thanh trên | **Rèn** | 3 tab: **Cường hóa sao (1★–15★)** • **Ghép đá (10→1) & Đúc theo Set (50 đá)** • **Tách đồ dư thành đá**. |
| Thanh trên | **Trang bị** | Giao diện 6 ô xung quanh hình cá, hiển thị trực quan **Cộng hưởng 6 ô cùng cấp sao**, so sánh chỉ số `+ / -`, nút *Mặc nhanh tốt nhất*. |
| Thanh trên | **Nhiệm vụ** | Hằng ngày (săn cá, nhặt sao biển, mở rương), Hằng tuần (hạ Boss, đạt mốc độ sâu), Thành tựu dài hạn, Nhiệm vụ tân thủ. |
| Thanh trên | **Thư** | Nhận thưởng BXH tuần, quà Bang Hội, quà sự kiện, đền bù bảo trì (tự hết hạn 30 ngày, nút *Nhận tất cả*). |
| Thanh trên | **Cài đặt** | Âm lượng, chất lượng đồ họa (Thấp/Trung/Cao cho máy yếu), điều khiển PC (WASD/Chuột/Space) & Mobile (Joystick cố định/nổi), tiết kiệm pin, ngôn ngữ, tài khoản. |
| Dock phụ | **Bảng xếp hạng** | Top điểm cao nhất theo Map/Tuần/Mọi thời đại, Top Lực chiến, Top Bang Hội, Top Sao Biển & Sưu tập. |
| Dock phụ | **Kênh chat** | 4 kênh: *Thế giới*, *Bang Hội*, *Hệ thống* (thông báo mở rương B6–B7 / lên 12★–15★), *Tin nhắn riêng*; có lọc từ xấu & chống spam. |
| Dock phụ | **Bang Hội** | Tối đa 40 người. Raid Boss Bang hằng tuần, cống hiến đổi Xu Bang mua Đá Hải Tinh, Buff +5% Vàng/EXP cho cả bang. |
| Dock phụ | **Danh Hiệu** | >30 danh hiệu mở từ Boss Ẩn, Leo Top, Sưu tập đủ 90 cá, đạt 15★... cộng 1–5% chỉ số nhỏ & khung tên nổi bật. |
| Dock phụ | **Bộ Sưu Tập** | Tiến độ khám phá 50 cá sở hữu + 40 cá quái + 7 Boss + 5 Boss Ẩn + 28 Set + 120 Sao Biển (đủ mốc thưởng Kim cương). |
| Dock phụ | **Sự kiện** | Đua Top độ sâu mùa (30 ngày), cuối tuần x2 Rương Boss, Vòng quay Hải Tinh, sự kiện lễ hội theo mùa. |
| Dock phụ | **Cá** | Xem/lọc toàn bộ 50 loài cá (B0–B7), xem nội tại & cách mở khóa, chọn con ra bơi ở hồ chính & xuất chiến. |

---

## 3. Thiết Kế Map Biển Siêu Rộng (12,000 × 4,000m)

Map được thiết kế dạng **cắt dọc 2.5D liền mạch** (không cắt cảnh màn tải giữa các vùng sâu), kích thước chuẩn **12,000m chiều ngang × 4,000m độ sâu** chia thành **7 tầng sinh thái** tăng dần sức mạnh cá quái & giá trị phần thưởng:

![Bản đồ cắt dọc đại dương siêu rộng 7 tầng sâu, 7 rương Boss và hầm ngục ẩn](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/map_giant_ocean_1798161059726.jpg)

| Khu vực | Độ sâu | Bậc cá quái | Boss Canh Rương (Hồi sinh) | Bí mật & Vật sưu tầm |
|---|---|---|---|---|
| **Khu 1: Rạn San Hô Ánh Sáng** | 0 – 400m | B0 – B1 | **Boss B1:** Hải Cẩu Thiết Giáp (**5 phút**) | 1 Hốc Đá Ẩn, chùm Sao Biển cơ bản |
| **Khu 2: Rừng Tảo Bẹ Cổ** | 400 – 800m | B1 – B2 | **Boss B2:** Chình Khổng Lồ Độc Lục (**15 phút**) | **Hầm Ngục HB-01** (*Hang San Hô Bí Mật*), 4 Sao Biển |
| **Khu 3: Nghĩa Địa Tàu Đắm** | 800 – 1,250m | B2 – B3 | **Boss B3:** Cua Vua Xác Tàu (**30 phút**) | **Hầm Ngục HB-02** (*Khoang Tàu Ma*), 3 Rương Ẩn |
| **Khu 4: Hẻm Núi Sứa Sáng** | 1,250 – 1,800m | B3 – B4 | **Boss B4:** Đuối Quỷ Chạng Vạng (**1 tiếng**) | Khe Sứa Tối (Rương Ẩn), 5 Sao Biển Hiếm |
| **Khu 5: Đền Đá Pha Lê Chìm** | 1,800 – 2,400m | B4 – B5 | **Boss B5:** Khổng Tước Biển Atlantis (**2 tiếng**) | **Hầm Ngục HB-03** (*Mê Cung Pha Lê*), 4 Rương Cổ |
| **Khu 6: Vực Nhiệt Thủy Nhiệt** | 2,400 – 3,100m | B5 – B6 | **Boss B6:** Núi Lửa Ángler Titan (**4 tiếng**) | **Hầm Ngục HB-04** (*Lò Hỏa Hải Cổ*), 6 Sao Biển Lửa |
| **Khu 7: Vực Thẳm Hắc Ám** | 3,100 – 4,000m | B6 – B7 | **Boss B7:** Cổ Thần Kraken-Leviathan (**8 tiếng**) | **Hầm Ngục HB-05** (*Thánh Điện Vô Cực*), Rương Truyền Thuyết |

> [!TIP]
> **Quy tắc spawn & khai phá hầm ngục:**
> - **Áp suất/cảnh báo độ sâu:** Nếu cá bậc thấp lặn xuống vượt quá 2 bậc so với sức chịu đựng, viền màn hình hơi rung đỏ nhẹ báo nguy hiểm (không giết tự động — người chơi khéo léo vẫn có thể lẻn nhặt Sao Biển!).
> - **Rương Boss 1–7:** Chỉ mở khóa khi hạ gục Boss canh giữ. Sau khi nhặt, đồng hồ hồi sinh đếm ngược theo **giờ server thực** (`5p / 15p / 30p / 1h / 2h / 4h / 8h`), có chấm tròn chỉ trạng thái trên minimap.
> - **120 Sao Biển sưu tầm:** Chia 3 độ hiếm (Thường / Hiếm / Cổ Đại), đặt tại vách san hô, hốc đá, xác tàu và bên trong hầm ngục; hồi lại mỗi ngày để khuyến khích khám phá.

---

## 4. Cơ Chế Chiến Đấu, AI Bầy Đàn, Điểm Số & Tự Đánh (Auto-Battle)

![Concept Gameplay & HUD chiến đấu dưới biển với BXH Top 3, Nút AUTO, Joystick và Sơ đồ Góc Cắn](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/ui_combat_hud_1798161039847.jpg)
*(Ghi chú minh họa: Hình vẽ diễn tả khoảnh khắc giao chiến có tia sát thương lớn; sơ đồ góc phía dưới thể hiện chính xác luật 2 vùng va chạm.)*

### 4.1. Luật Cắn 360° & Va Chạm
Mọi con cá đều có 2 vùng va chạm (hitbox): **Vùng Mõm/Đầu** (hình nón trước mặt ±55°) và **Vùng Thân/Đuôi**.

- **Đối đầu trực diện (Đầu vs Đầu, góc ≤ 55°):** **Cả 2 cùng mất máu** dựa trên `ATK`, `DEF` và nội tại riêng (như phản đòn/giảm ST trực diện).
- **Cắn thân hoặc đuôi (góc > 55°):** **Chỉ đối thủ mất máu, người chơi KHÔNG nhận sát thương** (+15%–20% sát thương điểm yếu *Flank Bonus*, có hiệu ứng chớp xanh & rung nhẹ phản hồi cực đã tay!).

### 4.2. Công thức sát thương bất biến theo bậc (Scale-Invariant)
Thay vì dùng hằng số giáp cố định (gây lỗi giáp siêu cứng ở bậc cao), game dùng công thức tỉ lệ để giữ nhịp chiến đấu mượt từ B0 đến B7:

$$\text{DEF}_{\text{eff}} = \text{DEF} \times \left(1 - \frac{\text{ArmorPen}\%}{100}\right)$$

$$\text{DMG} = \max\left(1,\; \text{ATK} \times \frac{\text{ATK}}{\text{ATK} + 1.15 \times \text{DEF}_{\text{eff}}} \times M_{\text{crit}} \times M_{\text{flank}}\right)$$

- *Tác dụng cân bằng:* Cùng bậc đánh nhau mất ~70–75% lực ATK (hạ quái đơn trong **3 cú cắn** khi có Set!). Lặn sâu vượt 3 bậc gặp quái giáp cao sẽ bị giảm DMG xuống <15%, tạo cảm giác tiến trình rõ rệt.

### 4.3. Hành vi AI Cá Quái & Bầy Đàn
- **Phản công khi bị đánh:** Tất cả cá quái khi bị cắn sẽ chuyển sang trạng thái *Truy kích* (trừ cá nhút nhát B0 chạy trốn khi HP < 30%).
- **Bầy đàn đồng lòng:** Cá có thuộc tính *Bầy đàn* (`packId`) chia sẻ vùng báo động — **cắn 1 con trong đàn, toàn bộ đàn (2–10 con) đồng loạt quay lại tấn công!**
- **Chủ động tấn công ngẫu nhiên:** Các loài có gắn cờ `autoAggro` sẽ tung xúc xắc mỗi 8–12s khi người chơi lại gần (20% ở B0 tăng dần đến 80% ở B6–B7) để tạo sự bất ngờ sống còn!

### 4.4. Bảng xếp hạng Async & Cơ chế Bảo Toàn Điểm Số
- Khi bước vào biển, góc trên phải hiện **Top 3 điểm cao nhất trước đó** của bản đồ (lưu trên server). **Không có người chơi khác bơi trong cùng phiên** để giữ FPS mượt & trải nghiệm sinh tồn thuần túy.
- **Bấm nút `HOME` (Mỏ neo) rút về an toàn khi còn sống:** **Bảo toàn 100% điểm số chuyến đi**, ghi danh lên BXH, cất toàn bộ Rương nhặt được vào 4 slot (hoặc túi chờ 1 ô nếu đầy).
- **Nếu bị chết dưới biển:** Quay về nhà ngay, **đề xuất giữ 60% điểm cao nhất chuyến đi** (mất 40% như hình phạt nhẹ của dòng survival), giữ nguyên Vàng/EXP/Sao Biển đã nhặt, nhưng **rơi mất rương chưa cất về** (*có thể tùy chỉnh 100% hoặc 50% khi test Beta!*).

### 4.5. Nút Tự Đánh (`AUTO`) có tùy chỉnh thông minh
- **Bộ lọc mục tiêu:** ☐ *Bỏ qua cá đi theo bầy đàn* • ☐ *Không tự đánh Boss / Boss Ẩn* • ☐ *Chỉ đánh cá bậc ≤ [slider]* • ☑ *Ưu tiên nhặt Sao Biển & Rương trống* • ☑ *Cố gắng vòng ra sau cắn đuôi/thân*.
- **An toàn sinh mệnh:** *Tự rút về nhà bảo toàn điểm khi HP < [X%] (mặc định 25%)*.
- **Rủi ro công bằng:** Nếu người chơi tắt rút lui hoặc gặp bầy hung hãn chết trong khi Auto vẫn sẽ **chết và quay về nhà như đánh tay**.

---

## 5. Hệ Thống Rương Báu (4 Slot Tại Nhà, 7 Bậc)

Thời gian mở khóa bám sát chính xác yêu cầu:

| Bậc Rương | Tên Rương | Thời gian mở | Phí mở nhanh tối đa (KC) | Điểm chuyến đi gợi ý | Vàng TB | Kim Cương phụ | Đá Hải Tinh rơi | Trang bị rơi |
|:---:|---|:---:|---:|---:|---:|---:|---|---|
| **B1** | Rương Gỗ Rạn Đá | **30 phút** | 15 KC | ≥ 1,800 | 900 | 4 | 6–12 Đá B1 | 1 món B1 (100%) |
| **B2** | Rương Đồng Tảo Bẹ | **1 tiếng** | 30 KC | ≥ 12,000 | 3,200 | 8 | 10–18 Đá B2 | 1 món B2 (85%) / B1 (15%) |
| **B3** | Rương Bích Tàu Đắm | **3 tiếng** | 90 KC | ≥ 65,000 | 12,000 | 16 | 12–22 Đá B3 | 1–2 món B3 (80%) / B4 (20%) |
| **B4** | Rương Tử Tinh Hẻm | **6 tiếng** | 180 KC | ≥ 320,000 | 48,000 | 28 | 15–28 Đá B4 | 2 món B4 (75%) / B5 (25%) |
| **B5** | Rương Huyết Kim | **12 tiếng** | 360 KC | ≥ 1,500,000 | 185,000 | 50 | 18–32 Đá B5 | 2 món B5 (75%) / B6 (25%) |
| **B6** | Rương Hắc Diệu | **1 ngày** | 720 KC | ≥ 7,000,000 | 720,000 | 90 | 22–40 Đá B6 | 2–3 món B6 (75%) / B7 (25%) |
| **B7** | Rương Thần Thoại | **3 ngày** | 2,160 KC | ≥ 32,000,000 | 2,800,000 | 180 | 30–50 Đá B7 | 3 món B7 (100% có Set) |

> *Quy tắc vận hành:* Người chơi có **4 Slot Rương** tại nhà. Tại một thời điểm mặc định **mở 1 rương** (có thể thêm buff Sự kiện/Bang Hội mở song song slot 2 sau này nếu muốn). Đếm ngược tính theo đồng hồ Server (UTC) chống chỉnh giờ điện thoại!

---

## 6. Hệ Thống 90 Loài Cá Riêng Biệt (50 Sở Hữu + 40 Quái)

### 6.1. Dàn Cá Người Chơi Sở Hữu (50 Loài: B0 × 1 + B1–B7 × 7)
Mỗi bậc gồm **7 nhánh cá tính cách khác nhau**, sức mạnh mỗi con không giống nhau: *Cân Bằng, Cuồng Chiến (ATK), Thiết Giáp (HP/DEF), Thích Khách (SPD/CRIT), Ảo Ảnh (Né đòn), Tài Lộc (May mắn/Vàng/Điểm)* và *Thủ Lĩnh (Flagship mở bằng Kim cương/Sự kiện)*.

![Bảng tiến hóa concept art Cá Người Chơi từ Bậc 0 đến Bậc 7](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/sheet_player_fish_tiers_1798161036552.jpg)

### 6.2. Dàn Cá Quái Biển (40 Loài: B0 × 5 + B1–B7 × 5) & Boss
Thiết kế ngoại hình gai góc, hoang dã, mắt sáng & phát quang vực sâu để **phân biệt hoàn toàn 100%** với cá người chơi (đã kiểm chứng tự động: **0 tên trùng lặp**). Danh sách đầy đủ từng con ở **Phụ lục A & B** bên dưới.

![Bảng thiết kế Cá Quái Biển và 3 Boss Canh Rương tiêu biểu](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/sheet_monsters_bosses_1798161057518.jpg)

### 6.3. Bảng 7 Boss Canh Rương & 5 Boss Ẩn Hầm Ngục

| Mã | Tên Boss | Khu / Độ sâu | Hồi sinh | HP | ATK | DEF | Điểm | Vàng | Kỹ năng đặc trưng |
|---|---|---|:---:|---:|---:|---:|---:|---:|---|
| `B-01` | **Hải Cẩu Thiết Giáp** | Khu 1 • 180m | **5 phút** | 8,078 | 92 | 44 | 4,680 | 3,375 | Húc đầu tạo sóng 180° |
| `B-02` | **Chình Khổng Lồ Độc Lục** | Khu 2 • 520m | **15 phút** | 17,748 | 189 | 90 | 12,168 | 7,594 | Sương độc rộng + lao xoắn |
| `B-03` | **Cua Vua Xác Tàu** | Khu 3 • 980m | **30 phút** | 37,944 | 378 | 180 | 31,637 | 17,086 | Càng kẹp khóa hướng + mai phản đòn |
| `B-04` | **Đuối Quỷ Chạng Vạng** | Khu 4 • 1,480m | **1 tiếng** | 80,784 | 756 | 360 | 82,256 | 38,443 | Thả sét hình quạt + lẩn bóng |
| `B-05` | **Khổng Tước Biển Atlantis** | Khu 5 • 2,050m | **2 tiếng** | 171,360 | 1,512 | 720 | 213,865 | 86,497 | Triệu hồi đàn cá nhỏ + khiên kính |
| `B-06` | **Núi Lửa Ángler Titan** | Khu 6 • 2,720m | **4 tiếng** | 362,304 | 3,024 | 1,440 | 556,049 | 194,619 | Mồi sáng hút vào + phun dung nham |
| `B-07` | **Cổ Thần Kraken-Leviathan** | Khu 7 • 3,550m | **8 tiếng** | 769,080 | 6,090 | 2,900 | 1,445,726 | 437,892 | 3 pha: Quất xúc tu, Bão xoáy, Hắc Kim |

**5 Boss Ẩn Hầm Ngục:** `HB-01` Hải Mã Bạch Ngọc (Khu 2, 45p) • `HB-02` Thuyền Trưởng Xương Cá (Khu 3, 1.5h) • `HB-03` Tinh Linh Pha Lê Vỡ (Khu 5, 3h) • `HB-04` Hỏa Long Biển Đáy (Khu 6, 5h) • `HB-05` Thần Canh Giữ Hư Không (Khu 7, 12h).

---

## 7. Hệ Thống Trang Bị (7 Bậc × 4 Set × 6 Món = 168 Món) & Lò Rèn

![Thiết kế Trang bị 6 ô, 4 Set Archetype, Ghép đá 10→1 và Cường hóa 15 sao mốc an toàn](C:/Users/Quan le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/sheet_equipment_forge_1798161047368.jpg)

### 7.1. 6 Ô Trang Bị Quanh Cá & Tỉ Lệ Phân Bổ Chỉ Số
Mỗi Set có đúng **6 món**; file CSV đầy đủ **168 món trang bị** đã được xuất tại [equipment_168_pieces.csv](file:///d:/Fish/design/equipment_168_pieces.csv) (và JSON gốc [game_data.json](file:///d:/Fish/design/game_data.json)).

| Ô | Tên ô | Định hướng chỉ số chính | Trọng số chủ lực |
|:---:|---|---|---|
| 1 | **Hàm Nanh** | Tấn công / Chí mạng / Xuyên giáp | `42% ATK`, `30% CRIT`, `45% Xuyên giáp` |
| 2 | **Vảy Giáp** | Máu / Phòng thủ | `38% HP`, `48% DEF` |
| 3 | **Vây Đuôi** | Tốc độ / Né tránh | `60% SPD`, `45% Né`, `15% HP` |
| 4 | **Mão Sừng** | Cân bằng công thủ | `22% HP`, `28% ATK`, `24% DEF` |
| 5 | **Mắt Ngọc** | Chí mạng / May mắn / Xuyên giáp | `35% CRIT`, `35% May`, `30% Xuyên giáp` |
| 6 | **Hải Châu** | May mắn / Hút máu / Đa năng | `40% May`, `65% Hút máu`, `15% SPD/Né` |

### 7.2. Chứng minh Cân Bằng 4 Set Cùng Bậc (Chênh Lệch Lực Chiến = 0)
Hệ thống dùng công thức Lực Chiến thống nhất:
`PR = 0.22×HP + 2.4×ATK + 2.8×DEF + 1.15×SPD + 24×CRIT + 28×DODGE + 18×LUCK + 35×HútMáu + 32×XuyênGiáp`

- **4 Set cùng bậc luôn có tổng PR BẰNG NHAU TUYỆT ĐỐI (`delta = 0`):** B1 = `900`, B2 = `1,850`, B3 = `3,700`, B4 = `7,400`, B5 = `14,800`, B6 = `29,600`, B7 = `59,500`.
- Bốn phong cách chơi khác biệt rõ rệt: **Cuồng Sát** (dồn DMG/Boss) • **Hải Thuẫn** (đấu trực diện & phản đòn) • **Phong Ảnh** (cắn lén thân/đuôi & né) • **Thiên Lộc** (cày vàng/rương/sao biển).

### 7.3. Hệ Thống Đá Hải Tinh & Đúc Trang Bị Theo Set
- **7 bậc đá** (`Đá B1 → B7`), rơi từ Rương cùng bậc và Boss/Hầm ngục.
- **Ghép bậc:** **`10 đá bậc thấp = 1 đá bậc cao hơn`** (`10 Đá B1 → 1 Đá B2`, …, `10 Đá B6 → 1 Đá B7`).
- **Đúc chọn lọc (Deterministic Craft):** **`50 Đá Bậc T = 1 món Bậc T`** — người chơi **tự chọn đúng Set & đúng 1 trong 6 ô** mình còn thiếu! (Chống xui xẻo mở rương mãi không ra món thứ 6!).
- **Tách trang bị dư:** Trả về **5–10 đá cùng bậc** (hoàn vốn 10%–20%: B1=5, B2=6, B3=7, B4=8, B5=9, B6=9, B7=10 viên/món).

### 7.4. Cường Hóa 15 Cấp Sao (Kế Thừa Vĩnh Viễn & Mốc An Toàn 3, 6, 9, 12)
- **Gắn vào Ô Trang Bị (Slot Enhancement):** Đổi sang món khác hoặc bậc cao hơn **giữ nguyên 100% cấp sao**!
- **Mốc An Toàn 🔒:** Đạt **3★, 6★, 9★, 12★** sẽ khóa đáy vĩnh viễn — khi đập lên bị thất bại **KHÔNG BAO GIỜ rớt dưới mốc này**!
- **Cộng hưởng 6 ô đồng bộ:** Khi cả 6 ô đạt cùng cấp sao `X★`, tăng thêm **% tổng sức mạnh toàn bộ cá**!

*Số liệu được giải chính xác bằng hệ phương trình Markov Chain hấp thụ:*

| Cấp Sao | Tỉ lệ TC | Khi thất bại | An toàn | Vàng / lượt | Lượt TB (từ 0★) | Tổng Vàng TB (1 ô) | Tổng Vàng TB (6 ô) | +% Chỉ số ô | Cộng hưởng 6 ô |
|:---:|---:|---|:---:|---:|---:|---:|---:|---:|---:|
| **1★** | 100% | Giữ 0★ | | 1,000 | 1.0 | 1,000 | 6,000 | +6% | +2% tổng SM |
| **2★** | 95% | Rớt 0★ | | 2,000 | 2.1 | 3,158 | 18,948 | +12% | +4% tổng SM |
| **3★** | 88% | Rớt 1★ | 🔒 | 3,800 | 3.4 | **7,770** | **46,620** *(Ngày 1)* | +20% | **+8% tổng SM** |
| **4★** | 78% | Giữ 3★ | | 6,500 | 4.7 | 16,104 | 96,624 | +28% | +11% tổng SM |
| **5★** | 68% | Rớt 3★ | | 10,000 | 6.7 | 34,731 | 208,386 | +37% | +14% tổng SM |
| **6★** | 58% | Rớt 4★ | 🔒 | 15,000 | 10.0 | **74,082** | **444,492** *(Tuần 1)* | +48% | **+20% tổng SM** |
| **7★** | 50% | Giữ 6★ | | 24,000 | 12.0 | 122,082 | 732,492 | +60% | +24% tổng SM |
| **8★** | 44% | Rớt 6★ | | 38,000 | 16.8 | 269,537 | 1,617,222 | +73% | +28% tổng SM |
| **9★** | 38% | Rớt 7★ | 🔒 | 58,000 | 27.3 | **662,752** | **3,976,512** *(Tuần 3)* | +88% | **+35% tổng SM** |
| **10★** | 34% | Giữ 9★ | | 85,000 | 30.2 | 912,752 | 5,476,512 | +105% | +40% tổng SM |
| **11★** | 30% | Rớt 9★ | | 125,000 | 40.4 | 1,912,752 | 11,476,512 | +124% | +45% tổng SM |
| **12★** | 27% | Rớt 10★ | 🔒 | 180,000 | 71.7 | **5,283,122** | **31,698,732** *(Tháng 2)* | +146% | **+55% tổng SM** |
| **13★** | 24% | Giữ 12★ | | 280,000 | 75.9 | 6,449,789 | 38,698,734 | +170% | +63% tổng SM |
| **14★** | 20% | Rớt 12★ | | 420,000 | 97.5 | 13,216,456 | 79,298,736 | +198% | +72% tổng SM |
| **15★** | 16% | Rớt 13★ | | 650,000 | 217.5 | **52,803,956** | **316,823,736** *(Endgame)* | +230% | **+90% tổng SM** |

---

## 8. Kiểm Toán Cân Bằng Gameplay (TTK & Nhịp Tiến Cấp)

| Bậc | Cá người chơi (Cân bằng + Set cùng bậc) | Quái đơn đại diện | DMG ta/cắn | DMG quái (đối đầu) | Cắn hạ quái | Chịu được (đối đầu) |
|:---:|---|---|---:|---:|---:|---:|
| B0 | Cá Hề Mầm Xanh *(chưa đồ)* | Cá Cơm Gai Nhỏ | 22 | 11 | **8 hit** | 21 hit |
| B1 | Cá Cờ Bạc | Cá Lóc Mặn Đốm Nâu | 189 | 23 | **3 hit** | 50 hit |
| B2 | Cá Đuối Cánh Lục | Cá Chình Điện Sọc Vàng | 416 | 45 | **3 hit** | 55 hit |
| B3 | Cá Kiếm Bích Hải | Cá Nhám Cát Đói Mồi | 890 | 88 | **3 hit** | 59 hit |
| B4 | Cá Đao Bão Tố | Cá Lồng Đèn Ma Quái | 1,921 | 171 | **3 hit** | 64 hit |
| B5 | Cá Mập Trắng Huyết Kim | Cá Chình Núi Lửa | 4,082 | 332 | **3 hit** | 68 hit |
| B6 | Megalodon Hắc Diệu | Quái Ngư Răng Kiếm Đen | 8,485 | 654 | **3 hit** | 71 hit |
| B7 | Thủy Hoàng Leviathan | Quái Thú Vực Thẳm Cổ | 17,655 | 1,299 | **3 hit** | 74 hit |

> - **Nhịp độ vui tay:** Đánh quái đơn cùng bậc chỉ mất **3 phát cắn**, nhưng gặp bầy đàn 5–9 con lao lại hoặc lao đầu vào Boss (HP gấp ~18–20× quái đơn) vẫn đòi hỏi kỹ năng cắn đuôi/thân và Dash né!
> - **Mục tiêu dài hạn (Kinh tế):** Lộ trình **Lv.1→100** cần tổng **`32,141,310 EXP`**; cường hóa full **6 ô lên 15★** tốn kỳ vọng **`~316.8M Vàng`** — tạo đường dài giữ chân người chơi 3–6 tháng mà không bị "tường chặn tiền" ở đầu game.

---

## 9. Kế Hoạch Phát Triển & Kiến Trúc Kỹ Thuật (PC, iOS, Android)

### 9.1. Đề xuất Tech Stack
| Hạng mục | Đề xuất số 1 (**Godot 4.x**) | Lựa chọn thay thế (**Unity**) |
|---|---|---|
| **Phù hợp game 2D/2.5D** | Rất nhẹ, build nhanh cho **Windows/iOS/Android**, miễn phí 100% không phí bản quyền doanh thu | Hệ sinh thái plugin/quảng cáo/IAP phong phú nhất, cộng đồng VN đông đảo |
| **Backend & Anti-Cheat** | **Firebase / Supabase** (hoặc Node.js + PostgreSQL + Redis): Lưu cloud save, đồng bộ đồng hồ Server cho **4 slot rương & 7 Boss respawn**, Async Leaderboard, Guild & Realtime Chat | Dùng chung kiến trúc Backend server-authoritative |
| **Bảo mật cốt lõi** | Mọi thao tác **Mở rương, Ghép đá, Đúc đồ, Cường hóa sao, Ghi nhận điểm BXH** đều tính RNG và xác thực trên Server (chống hack chỉnh giờ máy / sửa RAM vàng) | — |

### 9.2. Lộ trình triển khai 5 Giai đoạn (16–20 tuần ra mắt Soft Launch)

```mermaid
flowchart LR
    P1["Giai đoạn 1 (Tuần 1–3)\nCore Combat & Map Prototype"] --> P2["Giai đoạn 2 (Tuần 4–7)\nNhà Riêng, Rương, Trang Bị & Rèn"]
    P2 --> P3["Giai đoạn 3 (Tuần 8–12)\nFull 90 Cá, 7 Boss, Hầm Ngục & Auto"]
    P3 --> P4["Giai đoạn 4 (Tuần 13–16)\nBackend: BXH, Chat, Bang Hội, Sự Kiện"]
    P4 --> P5["Giai đoạn 5 (Tuần 17–20)\nTối ưu PC/iOS/Android, Test Beta & Launch"]
```

| Giai đoạn | Hạng mục chính | Tiêu chí hoàn thành (Milestone) |
|---|---|---|
| **1. Core Prototype** *(Tuần 1–3)* | Di chuyển 360° (Chuột/WASD & Joystick), Dash, **Hitbox đầu vs thân/đuôi**, bơi bầy đàn Boids, map cuộn chunked (tối ưu bộ nhớ cho `12,000 × 4,000m`), HUD điểm/máu/độ sâu. | Chơi thử mượt **60 FPS** trên điện thoại tầm trung; cảm giác cắn đuôi/đối đầu rõ ràng. |
| **2. Meta RPG & UI Nhà** *(Tuần 4–7)* | Giao diện Nhà đúng bố cục (trái: 4 rương, phải: cá + CHIẾN, trên: Menu), cơ sở dữ liệu `game_data.json`, 6 ô trang bị, **10→1 đá, 50 đá đúc set, 15★ mốc an toàn 3/6/9/12**. | Vòng lặp Đánh → Rương → Mở → Đúc → Nâng sao chạy trơn tru 100%. |
| **3. Content Scale** *(Tuần 8–12)* | Art & animation cho **50 cá sở hữu + 40 cá quái + 7 Boss Rương + 5 Boss Ẩn**, 7 vùng sinh thái, 120 Sao Biển, nút **Auto-Battle có bảng tùy chỉnh**. | Toàn bộ nội dung phụ lục được nạp qua dữ liệu data-driven; không trùng lặp loài. |
| **4. Social & Backend** *(Tuần 13–16)* | Đăng nhập Google/Apple/Guest, Cloud Save, Server Clock (rương & boss respawn), **Async Leaderboard**, Chat 4 kênh, Bang Hội, Nhiệm vụ, Thư, Bộ Sưu Tập, Danh Hiệu, Sự Kiện. | Xác thực RNG server-side; chịu tải tốt & chống chỉnh giờ thiết bị. |
| **5. Polish & Soft Launch** *(Tuần 17–20)* | Cân bằng telemetry thực tế, kiểm thử iOS (TestFlight), Android (Google Play Internal), PC (Steam/Desktop), âm thanh SFX/nhạc nền theo độ sâu, tối ưu pin & RAM. | Crash rate < 0.5%, FPS ổn định, sẵn sàng mở cửa Beta công khai. |

### 9.3. Quyết định thiết kế đã chốt (Baseline v1.0)
1. **Engine phát triển:** ✅ **Godot 4.x** (`d:\Fish\project.godot`, chạy đa nền tảng PC Windows/iOS/Android miễn phí bản quyền).
2. **Hình phạt khi chết dưới biển:** ✅ **Giữ 60% điểm cao nhất chuyến đi + giữ toàn bộ Vàng/EXP/Sao Biển đã nhặt, rơi Rương chưa rút về nhà**.
3. **Số slot mở rương song song:** ✅ **Mặc định mở 1 / 4 slot** tại nhà (có nút mở nhanh bằng Kim cương theo thời gian còn lại).
4. **Kinh tế đá & đúc trang bị:** ✅ **`50 Đá Bậc T = tự chọn 1/6 món thuộc Set Bậc T`** (kết hợp đá rơi trực tiếp từ rương bậc tương ứng & **tách đồ dư `5–10 đá/món`**: B1=5, B2=6, B3=7, B4=8, B5=9, B6=9, B7=10).

---

## PHỤ LỤC A — BẢNG THÔNG SỐ & NỘI TẠI ĐẦY ĐỦ 50 CÁ NGƯỜI CHƠI
| Mã | Bậc | Tên cá | Nhánh | HP | ATK | DEF | SPD | CRIT | DODGE | LUCK | PR | Nội tại | Mở khóa |
|---|:---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| `P0-01` | B0 | **Cá Hề Mầm Xanh** *(Amphiprion)* | Cân Bằng | 233 | 29 | 13 | 170 | 5% | 3% | 5% | 647 | **Khởi Đầu Bền Bỉ:** Tăng 10% EXP và 10% vàng nhận được khi ở độ sâu 0–150m; hồi 1% HP/giây khi không giao tranh 5s. | Mặc định tân thủ |
| `P1-01` | B1 | **Cá Cờ Bạc** *(Acanthopagrus)* | Cân Bằng | 513 | 63 | 28 | 184 | 6.4% | 4.1% | 7.5% | 957 | **Sóng Lướt Mượt:** Sau khi lao nhanh (Dash), tăng 10% phòng thủ trong 2.5s. | 4,000 Vàng |
| `P1-02` | B1 | **Cá Nhồng Răng Kim** *(Sphyraena Jr.)* | Cuồng Chiến | 436 | 76 | 23 | 186 | 8.9% | 4.1% | 7.5% | 1,020 | **Cắn Trộm Chớp Nhoáng:** Đòn cắn đầu tiên vào mỗi mục tiêu gây thêm 18% sát thương. | 4,000 Vàng |
| `P1-03` | B1 | **Cá Đĩa Đá Vôi** *(Chaetodon Armor)* | Thiết Giáp | 639 | 51 | 35 | 173 | 6.4% | 4.1% | 7.5% | 963 | **Vảy San Hô:** Giảm 12% sát thương nhận vào khi đối đầu trực diện (đầu vs đầu). | 4,000 Vàng |
| `P1-04` | B1 | **Cá Chuồn Gió Xanh** *(Exocoetus)* | Thích Khách | 407 | 71 | 21 | 200 | 10.9% | 5.1% | 7.5% | 1,088 | **Bứt Tốc Lướt Sóng:** Tăng 15% tốc độ bơi và +6% chí mạng khi HP trên 70%. | 4,000 Vàng |
| `P1-05` | B1 | **Cá Bướm Sương Mù** *(Forcipiger)* | Ảo Ảnh | 436 | 59 | 24 | 198 | 7.4% | 9.1% | 7.5% | 1,100 | **Vũ Điệu Rạn Đá:** +8% tỉ lệ né đòn; mỗi lần né thành công hồi ngay 3% HP tối đa. | 4,000 Vàng |
| `P1-06` | B1 | **Cá Koi Bạc Phát Tài** *(Cyprinus Gem)* | Tài Lộc | 465 | 58 | 25 | 189 | 7.4% | 5.6% | 15.5% | 1,142 | **Mũi Đánh Hơi Báu:** +15% tỉ lệ nhặt sao biển hiếm và +12% vàng rơi từ cá thường. | 4,000 Vàng |
| `P1-07` | B1 | **Cá Mập Rạn Nhỏ** *(Triaenodon Pup)* | Thủ Lĩnh | 552 | 69 | 30 | 191 | 8.9% | 6.1% | 11.5% | 1,182 | **Bản Năng Săn Mồi:** Khi tiêu diệt 1 con cá, tăng 4% công trong 6s (cộng dồn tối đa 5 tầng). | 120 Kim Cương |
| `P2-01` | B2 | **Cá Đuối Cánh Lục** *(Dasyatis Viridis)* | Cân Bằng | 1,049 | 129 | 57 | 198 | 7.8% | 5.2% | 10% | 1,440 | **Lướt Đáy Tĩnh Lặng:** Giảm 30% khoảng cách bị cá quái phát hiện và tự động tấn công. | 18,000 Vàng |
| `P2-02` | B2 | **Cá Vược Mỏ Cưa** *(Lates Serrata)* | Cuồng Chiến | 891 | 156 | 48 | 200 | 10.3% | 5.2% | 10% | 1,508 | **Xé Toạc Vây Đuôi:** Cắn vào thân/đuôi địch gây thêm chảy máu 4% ATK/giây trong 4s. | 18,000 Vàng |
| `P2-03` | B2 | **Cá Rùa Giáp Đồng** *(Ostracion Bronze)* | Thiết Giáp | 1,307 | 103 | 72 | 187 | 7.8% | 5.2% | 10% | 1,464 | **Mai Đồng Phản Chấn:** Khi đối đầu trực diện, phản lại 18% sát thương đã nhận. | 18,000 Vàng |
| `P2-04` | B2 | **Cá Thu Lưỡi Kiếm** *(Scomberomorus)* | Thích Khách | 832 | 145 | 43 | 214 | 12.3% | 6.2% | 10% | 1,546 | **Xuyên Sóng Cao Tốc:** Giảm 15% hồi chiêu Dash; cú cắn trong lúc Dash chắc chắn chí mạng (hồi 10s). | 18,000 Vàng |
| `P2-05` | B2 | **Cá Nóc Bóng Ma** *(Arothron Mist)* | Ảo Ảnh | 891 | 120 | 50 | 212 | 8.8% | 10.2% | 10% | 1,545 | **Phồng Gai Tẩu Thoát:** Khi HP dưới 35%, tự kích hoạt tăng +20% né trong 3s (hồi 25s). | 18,000 Vàng |
| `P2-06` | B2 | **Cá Bảy Màu Ngọc Bích** *(Symphysodon Jade)* | Tài Lộc | 950 | 118 | 52 | 203 | 8.8% | 6.7% | 18% | 1,594 | **Lộc Biển Dồi Dào:** +18% điểm số thưởng thêm và +10% cơ hội rớt thêm 1 viên đá khi mở rương. | 18,000 Vàng |
| `P2-07` | B2 | **Cá Mập Mũi Nhọn Lam** *(Rhizoprionodon)* | Thủ Lĩnh | 1,129 | 141 | 60 | 205 | 10.3% | 7.2% | 14% | 1,691 | **Hàm Răng Khát Máu:** Hút 5% sát thương gây ra thành HP; tăng 10% công với cá bậc thấp hơn. | 320 Kim Cương |
| `P3-01` | B3 | **Cá Kiếm Bích Hải** *(Xiphias Azure)* | Cân Bằng | 2,099 | 257 | 114 | 212 | 9.2% | 6.3% | 12.5% | 2,264 | **Mũi Lao Bền Bỉ:** Mỗi 4 đòn cắn tích lực phóng 1 cú đâm tầm xa gây 140% ATK. | 65,000 Vàng |
| `P3-02` | B3 | **Cá Mú Răng Sắt** *(Epinephelus Iron)* | Cuồng Chiến | 1,782 | 312 | 95 | 214 | 11.7% | 6.3% | 12.5% | 2,335 | **Nhai Nát Giáp:** Đòn cắn bỏ qua 18% phòng thủ mục tiêu; +12% sát thương lên Boss. | 65,000 Vàng |
| `P3-03` | B3 | **Cá Thờn Bơn Thành Lũy** *(Scophthalmus Wall)* | Thiết Giáp | 2,614 | 207 | 145 | 201 | 9.2% | 6.3% | 12.5% | 2,331 | **Pháo Đài Tầng Sâu:** Tăng 20% phòng thủ khi có từ 3 kẻ địch trở lên quay lại tấn công. | 65,000 Vàng |
| `P3-04` | B3 | **Cá Ngừ Tia Chớp** *(Thunnus Bolt)* | Thích Khách | 1,663 | 290 | 86 | 228 | 13.7% | 7.3% | 12.5% | 2,323 | **Nhịp Tim Cực Đại:** Tốc độ bơi tăng dần đến +25% khi duy trì truy đuổi; +8% chí mạng. | 65,000 Vàng |
| `P3-05` | B3 | **Cá Chim Bạc Ảo Ảnh** *(Pampus Mirage)* | Ảo Ảnh | 1,782 | 239 | 99 | 226 | 10.2% | 11.3% | 12.5% | 2,289 | **Bóng Nước Phân Thân:** Mỗi 12s tự tạo lớp màng nước chặn hoàn toàn 1 đòn cắn đầu vs đầu. | 65,000 Vàng |
| `P3-06` | B3 | **Cá Đèn Ngọc Lục** *(Chauliodus Luck)* | Tài Lộc | 1,901 | 237 | 104 | 217 | 10.2% | 7.8% | 20.5% | 2,360 | **Hải Đèn Dẫn Lối:** Tự đánh dấu hầm ngục/rương ẩn rộng hơn +35%; +15% may mắn rơi rương. | 65,000 Vàng |
| `P3-07` | B3 | **Cá Mập Đầu Búa Xanh** *(Sphyrna Cobalt)* | Thủ Lĩnh | 2,257 | 282 | 121 | 219 | 11.7% | 8.3% | 16.5% | 2,574 | **Cảm Biến Sóng Âm:** Phát hiện sớm vị trí Boss còn sống; gây +15% sát thương lên cá đi theo bầy. | 680 Kim Cương |
| `P4-01` | B4 | **Cá Đao Bão Tố** *(Pristis Tempest)* | Cân Bằng | 4,198 | 514 | 229 | 226 | 10.6% | 7.4% | 15% | 3,790 | **Cơn Lốc Răng Cưa:** Đòn cắn tạo sóng quét rộng, gây 35% sát thương lan sang cá gần bên. | 220,000 Vàng |
| `P4-02` | B4 | **Cá Mập Hổ Tử Tinh** *(Galeocerdo Amethyst)* | Cuồng Chiến | 3,564 | 625 | 190 | 228 | 13.1% | 7.4% | 15% | 3,870 | **Cuồng Nộ Đẫm Máu:** Mỗi 10% HP mất đi tăng 5% công và 2% hút máu (tối đa +35% công). | 220,000 Vàng |
| `P4-03` | B4 | **Cá Tầm Cổ Giáp** *(Acipenser Bastion)* | Thiết Giáp | 5,227 | 413 | 289 | 215 | 10.6% | 7.4% | 15% | 3,929 | **Lớp Giáp Nguyên Thủy:** Giảm 16% sát thương chí mạng nhận vào; +200 DEF khi ở độ sâu >1,000m. | 220,000 Vàng |
| `P4-04` | B4 | **Cá Cờ Buồm Tím** *(Istiophorus Violet)* | Thích Khách | 3,326 | 580 | 173 | 242 | 15.1% | 8.4% | 15% | 3,754 | **Lưỡi Dao Tốc Biến:** Tăng 30% sát thương khi cắn vào thân/đuôi; hạ địch hồi 40% thể lực Dash. | 220,000 Vàng |
| `P4-05` | B4 | **Cá Mập Bóng Đêm** *(Carcharhinus Umbra)* | Ảo Ảnh | 3,564 | 479 | 199 | 240 | 11.6% | 12.4% | 15% | 3,662 | **Ẩn Mình Vực Sâu:** Độ né tăng thêm 10% trong vùng tối; khi né thành công tăng 25% sát thương đòn kế. | 220,000 Vàng |
| `P4-06` | B4 | **Cá Thần Tài San Hô** *(Holacanthus Fortune)* | Tài Lộc | 3,802 | 474 | 207 | 231 | 11.6% | 8.9% | 23% | 3,761 | **Vòng Quay Hoàng Đạo:** +25% vàng và +18% điểm toàn map; giảm 10% phí đá khi đúc trang bị ở lò rèn. | 220,000 Vàng |
| `P4-07` | B4 | **Cá Mập Bò Lôi Điện** *(Carcharhinus Volt)* | Thủ Lĩnh | 4,514 | 564 | 242 | 233 | 13.1% | 9.4% | 19% | 4,212 | **Sốc Điện Tê Liệt:** Cứ 6s phóng tia sét từ đầu gây 110% ATK và làm chậm địch 25% trong 2s. | 1,250 Kim Cương |
| `P5-01` | B5 | **Cá Mập Trắng Huyết Kim** *(Carcharodon Aurelia)* | Cân Bằng | 8,395 | 1,028 | 458 | 240 | 12% | 8.5% | 17.5% | 6,714 | **Huyết Mạch Bá Chủ:** Khi hạ cá bậc 4 trở lên, hồi 12% HP và nhận lá chắn 10% HP tối đa trong 4s. | 750,000 Vàng |
| `P5-02` | B5 | **Cá Chình Rồng Đỏ** *(Gymnothorax Draco)* | Cuồng Chiến | 7,128 | 1,250 | 380 | 242 | 14.5% | 8.5% | 17.5% | 6,811 | **Nọc Hỏa Phá Giáp:** Mỗi cú cắn cộng dồn thiêu đốt 5% ATK/s (tối đa 5 tầng) và giảm 15% phòng thủ địch. | 750,000 Vàng |
| `P5-03` | B5 | **Cá Voi Sát Thủ Giáp Vàng** *(Orcinus Aegis)* | Thiết Giáp | 10,454 | 827 | 579 | 229 | 12% | 8.5% | 17.5% | 7,010 | **Bức Tường Sóng Thần:** Miễn nhiễm sát thương trực diện 1 lần mỗi 8s; chuyển 8% DEF thành ATK cộng thêm. | 750,000 Vàng |
| `P5-04` | B5 | **Cá Mập Mako Siêu Thanh** *(Isurus Mach)* | Thích Khách | 6,653 | 1,159 | 346 | 256 | 16.5% | 9.5% | 17.5% | 6,485 | **Ám Sát Xuyên Không:** Tăng 22% tốc độ bơi cơ bản; cú cắn vào đuôi địch có 30% tỉ lệ gây x2.2 sát thương. | 750,000 Vàng |
| `P5-05` | B5 | **Cá Đuối Ánh Trăng** *(Manta Luna)* | Ảo Ảnh | 7,128 | 958 | 397 | 254 | 13% | 13.5% | 17.5% | 6,276 | **Đôi Cánh Huyền Ảo:** +12% né đòn cố định; sau 3 đòn trúng liên tiếp tự lướt lùi và vô địch 1s. | 750,000 Vàng |
| `P5-06` | B5 | **Cá Kỳ Lân Biển Châu Báu** *(Monodon Midas)* | Tài Lộc | 7,603 | 948 | 415 | 245 | 13% | 10% | 25.5% | 6,443 | **Sừng Vàng Triệu Phú:** +22% may mắn rớt rương bậc cao và +25% xác suất x2 sao biển nhặt được. | 750,000 Vàng |
| `P5-07` | B5 | **Cá Mập Yêu Tinh Thép** *(Mitsukurina Forge)* | Thủ Lĩnh | 9,029 | 1,129 | 484 | 247 | 14.5% | 10.5% | 21.5% | 7,364 | **Hàm Bật Tự Động:** Tăng 25% tầm cắn; đòn cắn hồi 1% thể lực Dash và có 20% choáng địch 0.8s. | 2,200 Kim Cương |
| `P6-01` | B6 | **Megalodon Hắc Diệu** *(Otodus Obsidian)* | Cân Bằng | 16,790 | 2,056 | 916 | 254 | 13.4% | 9.6% | 20% | 12,436 | **Áp Chế Đại Dương:** Mọi cá quái thấp hơn 2 bậc giảm 20% sát thương khi đụng độ trực diện. | 2,400,000 Vàng |
| `P6-02` | B6 | **Cá Mập Dung Nham** *(Somniosus Magma)* | Cuồng Chiến | 14,256 | 2,500 | 760 | 256 | 15.9% | 9.6% | 20% | 12,569 | **Trái Tim Núi Lửa:** Khi máu dưới 50%, vào trạng thái Bạo Viêm: +30% công, +20% tốc đánh. | 2,400,000 Vàng |
| `P6-03` | B6 | **Rùa Thủy Tinh Cổ Đại** *(Archelon Crystal)* | Thiết Giáp | 20,909 | 1,653 | 1,158 | 243 | 13.4% | 9.6% | 20% | 13,039 | **Bất Hoại Vạn Niên:** Khi nhận đòn chí tử, giữ lại 1 HP, bất tử 2.5s và hồi 25% HP (hồi 120s). | 2,400,000 Vàng |
| `P6-04` | B6 | **Cá Kiếm Bóng Tối Vực Sâu** *(Makaira Eclipse)* | Thích Khách | 13,306 | 2,318 | 691 | 270 | 17.9% | 10.6% | 20% | 11,822 | **Nhát Chém Nhật Thực:** Bỏ qua 25% giáp; nếu hạ mục tiêu bằng chí mạng, đặt lại hồi chiêu Dash. | 2,400,000 Vàng |
| `P6-05` | B6 | **Sứa Mập Vô Hình** *(Pelagia Phantom)* | Ảo Ảnh | 14,256 | 1,915 | 795 | 268 | 14.4% | 14.6% | 20% | 11,381 | **Cơ Thể Pha Lê:** Né thành công thả luồng độc làm mù địch 1.5s và gây 90% ATK. | 2,400,000 Vàng |
| `P6-06` | B6 | **Cá Rồng Vực Vàng** *(Scleropages Abyss)* | Tài Lộc | 15,206 | 1,895 | 829 | 259 | 14.4% | 11.1% | 28% | 11,673 | **Bùa Hộ Vận Cổ:** +35% vàng, +30% điểm số; mở rương khi chọn cá này tăng +12% đá bậc cao. | 2,400,000 Vàng |
| `P6-07` | B6 | **Cá Mập Hắc Long** *(Dunkleosteus Void)* | Thủ Lĩnh | 18,058 | 2,258 | 968 | 261 | 15.9% | 11.6% | 24% | 13,541 | **Hàm Sắt Huyền Thoại:** Hàm bọc thép: ngay cả khi va chạm trực diện, bạn CHỈ nhận 40% sát thương thường. | 3,800 Kim Cương |
| `P7-01` | B7 | **Thủy Hoàng Leviathan** *(Leviathan Rex)* | Cân Bằng | 33,814 | 4,141 | 1,844 | 268 | 14.8% | 10.7% | 22.5% | 23,909 | **Uy Quyền Tối Thượng:** Mỗi giây giao tranh tích 2% ATK/DEF/SPD (tối đa 20%); hồi 2% HP mỗi lần cắn. | 7,500,000 Vàng |
| `P7-02` | B7 | **Thần Mập Hỏa Ngục** *(Carcharodon Ignis)* | Cuồng Chiến | 28,710 | 5,034 | 1,531 | 270 | 17.3% | 10.7% | 22.5% | 24,115 | **Hơi Thở Diệt Thế:** Đòn cắn gây thêm sát thương chuẩn = 3.5% HP tối đa địch (tối đa 2× ATK với Boss). | 7,500,000 Vàng |
| `P7-03` | B7 | **Huyền Vũ Biển Sâu** *(Aspidochelone God)* | Thiết Giáp | 42,108 | 3,329 | 2,332 | 257 | 14.8% | 10.7% | 22.5% | 25,138 | **Thành Lũy Vĩnh Hằng:** Tự sinh lá chắn = 25% HP tối đa mỗi 20s; phản 30% sát thương khi đụng trực diện. | 7,500,000 Vàng |
| `P7-04` | B7 | **Lôi Thần Cá Kiếm** *(Fulmen Xiphias)* | Thích Khách | 26,796 | 4,669 | 1,392 | 284 | 19.3% | 11.7% | 22.5% | 22,521 | **Tia Chớp Vô Ảnh:** Đòn cắn có 25% phóng chuỗi sét 3 mục tiêu gây 180% ATK; +15% chí mạng. | 7,500,000 Vàng |
| `P7-05` | B7 | **Ảo Ảnh Hải Vương** *(Mirage Poseidon)* | Ảo Ảnh | 28,710 | 3,857 | 1,601 | 282 | 15.8% | 15.7% | 22.5% | 21,604 | **Hư Không Bất Diệt:** +16% né đòn vượt giới hạn; sau khi né, cú cắn kế x2.5 sát thương và hồi 5% HP. | 7,500,000 Vàng |
| `P7-06` | B7 | **Thiên Lộc Tinh Hải** *(Astral Midas)* | Tài Lộc | 30,624 | 3,816 | 1,670 | 273 | 15.8% | 12.2% | 30.5% | 22,155 | **Mưa Báu Vật:** +45% điểm số, +45% vàng, +30% may mắn rương ẩn; x2 điểm thưởng khi rút về an toàn. | 7,500,000 Vàng |
| `P7-07` | B7 | **Chúa Tể Vực Thẳm Kronos** *(Kronosaurus Prime)* | Thủ Lĩnh | 36,366 | 4,547 | 1,949 | 275 | 17.3% | 12.7% | 26.5% | 25,935 | **Vòng Lặp Thời Gian:** Mạnh nhất game: hoàn trả 20% hồi chiêu nội tại & +15% toàn chỉ số ở độ sâu >2,500m. | 6,000 Kim Cương / Sự Kiện |

---

## PHỤ LỤC B — BẢNG THÔNG SỐ ĐẦY ĐỦ 40 CÁ QUÁI BIỂN
| Mã | Bậc | Tên cá quái | Tập tính | Độ sâu | Tự tấn công | HP | ATK | DEF | Điểm | Vàng | EXP | Đặc tính |
|---|:---:|---|---|---|:---:|---:|---:|---:|---:|---:|---:|---|
| `M0-01` | B0 | **Cá Cơm Gai Nhỏ** | Đơn lẻ | 0–150m | Không | 169 | 20 | 8 | 25 | 12 | 15 | Nhút nhát, chạy trốn khi mất 30% HP. |
| `M0-02` | B0 | **Cá Trích Bạc Đàn** | Bầy đàn (6–10) | 0–150m | Không | 82 | 12 | 5 | 18 | 8 | 10 | Cắn 1 con là cả đàn đồng loạt quay lại cắn trả! |
| `M0-03` | B0 | **Cá Bống Bùn Rạn** | Đơn lẻ | 0–150m | Không | 191 | 20 | 8 | 30 | 12 | 15 | Ẩn nấp dưới cát, phản công yếu khi bị đụng. |
| `M0-04` | B0 | **Cá Lòng Tong Ánh Đỏ** | Bầy đàn (5–8) | 0–150m | Không | 92 | 12 | 5 | 22 | 8 | 10 | Bơi nhanh theo bầy, rớt vàng đều. |
| `M0-05` | B0 | **Tôm Tít Gai Nhỏ** | Đơn lẻ | 0–150m | Có (random) | 225 | 23 | 8 | 38 | 12 | 15 | Hung hăng ngẫu nhiên 20%, hay cắn trộm người chơi. |
| `M1-01` | B1 | **Cá Chép Biển Răng Chì** | Bầy đàn (4–6) | 100–400m | Không | 219 | 26 | 11 | 65 | 27 | 28 | Phản công tập thể nếu đồng loại bị tấn công. |
| `M1-02` | B1 | **Cá Lóc Mặn Đốm Nâu** | Đơn lẻ | 100–400m | Có (random) | 467 | 51 | 18 | 91 | 41 | 44 | Chủ động tấn công 30%, tăng tốc ngắn khi rượt. |
| `M1-03` | B1 | **Cá Sấu Mõm Ngắn Đá** | Đơn lẻ | 100–400m | Có (random) | 562 | 51 | 18 | 117 | 41 | 44 | Giáp khá, hung dữ ngẫu nhiên 40%. |
| `M1-04` | B1 | **Cá Chim Đen Độc Tố** | Bầy đàn (4–7) | 100–400m | Không | 248 | 26 | 11 | 78 | 27 | 28 | Độc nhẹ 3s khi cắn trúng đầu người chơi. |
| `M1-05` | B1 | **Cua Nhện Rạn San Hô** | Đơn lẻ | 100–400m | Không | 515 | 44 | 18 | 104 | 41 | 44 | Bò sát đáy biển, hay canh giữ sao biển. |
| `M2-01` | B2 | **Cá Piranha Răng Lửa** | Bầy đàn (5–9) | 350–750m | Có (random) | 506 | 62 | 22 | 203 | 76 | 70 | Đàn cực hung hăng (45% tự lao vào), cắn rất rát. |
| `M2-02` | B2 | **Cá Chình Điện Sọc Vàng** | Đơn lẻ | 350–750m | Có (random) | 1,052 | 104 | 38 | 270 | 118 | 107 | Phóng điện làm chậm 15% khi va chạm trực diện. |
| `M2-03` | B2 | **Cá Mập Mèo Gai Lưng** | Đơn lẻ | 350–750m | Không | 955 | 89 | 38 | 237 | 118 | 107 | Sức phòng thủ cao hơn quái thường cùng bậc. |
| `M2-04` | B2 | **Cá Đá Độc Địa Trung Hải** | Đơn lẻ | 350–750m | Không | 1,247 | 89 | 38 | 338 | 118 | 107 | Giả dạng đá, bất động đến khi bị chạm mới phản công. |
| `M2-05` | B2 | **Bạch Tuộc Mực Đen** | Đơn lẻ | 350–750m | Không | 1,150 | 89 | 38 | 304 | 118 | 107 | Phun mực mờ màn hình 2s khi máu dưới 50%. |
| `M3-01` | B3 | **Cá Nhám Cát Đói Mồi** | Đơn lẻ | 700–1,200m | Có (random) | 2,105 | 208 | 76 | 703 | 310 | 241 | Tuần tra quanh xác tàu, 50% chủ động truy kích. |
| `M3-02` | B3 | **Cá Mú Quỷ Sọc Tím** | Đơn lẻ | 700–1,200m | Không | 2,300 | 179 | 76 | 791 | 310 | 241 | Máu trâu, hồi 2% HP nếu người chơi buông tha 4s. |
| `M3-03` | B3 | **Sứa Hộp Ánh Lam** | Bầy đàn (3–5) | 700–1,200m | Có (random) | 1,059 | 123 | 45 | 562 | 202 | 157 | Gây tê nhẹ khi cắn trực diện; nên né hoặc cắn rìa. |
| `M3-04` | B3 | **Cá Hố Bạc Sắc Lẹm** | Bầy đàn (4–6) | 700–1,200m | Không | 1,128 | 105 | 45 | 615 | 202 | 157 | Bơi hình sin rất nhanh, lao lại đồng loạt khi bị đánh. |
| `M3-05` | B3 | **Mực Ống Gai Sắt** | Đơn lẻ | 700–1,200m | Có (random) | 2,183 | 208 | 76 | 738 | 310 | 241 | Giữ rương ẩn nhỏ ở khu vực xác tàu chìm. |
| `M4-01` | B4 | **Cá Lồng Đèn Ma Quái** | Đơn lẻ | 1,150–1,750m | Có (random) | 4,600 | 417 | 151 | 2,056 | 777 | 516 | Dụ người chơi bằng ánh sáng sao biển giả. |
| `M4-02` | B4 | **Cá Nọc Đỏ Hẻm Vực** | Bầy đàn (3–6) | 1,150–1,750m | Có (random) | 2,394 | 246 | 89 | 1,737 | 505 | 335 | Cắn trả tập thể cực gắt; rớt nhiều vàng và điểm. |
| `M4-03` | B4 | **Cá Đuối Gai Độc Đêm** | Đơn lẻ | 1,150–1,750m | Không | 4,834 | 357 | 151 | 2,193 | 777 | 516 | Đuôi gai bắn độc ngược; cần căn góc thân để cắn. |
| `M4-04` | B4 | **Cá Mập Miền Tối Mắt Đỏ** | Đơn lẻ | 1,150–1,750m | Có (random) | 4,600 | 417 | 151 | 2,056 | 777 | 516 | Chủ động săn người chơi trong vùng chạng vạng (65%). |
| `M4-05` | B4 | **Bọ Cạp Biển Khổng Lồ** | Đơn lẻ | 1,150–1,750m | Không | 5,379 | 357 | 151 | 2,513 | 777 | 516 | Giáp dày đặc, thường lang thang trước cửa hầm ngục. |
| `M5-01` | B5 | **Cá Chình Núi Lửa** | Đơn lẻ | 1,700–2,350m | Có (random) | 9,200 | 833 | 302 | 5,347 | 1,883 | 1,067 | Bơi quanh mạch nhiệt, gây bỏng khi đối đầu. |
| `M5-02` | B5 | **Cá Rồng Đen Sâu Thẳm** | Đơn lẻ | 1,700–2,350m | Có (random) | 10,291 | 833 | 302 | 6,178 | 1,883 | 1,067 | Đòn cắn có 20% chí mạng; rớt đá bậc cao tốt. |
| `M5-03` | B5 | **Sứa Mắt Lửa Bầy Đàn** | Bầy đàn (3–5) | 1,700–2,350m | Có (random) | 4,604 | 492 | 179 | 4,277 | 1,224 | 693 | Hợp kích nhanh, nguy hiểm nếu để Auto đánh bầy. |
| `M5-04` | B5 | **Tôm Hùm Giáp Magma** | Đơn lẻ | 1,700–2,350m | Không | 11,538 | 714 | 302 | 7,129 | 1,883 | 1,067 | Vỏ siêu cứng, khuyên dùng set Xuyên Giáp. |
| `M5-05` | B5 | **Cá Mập Sọ Xương** | Đơn lẻ | 1,700–2,350m | Có (random) | 9,979 | 833 | 302 | 5,941 | 1,883 | 1,067 | Xuất hiện quanh xương khổng lồ, 75% tự tấn công. |
| `M6-01` | B6 | **Quái Ngư Răng Kiếm Đen** | Đơn lẻ | 2,300–3,000m | Có (random) | 21,518 | 1,667 | 605 | 16,990 | 4,453 | 2,154 | Tốc độ rượt đuổi rất cao, 80% chủ động săn. |
| `M6-02` | B6 | **Sâu Biển Dung Nham** | Đơn lẻ | 2,300–3,000m | Không | 23,701 | 1,429 | 605 | 19,153 | 4,453 | 2,154 | Thân dài 4 đốt, rất dễ cắn sườn/đuôi để farm điểm. |
| `M6-03` | B6 | **Cá Độc Tử Thần Bầy** | Bầy đàn (3–4) | 2,300–3,000m | Có (random) | 10,864 | 984 | 357 | 13,901 | 2,895 | 1,400 | Bầy tinh nhuệ vùng dung nham, điểm thưởng siêu cao. |
| `M6-04` | B6 | **Mực Khổng Lồ Áo Giáp** | Đơn lẻ | 2,300–3,000m | Có (random) | 22,453 | 1,667 | 605 | 17,917 | 4,453 | 2,154 | Tạo khói nước nóng che tầm nhìn khi mất nửa máu. |
| `M6-05` | B6 | **Cá Mập Dị Dạng Hắc Ám** | Đơn lẻ | 2,300–3,000m | Có (random) | 23,077 | 1,667 | 605 | 18,535 | 4,453 | 2,154 | Chỉ số gần bằng tiểu boss, rớt vàng cực nhiều. |
| `M7-01` | B7 | **Quái Thú Vực Thẳm Cổ** | Đơn lẻ | 2,900–3,800m | Có (random) | 49,614 | 3,357 | 1,218 | 52,207 | 10,346 | 4,273 | Trấn giữ lối vào hẻm vực cuối cùng. |
| `M7-02` | B7 | **Cổ Ngư Giáp Hắc Thiết** | Đơn lẻ | 2,900–3,800m | Không | 54,011 | 2,878 | 1,218 | 57,829 | 10,346 | 4,273 | Phòng thủ cao nhất trong toàn bộ cá quái thường. |
| `M7-03` | B7 | **Rồng Nước Đêm Bầy** | Bầy đàn (2–3) | 2,900–3,800m | Có (random) | 25,588 | 1,982 | 719 | 44,175 | 6,725 | 2,777 | 3 con hợp lại ngang 1 Boss bậc 6 — cực kỳ thử thách! |
| `M7-04` | B7 | **Quỷ Đèn Abyssal** | Đơn lẻ | 2,900–3,800m | Có (random) | 47,730 | 3,357 | 1,218 | 49,797 | 10,346 | 4,273 | Phóng xung sóng đẩy lùi khi đối đầu trực diện. |
| `M7-05` | B7 | **Thủy Quái Chân Gai Vô Danh** | Đơn lẻ | 2,900–3,800m | Có (random) | 52,755 | 3,357 | 1,218 | 56,223 | 10,346 | 4,273 | Rơi nhiều điểm số nhất trước khi đánh Boss Bậc 7. |

---

## PHỤ LỤC C — BẢNG THÔNG SỐ 28 SET TRANG BỊ (7 BẬC × 4 SET = 168 MÓN)
*(Chi tiết từng món trong đủ 168 món: xem [equipment_168_pieces.csv](file:///d:/Fish/design/equipment_168_pieces.csv) hoặc tab Trang Bị trong [design_board.html](file:///C:/Users/Quan%20le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/design_board.html).)*

| Mã | Bậc | Tên Set | Nhánh | PR Tổng | HP | ATK | DEF | SPD | CRIT | DODGE | LUCK | Hút máu | Xuyên giáp | Bonus 2 / 4 / 6 món |
|---|:---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `S1-1` | B1 | **Bộ Răng Cá Hổ** | Cuồng Sát | **900** | 610 | 145 | 28 | 30 | 6.8% | 0.6% | 1% | 1.5% | 1.7% | **2:** ATK +8%<br>**4:** Chí mạng +5% & ST Chí mạng +16%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 16% giáp & hút 5% HP sát thương gây ra |
| `S1-2` | B1 | **Bộ Vảy San Hô** | Hải Thuẫn | **900** | 1,472 | 45 | 110 | 30 | 0.8% | 1.9% | 1% | 1% | 0% | **2:** HP & DEF +8%<br>**4:** Giảm 13% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 12% HP tối đa; khi có khiên phản 13% sát thương nhận vào |
| `S1-3` | B1 | **Bộ Lướt Gió** | Phong Ảnh | **900** | 898 | 106 | 41 | 30 | 3.8% | 5.5% | 1% | 0% | 1.1% | **2:** SPD +7% & Né +4%<br>**4:** Cắn thân/đuôi địch +13% sát thương & giảm 16% hồi chiêu Dash<br>**6:** Né thành công tăng 5% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S1-4` | B1 | **Bộ Ngọc Bạc Biển** | Thiên Lộc | **900** | 906 | 83 | 57 | 30 | 2.3% | 1.9% | 9% | 0.5% | 0.6% | **2:** May mắn +13% & Vàng/Điểm +11%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +8% & +4% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 5% HP & tích cộng dồn +3% sát thương (tối đa +20%) |
| `S2-1` | B2 | **Bộ Cuồng Lang Biển** | Cuồng Sát | **1,850** | 1,389 | 326 | 62 | 44 | 10% | 1.3% | 2.1% | 3.2% | 3.5% | **2:** ATK +10%<br>**4:** Chí mạng +6% & ST Chí mạng +20%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 20% giáp & hút 6% HP sát thương gây ra |
| `S2-2` | B2 | **Bộ Mai Đồng Rạn** | Hải Thuẫn | **1,850** | 3,073 | 94 | 228 | 44 | 1.5% | 4% | 2.1% | 2.1% | 0% | **2:** HP & DEF +10%<br>**4:** Giảm 16% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 14% HP tối đa; khi có khiên phản 16% sát thương nhận vào |
| `S2-3` | B2 | **Bộ Tia Chớp Lam** | Phong Ảnh | **1,850** | 2,040 | 240 | 91 | 44 | 7.7% | 8% | 2.1% | 0% | 2.3% | **2:** SPD +9% & Né +5%<br>**4:** Cắn thân/đuôi địch +16% sát thương & giảm 20% hồi chiêu Dash<br>**6:** Né thành công tăng 6% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S2-4` | B2 | **Bộ Tài Lộc San Hô** | Thiên Lộc | **1,850** | 1,909 | 175 | 120 | 44 | 4.6% | 4% | 18% | 1.1% | 1.2% | **2:** May mắn +16% & Vàng/Điểm +14%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +10% & +5% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 6% HP & tích cộng dồn +4% sát thương (tối đa +24%) |
| `S3-1` | B3 | **Bộ Huyết Kiếm Hải** | Cuồng Sát | **3,700** | 2,998 | 708 | 135 | 58 | 13% | 2.6% | 4.1% | 6.2% | 6.9% | **2:** ATK +12%<br>**4:** Chí mạng +7% & ST Chí mạng +24%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 24% giáp & hút 7% HP sát thương gây ra |
| `S3-2` | B3 | **Bộ Thành Lũy Bích** | Hải Thuẫn | **3,700** | 6,215 | 190 | 462 | 58 | 3.1% | 7.9% | 4.1% | 4.2% | 0% | **2:** HP & DEF +12%<br>**4:** Giảm 19% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 16% HP tối đa; khi có khiên phản 19% sát thương nhận vào |
| `S3-3` | B3 | **Bộ Bóng Nước Bích** | Phong Ảnh | **3,700** | 4,474 | 526 | 200 | 58 | 13% | 10.5% | 4.1% | 0% | 4.6% | **2:** SPD +11% & Né +6%<br>**4:** Cắn thân/đuôi địch +19% sát thương & giảm 24% hồi chiêu Dash<br>**6:** Né thành công tăng 7% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S3-4` | B3 | **Bộ Hải Bảo Bích** | Thiên Lộc | **3,700** | 4,266 | 391 | 268 | 58 | 9.3% | 7.9% | 23% | 2.1% | 2.3% | **2:** May mắn +19% & Vàng/Điểm +17%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +12% & +6% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 7% HP & tích cộng dồn +4% sát thương (tối đa +28%) |
| `S4-1` | B4 | **Bộ Bạo Tẩu Tử Tinh** | Cuồng Sát | **7,400** | 6,581 | 1,550 | 295 | 72 | 16% | 5.3% | 8.2% | 7.6% | 11.8% | **2:** ATK +14%<br>**4:** Chí mạng +8% & ST Chí mạng +28%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 28% giáp & hút 8% HP sát thương gây ra |
| `S4-2` | B4 | **Bộ Giáp Cổ Tử Tinh** | Hải Thuẫn | **7,400** | 12,753 | 390 | 946 | 72 | 6.2% | 13% | 8.2% | 7.6% | 0% | **2:** HP & DEF +14%<br>**4:** Giảm 22% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 18% HP tối đa; khi có khiên phản 22% sát thương nhận vào |
| `S4-3` | B4 | **Bộ Ảo Ảnh Tử Tinh** | Phong Ảnh | **7,400** | 9,752 | 1,148 | 437 | 72 | 16% | 13% | 8.2% | 0% | 9.3% | **2:** SPD +13% & Né +7%<br>**4:** Cắn thân/đuôi địch +22% sát thương & giảm 28% hồi chiêu Dash<br>**6:** Né thành công tăng 8% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S4-4` | B4 | **Bộ Tinh Tú Tử Tinh** | Thiên Lộc | **7,400** | 9,364 | 859 | 589 | 72 | 16% | 13% | 28% | 4.2% | 4.6% | **2:** May mắn +22% & Vàng/Điểm +20%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +14% & +7% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 8% HP & tích cộng dồn +5% sát thương (tối đa +32%) |
| `S5-1` | B5 | **Bộ Viêm Long Huyết Kim** | Cuồng Sát | **14,800** | 14,138 | 3,334 | 635 | 86 | 19% | 10.6% | 16.4% | 9% | 14% | **2:** ATK +16%<br>**4:** Chí mạng +9% & ST Chí mạng +32%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 32% giáp & hút 9% HP sát thương gây ra |
| `S5-2` | B5 | **Bộ Bất Hoại Huyết Kim** | Hải Thuẫn | **14,800** | 26,655 | 815 | 1,979 | 86 | 12.3% | 15.5% | 16.4% | 9% | 0% | **2:** HP & DEF +16%<br>**4:** Giảm 25% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 20% HP tối đa; khi có khiên phản 25% sát thương nhận vào |
| `S5-3` | B5 | **Bộ Siêu Thanh Huyết Kim** | Phong Ảnh | **14,800** | 20,799 | 2,450 | 933 | 86 | 19% | 15.5% | 16.4% | 0% | 14% | **2:** SPD +15% & Né +8%<br>**4:** Cắn thân/đuôi địch +25% sát thương & giảm 32% hồi chiêu Dash<br>**6:** Né thành công tăng 9% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S5-4` | B5 | **Bộ Hoàng Kim Phú Quý** | Thiên Lộc | **14,800** | 20,495 | 1,878 | 1,288 | 86 | 19% | 15.5% | 33% | 8.5% | 9.3% | **2:** May mắn +25% & Vàng/Điểm +23%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +16% & +8% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 9% HP & tích cộng dồn +5% sát thương (tối đa +36%) |
| `S6-1` | B6 | **Bộ Diệt Thế Hắc Diệu** | Cuồng Sát | **29,600** | 29,600 | 6,977 | 1,329 | 100 | 22% | 18% | 32.9% | 10.4% | 16.2% | **2:** ATK +18%<br>**4:** Chí mạng +10% & ST Chí mạng +36%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 36% giáp & hút 10% HP sát thương gây ra |
| `S6-2` | B6 | **Bộ Pha Lê Hắc Diệu** | Hải Thuẫn | **29,600** | 54,867 | 1,677 | 4,072 | 100 | 22% | 18% | 32.9% | 10.4% | 0% | **2:** HP & DEF +18%<br>**4:** Giảm 28% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 22% HP tối đa; khi có khiên phản 28% sát thương nhận vào |
| `S6-3` | B6 | **Bộ Vô Ảnh Hắc Diệu** | Phong Ảnh | **29,600** | 43,495 | 5,127 | 1,953 | 100 | 22% | 18% | 32.9% | 0% | 16.2% | **2:** SPD +17% & Né +9%<br>**4:** Cắn thân/đuôi địch +28% sát thương & giảm 36% hồi chiêu Dash<br>**6:** Né thành công tăng 10% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S6-4` | B6 | **Bộ Thần Bảo Hắc Diệu** | Thiên Lộc | **29,600** | 43,642 | 4,001 | 2,744 | 100 | 22% | 18% | 38% | 10.4% | 16.2% | **2:** May mắn +28% & Vàng/Điểm +26%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +18% & +9% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 10% HP & tích cộng dồn +6% sát thương (tối đa +40%) |
| `S7-1` | B7 | **Bộ Vô Thượng Hỏa Ngục** | Cuồng Sát | **59,500** | 61,907 | 14,591 | 2,779 | 114 | 25% | 20.5% | 43% | 11.8% | 18.4% | **2:** ATK +20%<br>**4:** Chí mạng +11% & ST Chí mạng +40%<br>**6:** Mỗi 5 đòn cắn kích hoạt Cuồng Nộ: bỏ qua 40% giáp & hút 11% HP sát thương gây ra |
| `S7-2` | B7 | **Bộ Thần Thuẫn Huyền Vũ** | Hải Thuẫn | **59,500** | 113,763 | 3,476 | 8,442 | 114 | 25% | 20.5% | 43% | 11.8% | 0% | **2:** HP & DEF +20%<br>**4:** Giảm 31% sát thương khi đối đầu trực diện (đầu vs đầu)<br>**6:** Mỗi 15s tạo khiên = 24% HP tối đa; khi có khiên phản 31% sát thương nhận vào |
| `S7-3` | B7 | **Bộ Thần Phong Hải Vương** | Phong Ảnh | **59,500** | 90,420 | 10,656 | 4,059 | 114 | 25% | 20.5% | 43% | 0% | 18.4% | **2:** SPD +19% & Né +10%<br>**4:** Cắn thân/đuôi địch +31% sát thương & giảm 40% hồi chiêu Dash<br>**6:** Né thành công tăng 11% công & tốc độ trong 3s (tối đa 3 tầng) |
| `S7-4` | B7 | **Bộ Thiên Lộc Tinh Hải** | Thiên Lộc | **59,500** | 91,589 | 8,396 | 5,757 | 114 | 25% | 20.5% | 43% | 11.8% | 18.4% | **2:** May mắn +31% & Vàng/Điểm +29%<br>**4:** Tỉ lệ rớt đá/rương bậc cao +20% & +10% mọi chỉ số cơ bản<br>**6:** Nhặt Sao Biển hồi 11% HP & tích cộng dồn +6% sát thương (tối đa +44%) |

---

## PHỤ LỤC D — BẢNG EXP LÊN CẤP ĐẦY ĐỦ (LV.1 → LV.100)
Công thức: `EXP(Lv → Lv+1) = round((120 + 65·Lv + 18·Lv² + 0.55·Lv^3.15) / 10) × 10`.

| Lv | EXP lên cấp tiếp | EXP cộng dồn | +HP% | +ATK% | +DEF% | Mốc thưởng / Mở khóa |
|---:|---:|---:|---:|---:|---:|---|
| 1 | 200 | 0 | +0% | +0% | +0% | Khởi đầu với Cá Hề Mầm Xanh (B0) |
| 2 | 330 | 200 | +2.2% | +1.8% | +1.5% | |
| 3 | 490 | 530 | +4.4% | +3.6% | +3% | |
| 4 | 710 | 1,020 | +6.6% | +5.4% | +4.5% | |
| 5 | 980 | 1,730 | +8.8% | +7.2% | +6% | Mở khóa Rèn (Cường hóa sao & Đúc đá) |
| 6 | 1,310 | 2,710 | +11% | +9% | +7.5% | |
| 7 | 1,710 | 4,020 | +13.2% | +10.8% | +9% | |
| 8 | 2,180 | 5,730 | +15.4% | +12.6% | +10.5% | |
| 9 | 2,720 | 7,910 | +17.6% | +14.4% | +12% | |
| 10 | 3,350 | 10,630 | +19.8% | +16.2% | +13.5% | Mở khóa Bang Hội & Kênh Chat Thế Giới + 100 KC |
| 15 | 7,930 | 35,490 | +30.8% | +25.2% | +21% | Mở khóa Tự Đánh Nâng Cao (Auto-Battle v2) |
| 20 | 15,520 | 88,950 | +41.8% | +34.2% | +28.5% | Mở khóa Boss Ẩn Hầm Ngục + Rương B3 |
| 25 | 26,920 | 187,640 | +52.8% | +43.2% | +36% | |
| 30 | 43,000 | 352,370 | +63.8% | +52.2% | +43.5% | Mở khóa Sự Kiện Đỉnh Cao + Danh hiệu Thợ Săn Sâu |
| 35 | 64,640 | 608,260 | +74.8% | +61.2% | +51% | |
| 40 | 92,730 | 984,870 | +85.8% | +70.2% | +58.5% | 1 Rương B4 + 250 Kim Cương |
| 45 | 128,210 | 1,516,350 | +96.8% | +79.2% | +66% | |
| 50 | 172,000 | 2,241,450 | +107.8% | +88.2% | +73.5% | 1 Rương B5 + 400 Kim Cương + Danh hiệu Bậc Thầy Biển |
| 55 | 225,060 | 3,203,670 | +118.8% | +97.2% | +81% | |
| 60 | 288,370 | 4,451,300 | +129.8% | +106.2% | +88.5% | 1 Rương B5 + 500 Kim Cương |
| 65 | 362,910 | 6,037,540 | +140.8% | +115.2% | +96% | |
| 70 | 449,670 | 8,020,510 | +151.8% | +124.2% | +103.5% | 1 Rương B6 + 700 Kim Cương |
| 75 | 549,660 | 10,463,330 | +162.8% | +133.2% | +111% | |
| 80 | 663,890 | 13,434,170 | +173.8% | +142.2% | +118.5% | 1 Rương B6 + 900 Kim Cương |
| 85 | 793,400 | 17,006,330 | +184.8% | +151.2% | +126% | |
| 90 | 939,230 | 21,258,260 | +195.8% | +160.2% | +133.5% | 1 Rương B7 + 1,200 Kim Cương |
| 95 | 1,102,410 | 26,273,620 | +206.8% | +169.2% | +141% | |
| 100 | 0 | 32,141,310 | +217.8% | +178.2% | +148.5% | 2 Rương B7 + 3,000 Kim Cương + Danh hiệu Huyền Thoại Vực Thẳm |

> *Xem toàn bộ 100 dòng lẻ từng cấp Lv.1–Lv.100 tại [gdd_tables.md](file:///d:/Fish/design/gdd_tables.md) hoặc thanh trượt tra cứu nhanh trong [design_board.html](file:///C:/Users/Quan%20le/.gemini/antigravity/brain/49f80133-4e33-4c92-941c-8bfa3b2d5389/design_board.html).*
