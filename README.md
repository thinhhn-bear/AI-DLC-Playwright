# AI-DLC Playwright

Template viết test e2e bằng Playwright + TypeScript, có sẵn AI agent và quy trình từ tài liệu yêu cầu (FRS) đến test.

<!-- template-only:start -->

## Khởi tạo dự án mới

Cần Node.js >= 22.18 và Git.

```bash
git clone https://github.com/thinhhn-bear/AI-DLC-Playwright.git my-app
cd my-app
npm ci
npm run init-project
```

Lệnh cuối hỏi tên dự án, URL và thuộc tính test ID, sau đó:

- xóa code mẫu saucedemo và tài liệu của bản gốc, thay bằng một smoke test mở trang chủ
- ghi cấu hình vào `project.config.ts`, tạo `.env`, đổi tên trong `package.json` và README
- đổi remote `origin` thành `template` và chặn push, để không đẩy nhầm code dự án vào template

Lệnh chỉ chạy được một lần và dừng lại nếu còn thay đổi chưa commit. Chạy không cần hỏi:

```bash
npm run init-project -- --name my-app --url https://staging.example.com --test-id data-testid
```

Tiếp theo:

1. Chạy `npm run test`, commit, rồi trỏ `origin` sang repo mới của bạn.
2. Nếu ứng dụng cần đăng nhập, làm theo 4 bước ở đầu file `tests/storage-setup/login-storage-setup.ts`.
3. Viết và review kỹ một luồng đầu tiên, vì AI sẽ làm theo mẫu đó.

