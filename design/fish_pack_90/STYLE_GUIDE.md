# Ocean Fish Asset Pack — 90 Unique Species Spec

## 1. Số lượng & Cấu trúc
- **Tổng cộng:** 90 loài cá hoàn toàn khác nhau (không trùng tên, loài, silhouette hay ID).
- **Cá Người Chơi (50 con):** Bậc 0 (1 con) + Bậc 1–7 (mỗi bậc 7 con). Mỗi con có chỉ số sức mạnh riêng biệt và 1 nội tại riêng.
- **Cá Quái Biển (40 con):** Bậc 0 (5 con) + Bậc 1–7 (mỗi bậc 5 con). Có hành vi AI, đặc tính riêng, EXP và Xu rơi riêng.

## 2. Quy chuẩn Hình ảnh (Style Guide)
- **Phong cách:** 2D chibi stylized cartoon, viền navy đậm đồng nhất (~3–4px ở size 256px), cel-shading 2–3 sắc độ rõ nét, không quá hồng/kim tuyến.
- **Hướng nhìn mặc định:** Cá Người Chơi quay **PHẢI** (`right`); Cá Quái Biển quay **TRÁI** (`left`) để phân biệt tức thì trong gameplay ngang.
- **Phân tách màu sắc:**
  - Cá Người Chơi: Tông biển sáng/ấm/noble (xanh ngọc, cam san hô, vàng đồng, lam điện, ngọc bích).
  - Cá Quái Biển: Tông tối/độc/vực thẳm (rêu đục, tím đậm, xám sắt, dung nham đen, đỏ thẫm).
- **Nền:** Transparent PNG (alpha channel sạch, padding ≥ 12% mỗi cạnh để tránh cắt tia/vây khi lướt hoặc phóng to).

## 3. Kích thước Canvas & Hitbox theo Bậc
| Bậc | Canvas (px) | Scale gợi ý | Hitbox bán kính (px) |
|---|---|---|---|
| 0 | 128 × 128 | 0.72 | 31 |
| 1 | 128 × 128 | 0.85 | 31 |
| 2 | 160 × 160 | 0.96 | 38 |
| 3 | 160 × 160 | 1.08 | 38 |
| 4 | 192 × 192 | 1.22 | 46 |
| 5 | 224 × 224 | 1.38 | 54 |
| 6 | 256 × 256 | 1.56 | 61 |
| 7 | 320 × 320 | 1.82 | 77 |

## 4. Trạng thái Animation (Spritesheet ngang)
| State | Số frame | FPS | Loop | Ghi chú |
|---|---|---|---|---|
| `idle` | 4 | 6 | Có | Nhún thân nhẹ, phe phẩy vây ngực/đuôi |
| `swim` | 6 | 10 | Có | Đuôi uốn chữ S rõ nét |
| `attack` | 4 | 14 | Không | Lấy đà 1f → lao/đớp 2f → thu về 1f |
| `hurt` | 2 | 10 | Không | Giật lùi + flash trắng nhẹ |
| `death` | 4 | 8 | Không | Ngửa bụng/mờ dần + bong bóng tan |

*Lưu ý khi triển khai Phaser 3.90 / TypeScript:* Đặt `anchor`/`origin` tại `(0.5, 0.5)`, nạp mảng `PLAYER_FISH` / `MONSTER_FISH` trực tiếp từ `fishTypes.ts` hoặc `fish_assets_90.json`.

## 5. Các tệp đi kèm trong gói
- `fish_assets_90.json`: Cơ sở dữ liệu JSON đầy đủ 90 con cá.
- `fishTypes.ts`: Interface TypeScript + mảng dữ liệu + helper lookup.
- `fish_assets_90.csv`: Bảng CSV UTF-8 BOM (mở tiếng Việt chuẩn trong Excel/Sheets).
- `fish_balance_90.xlsx`: Bảng Excel có Dashboard biểu đồ cân bằng chỉ số, định dạng màu theo bậc và tab Prompts.
- `prompts_90_fish.txt`: 90 prompt tiếng Anh tách dòng sẵn để gen hàng loạt PNG trong suốt đồng nhất style.
