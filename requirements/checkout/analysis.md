# Phân tích yêu cầu: Thanh toán

Status: Approved

_Người dùng duyệt qua chat ngày 2026-12-27, dùng các câu trả lời do AI gợi ý._

- **Nguồn:** `requirements/checkout/frs.md`, phiên bản 0.1 (2026-12-27)
- **URL test:** https://www.saucedemo.com (mặc định trong `playwright.config.ts`)

Để duyệt: trả lời các câu hỏi ở mục 3, rồi đổi dòng trên thành `Status: Approved`. Câu nào để trống thì phần liên quan sẽ bị chặn, chưa viết test.

## 1. Yêu cầu và cấp độ test

| Mã      | Yêu cầu                                  | Kết quả mong đợi                                                | Ưu tiên    | Cấp độ                                          | Lý do                                           | Vị trí   | Câu hỏi |
| ------- | ---------------------------------------- | --------------------------------------------------------------- | ---------- | ----------------------------------------------- | ----------------------------------------------- | -------- | ------- |
| REQ-01  | Đặt hàng với đủ thông tin người nhận     | Hiện trang xác nhận thành công, giỏ hàng về 0                   | Smoke      | e2e                                             | Luồng chính của khách                           | Mục 4    | Q1      |
| REQ-02  | Trang xem lại đơn hiện đúng hàng đã chọn | Sản phẩm, số lượng, giá khớp với giỏ hàng                       | Smoke      | e2e                                             | Dữ liệu đi qua nhiều trang                      | Mục 4    |         |
| REQ-03  | Tổng tiền gồm tiền hàng và thuế          | Tiền hàng = tổng giá sản phẩm; thuế 8%; tổng = tiền hàng + thuế | Smoke      | e2e cho 1 giỏ hàng; unit/API cho các tổ hợp giá | Sai tiền ảnh hưởng trực tiếp tới khách          | Mục 4    | Q2      |
| REQ-04  | Bỏ trống một trường bắt buộc             | Báo lỗi nêu tên trường thiếu, không sang bước tiếp              | Regression | e2e, chạy với 3 trường                          | Ít trường, chạy nhanh                           | Mục 4, 5 | Q3      |
| REQ-05  | Hủy ở bước xem lại đơn                   | Không tạo đơn, sản phẩm vẫn còn trong giỏ                       | Regression | e2e                                             | Kiểm tra được giỏ hàng qua giao diện            | Mục 4    | Q4      |
| REQ-06  | Không cho thanh toán khi giỏ trống       | Khách không vào được bước nhập thông tin                        | Regression | e2e                                             | Quy tắc chặn trên giao diện                     | Mục 4    | Q5      |
| REQ-07  | Email xác nhận sau khi đặt hàng          | Email có mã đơn hàng                                            | Regression | API hoặc thủ công                               | Cần hộp thư test, ngoài phạm vi trình duyệt     | Mục 4    | Q1, Q6  |
| RULE-01 | Zip/Postal Code phải hợp lệ              | Chưa xác định                                                   | Chưa có    | Chưa xác định                                   | FRS có quy tắc nhưng không có yêu cầu tương ứng | Mục 5    | Q7      |

`RULE-01` là mã do bản phân tích đặt cho quy tắc chưa có mã trong FRS.

## 2. Ngoài phạm vi

Đăng nhập, sắp xếp sản phẩm và cổng thanh toán thật (FRS mục 2).

## 3. Câu hỏi cần trả lời

**Q1 (REQ-01, REQ-07).** Trang xác nhận có phải hiện mã đơn hàng không? REQ-07 nói email có mã đơn, nhưng REQ-01 không nhắc tới.

Answer: Không bắt buộc. Trang xác nhận chỉ cần báo đặt hàng thành công.

**Q2 (REQ-03).** Thuế làm tròn thế nào: 2 chữ số thập phân, làm tròn nửa lên? Tính trên tổng tiền hàng hay từng sản phẩm?

Answer: Tính trên tổng tiền hàng, làm tròn nửa lên, 2 chữ số thập phân.

**Q3 (REQ-04).** Khi bỏ trống nhiều trường, báo lỗi tất cả hay chỉ trường đầu tiên? Có câu thông báo chính xác cho từng trường không? Trường chỉ có dấu cách có tính là trống không?

Answer: Chỉ báo trường trống đầu tiên theo thứ tự First Name, Last Name, Zip/Postal Code. Thông báo phải nêu tên trường, không cần đúng từng chữ. Trường chỉ có dấu cách tính là trống.

**Q4 (REQ-05).** Sau khi hủy, khách được đưa về trang nào? Làm sao xác nhận "không tạo đơn" nếu không có trang lịch sử đơn hàng?

Answer: Về trang sản phẩm. Chỉ cần kiểm tra giỏ hàng còn nguyên, không cần kiểm tra lịch sử đơn hàng.

**Q5 (REQ-06).** Chặn bằng cách nào: khóa nút Checkout, ẩn nút hay báo lỗi? Có phải chặn cả khi khách mở thẳng đường dẫn của bước nhập thông tin không?

Answer: Khóa nút Checkout khi giỏ trống, và chặn cả khi mở thẳng đường dẫn của bước nhập thông tin.

**Q6 (REQ-07).** Môi trường test có gửi email không, và xem ở hộp thư nào? Form thanh toán trong FRS không có trường email, vậy gửi tới địa chỉ nào?

Answer: _(để trống, REQ-07 bị chặn)_

**Q7 (RULE-01).** Mã bưu chính "hợp lệ" theo nước nào, định dạng gì? Nhập sai định dạng thì báo lỗi gì?

Answer: _(để trống, RULE-01 bị chặn)_

## 4. Dữ liệu test cần có

| Dữ liệu                                 | Nguồn                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tài khoản khách thường                  | `STANDARD_USER_NAME`, `TEST_USER_PASSWORD` trong `.env`; nếu trống thì dùng tài khoản demo công khai |
| Giỏ hàng có ít nhất 2 sản phẩm khác giá | Test tự thêm, để kiểm tra phép cộng ở REQ-03                                                         |
| Người nhận                              | Dữ liệu giả                                                                                          |
| Hộp thư nhận email                      | Chưa có, xem Q6                                                                                      |
