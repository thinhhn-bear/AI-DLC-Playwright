Status: Approved

_Người dùng duyệt qua chat, chấp nhận TC-06, TC-08 và TC-09 đỏ vì ứng dụng khác yêu cầu._

Ba kịch bản này được đánh dấu `test.fail()` trong code, nên lượt chạy vẫn xanh. Khi ứng dụng được sửa, test sẽ báo `Expected to fail, but passed` để gỡ dấu.

# Kế hoạch test: Thanh toán (checkout)

- **Yêu cầu nguồn:** `requirements/checkout/analysis.md` (Approved). Kết quả mong đợi trong kế hoạch này lấy từ đó.
- **URL:** https://www.saucedemo.com
- **Ngày khảo sát app:** 2026-12-27, tài khoản `standard_user`, Chromium qua `playwright-cli`.

## 0. Cần biết trước khi viết test

- **Page object** là một class gom locator và thao tác của một trang (thư mục `tests/pages/`). **Fixture** là cách Playwright tạo sẵn page object và truyền vào test (`tests/fixtures/testFixtures.ts`). Luôn `import { test } from '@fixturesetup'`.
- Locator và hàm thao tác nằm trong page object, không viết trong file spec. Dùng hàm của `vasu-playwright-utils`.
- **Sau mỗi lần chuyển trang, kiểm tra tiêu đề trang (`getLocatorByTestId('title')`) trước khi đọc dữ liệu.** Khi khảo sát, đọc ngay sau cú click đã trả về nội dung của trang cũ (app render chậm hơn thao tác).
- Với cách đọc một lần (`getText`, `getAllTexts`), phải chờ bằng assertion trước, vì các hàm này không tự thử lại theo kết quả mong đợi.
- Giỏ hàng được lưu trong trình duyệt. Mỗi test của Playwright mở context mới nên giỏ bắt đầu trống, các kịch bản không phụ thuộc nhau.
- Mở thẳng `/cart.html` hoặc `/checkout-step-one.html`, server trả HTTP 404 nhưng app vẫn hiển thị bình thường. Đừng kiểm tra mã HTTP trong test.

## 1. Page object

### Dùng lại

| Fixture        | Method                            |
| -------------- | --------------------------------- |
| `loginPage`    | `navigateToSauceDemoLoginPage()`  |
| `loginPage`    | `loginWithValidCredentials()`     |
| `productsPage` | `addToCart(productName)`          |
| `productsPage` | `verifyProductsPageIsDisplayed()` |
| `miniCartPage` | `verifyMiniCartCount(count)`      |

### Đề xuất thêm

| File / fixture                                             | Method                                                    | Việc làm                                                       |
| ---------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| `mini-cart-class.ts` / `miniCartPage` (đã có)              | `openCart()`                                              | `clickAndNavigate` icon giỏ hàng                               |
|                                                            | `verifyMiniCartIsEmpty()`                                 | `expectElementToBeHidden` badge (giỏ trống thì badge không có) |
| `cart-page-class.ts` / `cartPage`                          | `navigate()`                                              | `gotoURL('/cart.html')`, kiểm tra tiêu đề `Your Cart`          |
|                                                            | `verifyCartPageIsDisplayed()`                             | Tiêu đề `Your Cart`                                            |
|                                                            | `verifyItem(name, quantity, price)`                       | Kiểm tra số lượng và giá trong dòng của sản phẩm               |
|                                                            | `verifyItemCount(n)`                                      | `expectElementToHaveCount` các dòng sản phẩm                   |
|                                                            | `checkout()`                                              | `clickAndNavigate` nút `Checkout`                              |
|                                                            | `verifyCheckoutButtonIsDisabled()`                        | `expectElementToBeDisabled`                                    |
| `checkout-information-page-class.ts` / `checkoutInfoPage`  | `navigate()`                                              | `gotoURL('/checkout-step-one.html')`                           |
|                                                            | `verifyPageIsDisplayed()`                                 | Tiêu đề `Checkout: Your Information`                           |
|                                                            | `fillInformation({ firstName, lastName, postalCode })`    | `fill` 3 ô                                                     |
|                                                            | `continue()`                                              | `click` nút `Continue` (có thể ở lại trang khi lỗi)            |
|                                                            | `verifyErrorNames(fieldName: RegExp)`                     | `expectElementToContainText` vùng lỗi                          |
|                                                            | `verifyPageIsNotAccessible()`                             | Xem TC-09                                                      |
| `checkout-overview-page-class.ts` / `checkoutOverviewPage` | `verifyPageIsDisplayed()`                                 | Tiêu đề `Checkout: Overview`                                   |
|                                                            | `verifyItem(name, quantity, price)`, `verifyItemCount(n)` | Như trang giỏ hàng                                             |
|                                                            | `verifySummary(itemTotal, tax, total)`                    | `expectElementToHaveText` 3 dòng tiền                          |
|                                                            | `finish()`, `cancel()`                                    | `clickAndNavigate`                                             |
| `checkout-complete-page-class.ts` / `checkoutCompletePage` | `verifyOrderIsSuccessful()`                               | Tiêu đề `Checkout: Complete!` và `Thank you for your order!`   |

