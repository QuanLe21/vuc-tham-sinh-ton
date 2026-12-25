# Báo Cáo Kiểm Toán Cân Bằng Toán Học (`game_data.json`)

- **Tổng cá người chơi**: 50 (B0: 1, B1–B7: 7×7 = 49)
- **Tổng cá quái biển**: 40 (B0: 5, B1–B7: 7×5 = 35)
- **Kiểm tra trùng tên loài**: PASS (0 trùng → đúng 90 loài khác nhau)
- **Tổng set trang bị**: 28 (7 bậc × 4 set), **Tổng món**: 168
- **Cân bằng Power giữa 4 set cùng bậc**: PASS 100% (chênh lệch = 0)
- **Tổng vàng kỳ vọng 0★→15★ / 1 ô**: 52,803,956 Vàng
- **Tổng vàng kỳ vọng 0★→15★ / cả 6 ô**: 316,823,736 Vàng
- **Tổng EXP cộng dồn lên Lv.100**: 32,141,310 EXP

## 1. Kiểm tra cân bằng Lực Chiến (PR) giữa 4 Set cùng bậc
| Bậc | PR Min | PR Max | Chênh lệch | Khớp tuyệt đối? |
|---:|---:|---:|---:|:---:|
| Bậc 1 | 900 | 900 | 0 | ✅ YES |
| Bậc 2 | 1,850 | 1,850 | 0 | ✅ YES |
| Bậc 3 | 3,700 | 3,700 | 0 | ✅ YES |
| Bậc 4 | 7,400 | 7,400 | 0 | ✅ YES |
| Bậc 5 | 14,800 | 14,800 | 0 | ✅ YES |
| Bậc 6 | 29,600 | 29,600 | 0 | ✅ YES |
| Bậc 7 | 59,500 | 59,500 | 0 | ✅ YES |

## 2. Kiểm tra TTK (Cá Cân Bằng + Set cùng bậc đánh quái đơn cùng bậc)
| Bậc | Cá người chơi | Quái đại diện | DMG ta/cắn | DMG quái (đối đầu) | Số cắn hạ quái | Chịu được (đối đầu) |
|---:|---|---|---:|---:|---:|---:|
| B0 | Cá Hề Mầm Xanh | Cá Cơm Gai Nhỏ | 22 | 11 | 8 | 21 |
| B1 | Cá Cờ Bạc | Cá Lóc Mặn Đốm Nâu | 189 | 23 | 3 | 50 |
| B2 | Cá Đuối Cánh Lục | Cá Chình Điện Sọc Vàng | 416 | 45 | 3 | 55 |
| B3 | Cá Kiếm Bích Hải | Cá Nhám Cát Đói Mồi | 890 | 88 | 3 | 59 |
| B4 | Cá Đao Bão Tố | Cá Lồng Đèn Ma Quái | 1,921 | 171 | 3 | 64 |
| B5 | Cá Mập Trắng Huyết Kim | Cá Chình Núi Lửa | 4,082 | 332 | 3 | 68 |
| B6 | Megalodon Hắc Diệu | Quái Ngư Răng Kiếm Đen | 8,485 | 654 | 3 | 71 |
| B7 | Thủy Hoàng Leviathan | Quái Thú Vực Thẳm Cổ | 17,655 | 1,299 | 3 | 74 |

## 3. Cường hóa Sao 1★–15★ (Markov Chain chính xác)
| Sao | Tỉ lệ | Thất bại | An toàn | Vàng/lượt | Lượt TB (từ 0★) | Tổng vàng TB (từ 0★) | +% Chỉ số ô |
|---:|---:|---|:---:|---:|---:|---:|---:|
| 1★ | 100% | Giữ nguyên 0★ |  | 1,000 | 1 | 1,000 | +6% |
| 2★ | 95% | Rớt về 0★ |  | 2,000 | 2.1 | 3,158 | +12% |
| 3★ | 88% | Rớt về 1★ | 🔒 | 3,800 | 3.4 | 7,770 | +20% |
| 4★ | 78% | Giữ nguyên 3★ |  | 6,500 | 4.7 | 16,104 | +28% |
| 5★ | 68% | Rớt về 3★ |  | 10,000 | 6.7 | 34,731 | +37% |
| 6★ | 58% | Rớt về 4★ | 🔒 | 15,000 | 10 | 74,082 | +48% |
| 7★ | 50% | Giữ nguyên 6★ |  | 24,000 | 12 | 122,082 | +60% |
| 8★ | 44% | Rớt về 6★ |  | 38,000 | 16.8 | 269,537 | +73% |
| 9★ | 38% | Rớt về 7★ | 🔒 | 58,000 | 27.3 | 662,752 | +88% |
| 10★ | 34% | Giữ nguyên 9★ |  | 85,000 | 30.2 | 912,752 | +105% |
| 11★ | 30% | Rớt về 9★ |  | 125,000 | 40.4 | 1,912,752 | +124% |
| 12★ | 27% | Rớt về 10★ | 🔒 | 180,000 | 71.7 | 5,283,122 | +146% |
| 13★ | 24% | Giữ nguyên 12★ |  | 280,000 | 75.9 | 6,449,789 | +170% |
| 14★ | 20% | Rớt về 12★ |  | 420,000 | 97.5 | 13,216,456 | +198% |
| 15★ | 16% | Rớt về 13★ |  | 650,000 | 217.5 | 52,803,956 | +230% |