Khi chưa khởi tạo, repo chạy code mẫu trên [saucedemo.com](https://www.saucedemo.com), gồm một ví dụ trọn vẹn từ FRS đến test cho [luồng thanh toán](requirements/checkout/frs.md).

<!-- template-only:end -->

## Bắt đầu

Cần Node.js >= 22.18 và Git.

```bash
npm ci                                   # tự cài luôn Chromium
npm install -g @playwright/cli@latest    # để AI mở trình duyệt và tìm locator
cp .env.example .env                     # rồi điền tài khoản test
npm run test
```

Nên cài thêm các extension VS Code: [Playwright Test](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright), [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint), [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode).

## Lệnh thường dùng

| Việc                         | Lệnh                                                         |
| ---------------------------- | ------------------------------------------------------------ |
| Chạy tất cả test             | `npm run test`                                               |
| Chạy một file                | `npm run test:chromium -- tests/specs/<file>.spec.ts`        |
| Chạy có hiện trình duyệt     | `npm run test:chromium-headed -- tests/specs/<file>.spec.ts` |
| Chạy theo tên test           | `npm run test:chromium -- -g 'tên test'`                     |
| Chạy smoke test              | `npm run test:smoke`                                         |
| Tìm test chập chờn           | `npm run test:chromium -- <file> --repeat-each=5`            |
| Chạy lại test vừa lỗi        | `npm run rerun`                                              |
| Giao diện UI Mode            | `npm run ui`                                                 |
| Ghi thao tác, lấy locator    | `npm run record -- <url>`                                    |
| Xem báo cáo                  | `npm run report`                                             |
| Báo cáo tổng quan có biểu đồ | `npm run report:allure`                                      |
| Chạy regression (`@reg`)     | `npm run test:reg`                                           |
| Kiểm tra kiểu, lint, format  | `npm run check`                                              |

## Cấu trúc

```
├── CLAUDE.md               # Quy ước dự án, nguồn chuẩn cho AI và team
├── project.config.ts       # URL, test ID, cách đăng nhập của dự án
├── requirements/           # FRS theo từng tính năng, có file mẫu
├── specs/                  # Kế hoạch test do planner tạo
├── tests/
│   ├── pages/              # Page Object (class), nơi đặt locator và assertion
│   ├── specs/              # File test
│   ├── fixtures/           # Đăng ký Page Object thành fixture
│   ├── testdata/           # Dữ liệu test
│   └── storage-setup/      # Lưu và dùng lại phiên đăng nhập
├── test-setup/             # Setup và teardown chung
├── .claude/                # Agent và skill cho Claude Code
└── .cursor/rules/          # Rule cho Cursor
```

## Viết test bằng AI

### Khi có FRS

1. Tạo `requirements/<tính-năng>/frs.md` theo [file mẫu](requirements/_template/frs.md).
2. Trong Claude Code, gõ `/e2e-from-frs <tính-năng>`.
3. Duyệt hai lần khi AI dừng lại: bản phân tích yêu cầu, rồi kế hoạch test.

Chi tiết: [requirements/README.md](requirements/README.md).

### Khi chưa có FRS

Gọi từng agent bằng lời trong khung chat:

| Agent                       | Dùng để                      | Ví dụ                                                                       |
| --------------------------- | ---------------------------- | --------------------------------------------------------------------------- |
| `playwright-test-planner`   | Khám phá trang, lập kế hoạch | "Dùng playwright-test-planner khám phá luồng giỏ hàng tại https://..."      |
| `playwright-test-generator` | Viết test từ kế hoạch        | "Dùng playwright-test-generator viết test cho kịch bản 1.1 trong specs/..." |
| `playwright-test-healer`    | Tìm nguyên nhân test lỗi     | "Dùng playwright-test-healer xem vì sao login.spec.ts bị lỗi"               |

AI không biết nghiệp vụ của bạn: luôn duyệt kết quả mong đợi và review code trước khi commit.

## Quy ước chính

- **Test chỉ gọi hành động.** Locator và assertion nằm trong Page Object.
- **Import `test` từ `@fixturesetup`**, không từ `@playwright/test`.
- **Chọn locator theo tình huống:** tên rõ và ổn định thì dùng role/label; nội dung động thì dùng test ID; CSS ổn định rồi mới đến XPath.
- **Không sửa kết quả mong đợi để test pass.** Ứng dụng có bug thì để test đỏ và báo bug.
- **Không commit `.env`**, mật khẩu hoặc dữ liệu khách hàng thật.

Đầy đủ: [CLAUDE.md](CLAUDE.md) và [hướng dẫn locator](.claude/skills/vasu-playwright-utils/references/locators.md).

## Báo cáo

| Báo cáo    | Lệnh                    | Dùng để                                    |
| ---------- | ----------------------- | ------------------------------------------ |
| Playwright | `npm run report`        | Tìm nguyên nhân lỗi: ảnh, trace, từng bước |
| Allure     | `npm run report:allure` | Xem tổng quan và gửi cho người khác        |

Báo cáo Allure là một file duy nhất, `allure-report/index.html`, mở được trên mọi máy. Biểu đồ được chia nhóm tự động:

- **Tính năng:** tên `test.describe()` ngoài cùng. Đặt tên theo tính năng, ví dụ `Checkout`.
- **Yêu cầu:** mã ở đầu tên test, ví dụ `REQ-01`.
- **Mức độ:** `critical` cho test gắn `@smoke`, còn lại là `normal`.
- **Bug đã biết:** test đánh dấu `test.fail()`. Allure tính là chưa đạt và xếp vào nhóm riêng, dù `npm run test` vẫn xanh.

Hãy chạy đủ `npm run test` trước khi tạo báo cáo, vì mỗi lần tạo đều được ghi vào biểu đồ xu hướng. Lịch sử nằm trong `.allure/` trên máy bạn, không commit. Yêu cầu chưa có test không hiện trong báo cáo: xem `requirements/<tính-năng>/analysis.md`.

## CI

Workflow [run-tests.yml](.github/workflows/run-tests.yml) đang tắt chạy tự động, chỉ chạy tay trong tab Actions. Để bật lại, bỏ dấu `#` ở `pull_request` (chạy smoke test) và `schedule` (chạy tất cả mỗi đêm).

Khai báo trong Settings > Secrets and variables > Actions: secret `TEST_USER_NAME`, `TEST_USER_PASSWORD`, và variable `URL` nếu khác `baseUrl` trong `project.config.ts`.

## Cập nhật thư viện

```bash
npm i -D @playwright/test@latest vasu-playwright-utils@latest
npx playwright install chromium    # mỗi bản Playwright cần bản Chromium riêng
npm run check && npm run test
```

Cẩn thận với `npx vasu-pw-setup --force`: lệnh này có thể ghi đè agent và skill đã chỉnh trong `.claude/`. Hãy commit trước, rồi xem lại bằng `git diff`.

## Nguồn gốc

Dựa trên [playwright-ts-template](https://github.com/vasu31dev/playwright-ts-template) của Vasudeva Annam (giấy phép MIT). Danh sách hàm: [docs/Utilities.md](docs/Utilities.md).

<!-- template-only:start -->

Tài liệu tiếng Anh của bản gốc nằm trong [docs/](docs/), một số phần đã cũ so với repo này.

<!-- template-only:end -->