Nhớ đăng ký fixture mới trong `tests/fixtures/testFixtures.ts`.

## 2. Dữ liệu test

Đề xuất thêm vào `tests/testdata/sauce-demo-test-data.ts`. Tài khoản dùng `standardUserCredentials` đã có.

| Tên              | Giá trị                                                      |
| ---------------- | ------------------------------------------------------------ |
| Sản phẩm A       | `Sauce Labs Backpack`, `$29.99`                              |
| Sản phẩm B       | `Sauce Labs Bike Light`, `$9.99`                             |
| Người nhận (giả) | First Name `An`, Last Name `Tester`, Zip/Postal Code `70000` |
| Trường dấu cách  | `'   '` (3 dấu cách)                                         |

**Phép tính cho giỏ A + B (REQ-03):**

- Tiền hàng: 29.99 + 9.99 = **39.98**
- Thuế 8% trên tổng tiền hàng: 39.98 x 0.08 = 3.1984, làm tròn nửa lên 2 chữ số = **3.20**
- Tổng: 39.98 + 3.20 = **43.18**

## 3. Kịch bản

**Điều kiện chung (CHUNG):** context mới; `loginPage.navigateToSauceDemoLoginPage()`, `loginPage.loginWithValidCredentials()`.

**Điều kiện có hàng (CÓ HÀNG):** CHUNG, sau đó `productsPage.addToCart(A)`, `productsPage.addToCart(B)`, `miniCartPage.verifyMiniCartCount('2')`, `miniCartPage.openCart()`, `cartPage.verifyCartPageIsDisplayed()`.

**Đến bước xem lại (XEM LẠI):** CÓ HÀNG, sau đó `cartPage.checkout()`, `checkoutInfoPage.verifyPageIsDisplayed()`, `checkoutInfoPage.fillInformation(người nhận)`, `checkoutInfoPage.continue()`, `checkoutOverviewPage.verifyPageIsDisplayed()`.

### TC-01: Đặt hàng thành công

- **Yêu cầu:** REQ-01. **Ưu tiên:** Smoke. **Điều kiện:** XEM LẠI.
- **Bước:**
  1. `checkoutOverviewPage.finish()`
  2. `checkoutCompletePage.verifyOrderIsSuccessful()`
  3. `miniCartPage.verifyMiniCartIsEmpty()`
- **Mong đợi:** hiện trang xác nhận đặt hàng thành công, giỏ hàng về 0. Không yêu cầu mã đơn hàng (Q1).
- **Fail khi:** không tới trang xác nhận, hoặc badge giỏ hàng vẫn còn.

### TC-02: Trang xem lại đơn khớp với giỏ hàng

- **Yêu cầu:** REQ-02. **Ưu tiên:** Smoke. **Điều kiện:** CÓ HÀNG.
- **Bước:**
  1. Trên trang giỏ: `cartPage.verifyItemCount(2)`, `cartPage.verifyItem(A, '1', '$29.99')`, `cartPage.verifyItem(B, '1', '$9.99')`
  2. `cartPage.checkout()`, `checkoutInfoPage.fillInformation(người nhận)`, `checkoutInfoPage.continue()`
  3. `checkoutOverviewPage.verifyPageIsDisplayed()`
  4. `checkoutOverviewPage.verifyItemCount(2)`, `verifyItem(A, '1', '$29.99')`, `verifyItem(B, '1', '$9.99')`
- **Mong đợi:** sản phẩm, số lượng, giá khớp với giỏ hàng; không thừa, không thiếu dòng.

### TC-03: Tiền hàng, thuế và tổng tiền

