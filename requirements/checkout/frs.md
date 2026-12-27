# FRS: Thanh toán (mẫu)

> Tài liệu mẫu để chạy thử quy trình, không phải yêu cầu chính thức của saucedemo.

- **Phiên bản / ngày:** 0.1 / 2026-12-27
- **Người xác nhận nghiệp vụ:** chưa có
- **Đường dẫn bắt đầu:** `/cart.html`

## 1. Mục tiêu

Khách đã đăng nhập đặt mua được các sản phẩm trong giỏ hàng.

## 2. Phạm vi

- **Có test:** giỏ hàng, nhập thông tin người nhận, xem lại đơn, hoàn tất đơn.
- **Không test:** đăng nhập, sắp xếp sản phẩm, cổng thanh toán thật.

## 3. Điều kiện ban đầu

Đã đăng nhập bằng tài khoản khách thường, giỏ hàng có ít nhất 1 sản phẩm.

## 4. Yêu cầu

| Mã     | Yêu cầu                                                       | Kết quả mong đợi                                                         | Ưu tiên    |
| ------ | ------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------- |
| REQ-01 | Đặt hàng với đủ thông tin người nhận                          | Hiện trang xác nhận đặt hàng thành công, giỏ hàng về 0                   | Smoke      |
| REQ-02 | Trang xem lại đơn hiện đúng sản phẩm, số lượng và giá đã chọn | Khớp với giỏ hàng                                                        | Smoke      |
| REQ-03 | Tổng tiền gồm tiền hàng và thuế                               | Tiền hàng bằng tổng giá sản phẩm, thuế 8%, tổng bằng tiền hàng cộng thuế | Smoke      |
| REQ-04 | Bỏ trống một trường bắt buộc                                  | Báo lỗi nêu tên trường bị thiếu, không sang bước tiếp theo               | Regression |
| REQ-05 | Hủy ở bước xem lại đơn                                        | Không tạo đơn, sản phẩm vẫn còn trong giỏ                                | Regression |
| REQ-06 | Không cho thanh toán khi giỏ hàng trống                       | Khách không vào được bước nhập thông tin                                 | Regression |
| REQ-07 | Khách nhận email xác nhận sau khi đặt hàng                    | Email có mã đơn hàng                                                     | Regression |

## 5. Quy tắc dữ liệu

| Trường          | Bắt buộc | Định dạng / giới hạn | Thông báo lỗi           |
| --------------- | -------- | -------------------- | ----------------------- |
| First Name      | Có       |                      | Nêu tên trường bị thiếu |
| Last Name       | Có       |                      | Nêu tên trường bị thiếu |
| Zip/Postal Code | Có       | Mã bưu chính hợp lệ  | Nêu tên trường bị thiếu |

## 6. Dữ liệu test

Tài khoản: `STANDARD_USER_NAME`, `TEST_USER_PASSWORD` trong `.env`. Người nhận: dữ liệu giả.

## 7. Chưa rõ

- Thuế làm tròn thế nào?
