# Tài liệu yêu cầu (FRS)

Mỗi tính năng có một thư mục riêng, đặt tên kebab-case:

```
requirements/
├── _template/frs.md          # Mẫu để copy
└── checkout/
    ├── frs.md                # Bạn cung cấp (hoặc frs.pdf, frs.docx)
    └── analysis.md           # AI tạo, bạn trả lời câu hỏi và duyệt
specs/checkout-test-plan.md   # AI tạo, bạn duyệt
tests/pages/, tests/specs/    # AI tạo, bạn review
```

## Cách dùng

1. Tạo `requirements/<tính-năng>/` và đặt FRS vào đó. Chưa có FRS thì copy `_template/frs.md` rồi điền.
2. Điền `URL` và tài khoản test vào `.env`.
3. Trong Claude Code, gõ `/e2e-from-frs <tính-năng>`.
4. AI dừng lại hai lần để bạn duyệt. Duyệt xong, gõ lại đúng lệnh trên để chạy tiếp.

| Điểm dừng | File cần xem                           | Việc của bạn                                                            |
| --------- | -------------------------------------- | ----------------------------------------------------------------------- |
| 1         | `requirements/<tính-năng>/analysis.md` | Trả lời câu hỏi, đổi `Status: Draft` thành `Status: Approved`           |
| 2         | `specs/<tính-năng>-test-plan.md`       | Kiểm tra kết quả mong đợi, đổi `Status: Draft` thành `Status: Approved` |

## Lưu ý

- Không ghi mật khẩu, token hoặc dữ liệu khách hàng thật vào FRS. File trong thư mục này được commit cùng code.
- Khi FRS thay đổi, sửa `frs.md`, đổi `analysis.md` về `Status: Draft` rồi chạy lại lệnh.