- **Yêu cầu:** REQ-03. **Ưu tiên:** Smoke. **Điều kiện:** XEM LẠI.
- **Bước:** `checkoutOverviewPage.verifySummary('Item total: $39.98', 'Tax: $3.20', 'Total: $43.18')`
- **Mong đợi:** đúng 3 giá trị theo phép tính ở mục 2. Giá trị mong đợi ghi cố định trong dữ liệu test, không tính lại bằng cùng công thức trong test.
- **Giới hạn:** e2e này không phân biệt được "làm tròn nửa lên" với "luôn làm tròn lên", cũng không phân biệt được thuế tính trên tổng hay trên từng sản phẩm (với các giá hiện có, kết quả giống nhau). Các tổ hợp đó để cho unit/API test, đúng như cột "Cấp độ" trong bản phân tích.

### TC-04: Bỏ trống một trường bắt buộc (3 bộ dữ liệu)

- **Yêu cầu:** REQ-04. **Ưu tiên:** Regression. **Điều kiện:** CÓ HÀNG, rồi `cartPage.checkout()`, `checkoutInfoPage.verifyPageIsDisplayed()`.

| Bộ   | First Name | Last Name | Zip     | Lỗi phải nêu    |
| ---- | ---------- | --------- | ------- | --------------- |
| 04-a | trống      | `Tester`  | `70000` | `/First Name/`  |
| 04-b | `An`       | trống     | `70000` | `/Last Name/`   |
| 04-c | `An`       | `Tester`  | trống   | `/Postal Code/` |

- **Bước:** `fillInformation(bộ dữ liệu)`, `continue()`, `verifyErrorNames(...)`, `verifyPageIsDisplayed()`
- **Mong đợi:** báo lỗi nêu tên trường thiếu (không cần đúng từng chữ), không sang bước tiếp.

### TC-05: Bỏ trống cả ba trường

- **Yêu cầu:** REQ-04 (Q3). **Ưu tiên:** Regression. **Điều kiện:** như TC-04.
- **Bước:** `continue()` khi chưa nhập gì; `verifyErrorNames(/First Name/)`; `verifyPageIsDisplayed()`
- **Mong đợi:** chỉ báo trường trống đầu tiên (First Name), thông báo không nêu `Last Name` hay `Postal Code`, không sang bước tiếp.

### TC-06: Trường chỉ có dấu cách (3 bộ dữ liệu) - dự kiến FAIL

- **Yêu cầu:** REQ-04 (Q3). **Ưu tiên:** Regression. **Điều kiện:** như TC-04.
- **Bộ dữ liệu:** như TC-04, thay "trống" bằng `'   '` (06-a First Name, 06-b Last Name, 06-c Zip).
- **Bước:** `fillInformation(bộ dữ liệu)`, `continue()`, `verifyErrorNames(...)`, `verifyPageIsDisplayed()`
- **Mong đợi:** coi là trống: báo lỗi nêu tên trường, không sang bước tiếp. Xem D1.

### TC-07: Hủy ở bước xem lại đơn

- **Yêu cầu:** REQ-05. **Ưu tiên:** Regression. **Điều kiện:** XEM LẠI.
- **Bước:**
  1. `checkoutOverviewPage.cancel()`
  2. `productsPage.verifyProductsPageIsDisplayed()`
  3. `miniCartPage.verifyMiniCartCount('2')`, `miniCartPage.openCart()`
  4. `cartPage.verifyItemCount(2)`, `verifyItem(A, '1', '$29.99')`, `verifyItem(B, '1', '$9.99')`
- **Mong đợi:** về trang sản phẩm, sản phẩm vẫn còn trong giỏ. Không kiểm tra lịch sử đơn hàng (Q4).

### TC-08: Nút Checkout bị khóa khi giỏ trống - dự kiến FAIL

- **Yêu cầu:** REQ-06 (Q5). **Ưu tiên:** Regression. **Điều kiện:** CHUNG, không thêm sản phẩm.
- **Bước:** `cartPage.navigate()`, `cartPage.verifyItemCount(0)`, `cartPage.verifyCheckoutButtonIsDisabled()`
- **Mong đợi:** nút `Checkout` bị khóa. Xem D2.

### TC-09: Mở thẳng đường dẫn nhập thông tin khi giỏ trống - dự kiến FAIL

- **Yêu cầu:** REQ-06 (Q5). **Ưu tiên:** Regression. **Điều kiện:** CHUNG, không thêm sản phẩm.
- **Bước:** `miniCartPage.verifyMiniCartIsEmpty()`, `checkoutInfoPage.navigate()`, `checkoutInfoPage.verifyPageIsNotAccessible()`
- **Mong đợi:** khách không vào được bước nhập thông tin. Xem D3.
- **Cách viết `verifyPageIsNotAccessible()`:** yêu cầu không nói app phải chuyển về trang nào, nên không kiểm tra URL đích. Thứ tự:
  1. `expectElementToBeVisible(title)` để chờ app render xong
  2. `expectElementNotToHaveText(title, 'Checkout: Your Information')`
  3. `expectElementToBeHidden(ô First Name)`

  Nếu bỏ bước 1, assertion "không hiện" có thể pass trước khi trang render (pass giả).

## 4. Bảng locator

Số khớp đếm trên app thật ở đúng trạng thái sử dụng. "Trong dòng" nghĩa là `row(name) = getLocatorByTestId('inventory-item').filter({ has: getLocatorByText(name, { exact: true }) })`. `testIdAttribute` là `data-test`.

| Phần tử                    | Locator                                                              | Số khớp | Trang / trạng thái                                    |
| -------------------------- | -------------------------------------------------------------------- | ------- | ----------------------------------------------------- |
| Username (đã có)           | `getLocatorByLabel('Username')`                                      | 1       | Login                                                 |
| Password (đã có)           | `getLocatorByLabel('Password')`                                      | 1       | Login                                                 |
| Nút Login (đã có)          | `getLocatorByRole('button', { name: 'Login' })`                      | 1       | Login                                                 |
| Link Logout (đã có, ẩn)    | `getLocatorByTestId('logout-sidebar-link')`                          | 1       | Products                                              |
| Danh sách sản phẩm (đã có) | `getLocatorByTestId('inventory-container')`                          | 1       | Products, cả sau khi Cancel                           |
| Nút thêm sản phẩm (đã có)  | `row(A).getByRole('button', { name: 'Add to cart' })`                | 1       | Products, giỏ trống (đã đếm cho A và B)               |
| Icon giỏ hàng              | `getLocatorByTestId('shopping-cart-link')`                           | 1       | Products (trống, có hàng), Cart trống, Complete       |
| Badge giỏ hàng             | `getLocatorByTestId('shopping-cart-badge')`                          | 1       | Products, Cart, Overview khi có hàng                  |
| Badge giỏ hàng             | như trên                                                             | 0       | Giỏ trống, Complete (đúng như mong đợi)               |
| Tiêu đề trang              | `getLocatorByTestId('title')`                                        | 1       | Products, Cart, Thông tin, Overview, Complete         |
| Các dòng sản phẩm          | `getLocatorByTestId('inventory-item')`                               | 2       | Cart, Overview với A + B (nhiều là đúng, dùng để đếm) |
| Các dòng sản phẩm          | như trên                                                             | 0       | Cart trống                                            |
| Một dòng sản phẩm          | `row(A)`                                                             | 1       | Cart, Overview                                        |
| Số lượng                   | `row(A).getByTestId('item-quantity')`                                | 1       | Cart, Overview                                        |
| Giá                        | `row(A).getByTestId('inventory-item-price')`                         | 1       | Cart, Overview                                        |
| Nút Checkout               | `getLocatorByRole('button', { name: 'Checkout' })`                   | 1       | Cart (trống và có hàng)                               |
| First Name                 | `getLocatorByLabel('First Name')`                                    | 1       | Thông tin, cả khi đang báo lỗi                        |
| Last Name                  | `getLocatorByLabel('Last Name')`                                     | 1       | Thông tin                                             |
| Zip/Postal Code            | `getLocatorByLabel('Zip/Postal Code')`                               | 1       | Thông tin                                             |
| Nút Continue               | `getLocatorByRole('button', { name: 'Continue' })`                   | 1       | Thông tin (xem ghi chú)                               |
| Thông báo lỗi              | `getLocatorByTestId('error')`                                        | 1       | Thông tin sau khi submit thiếu                        |
| Thông báo lỗi              | như trên                                                             | 0       | Thông tin khi chưa submit                             |
| Tiền hàng                  | `getLocatorByTestId('subtotal-label')`                               | 1       | Overview                                              |
| Thuế                       | `getLocatorByTestId('tax-label')`                                    | 1       | Overview                                              |
| Tổng                       | `getLocatorByTestId('total-label')`                                  | 1       | Overview                                              |
| Nút Finish                 | `getLocatorByRole('button', { name: 'Finish' })`                     | 1       | Overview                                              |
| Nút Cancel                 | `getLocatorByRole('button', { name: 'Cancel' })`                     | 1       | Thông tin, Overview                                   |
| Lời cảm ơn                 | `getLocatorByRole('heading', { name: 'Thank you for your order!' })` | 1       | Complete                                              |

Ghi chú: ở trang giỏ hàng, `getByRole('button', { name: 'Continue' })` khớp nút `Continue Shopping`. Vì vậy chỉ bấm `Continue` sau khi đã kiểm tra tiêu đề `Checkout: Your Information`, hoặc thêm `exact: true`.

## 5. Khác biệt so với yêu cầu

Kết quả mong đợi giữ nguyên theo yêu cầu. Các kịch bản dưới đây dự kiến fail cho tới khi app được sửa.

### D1. REQ-04: trường chỉ có dấu cách vẫn được chấp nhận (TC-06 fail)

- **Quan sát:** nhập `'   '` vào First Name, Last Name hoặc Zip (từng trường một, hoặc cả ba) rồi bấm `Continue` đều sang `/checkout-step-two.html`, không có lỗi. Với cả ba trường là dấu cách, bấm `Finish` còn tới được trang `Checkout: Complete!`.
- **Tái hiện:** đăng nhập, mở bước nhập thông tin, điền `'   '` vào First Name, `Tester`, `70000`, bấm `Continue`.

### D2. REQ-06: nút Checkout không bị khóa khi giỏ trống (TC-08 fail)

- **Quan sát:** tại `/cart.html` với 0 sản phẩm (icon giỏ có `aria-label="Cart, empty"`), nút `Checkout` vẫn enabled; bấm vào thì sang `/checkout-step-one.html`.
- **Tái hiện:** đăng nhập, không thêm sản phẩm, mở giỏ hàng, bấm `Checkout`.

### D3. REQ-06: mở thẳng đường dẫn nhập thông tin không bị chặn (TC-09 fail)

- **Quan sát:** giỏ trống, mở `/checkout-step-one.html` thì form `Checkout: Your Information` hiện đầy đủ. Điền dữ liệu và đi tiếp được tới Overview với `Item total: $0`, `Tax: $0.00`, `Total: $0.00`, bấm `Finish` thì báo `Thank you for your order!`. Tức là đặt được đơn 0 đồng.
- **Tái hiện:** đăng nhập, giỏ trống, mở `https://www.saucedemo.com/checkout-step-one.html`, điền 3 trường, `Continue`, `Finish`.

## 6. Độ phủ

| Mã      | Kịch bản            | Ghi chú                                                                               |
| ------- | ------------------- | ------------------------------------------------------------------------------------- |
| REQ-01  | TC-01               |                                                                                       |
| REQ-02  | TC-02               |                                                                                       |
| REQ-03  | TC-03               | e2e cho 1 giỏ hàng; tổ hợp giá và quy tắc làm tròn thuộc unit/API, ngoài kế hoạch này |
| REQ-04  | TC-04, TC-05, TC-06 | TC-06 dự kiến fail (D1)                                                               |
| REQ-05  | TC-07               |                                                                                       |
| REQ-06  | TC-08, TC-09        | Cả hai dự kiến fail (D2, D3)                                                          |
| REQ-07  | Không có            | **Bị chặn:** Q6 chưa trả lời (môi trường có gửi email không, hộp thư và địa chỉ nào)  |
| RULE-01 | Không có            | **Bị chặn:** Q7 chưa trả lời (định dạng mã bưu chính, thông báo lỗi)                  |

## 7. Khoảng trống về khả năng test

Không có phần tử nào thiếu locator tốt. Các ô nhập đã có `aria-label`; các giá trị động đã có `data-test`.

## 8. Chưa kiểm tra

- Chỉ khảo sát trên Chromium, chỉ với `standard_user`.
- Đếm lại sau reload đã làm cho: các ô và nút ở bước thông tin, Overview (dòng sản phẩm, tiền hàng, `Finish`), nút Checkout ở giỏ trống, trang Complete. Các locator còn lại chưa đếm lại sau reload.
