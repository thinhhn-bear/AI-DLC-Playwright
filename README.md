# AI-DLC Playwright

Template viết test e2e bằng Playwright + TypeScript, có sẵn AI agent và quy trình từ tài liệu yêu cầu (FRS) đến test. Code mẫu chạy trên [saucedemo.com](https://www.saucedemo.com).

## Bắt đầu

Cần Node.js >= 20 và Git.

```bash
npm install                              # tự cài luôn Chromium
npm install -g @playwright/cli@latest    # để AI mở trình duyệt và tìm locator
cp .env.example .env                     # rồi điền URL và tài khoản test
npm run test
```

Nên cài thêm các extension VS Code: [Playwright Test](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright), [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint), [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode).

## Lệnh thường dùng

| Việc                      | Lệnh                                                         |
| ------------------------- | ------------------------------------------------------------ |
| Chạy tất cả test          | `npm run test`                                               |
| Chạy một file             | `npm run test:chromium -- tests/specs/<file>.spec.ts`        |
| Chạy có hiện trình duyệt  | `npm run test:chromium-headed -- tests/specs/<file>.spec.ts` |
| Chạy theo tên test        | `npm run test:chromium -- -g 'tên test'`                     |
| Chạy smoke test           | `npm run test:smoke`                                         |
| Tìm test chập chờn        | `npm run test:chromium -- <file> --repeat-each=5`            |
| Chạy lại test vừa lỗi     | `npm run rerun`                                              |
| Giao diện UI Mode         | `npm run ui`                                                 |
| Ghi thao tác, lấy locator | `npm run record -- <url>`                                    |
| Xem báo cáo               | `npm run report`                                             |
| Kiểm tra kiểu và lint     | `npm run validate`, `npm run lint`                           |

## Cấu trúc

```
├── CLAUDE.md               # Quy ước dự án, nguồn chuẩn cho AI và team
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

## Dùng cho dự án mới

1. Tạo repo mới từ template này.
2. Điền `URL` và tài khoản trong `.env`.
3. Trong `playwright.config.ts`, đặt `testIdAttribute` theo ứng dụng (mặc định `data-test`).
4. Sửa `tests/pages/login-page-class.ts`, `tests/testdata/` và `COOKIE_NAME` trong `tests/storage-setup/cookie-utils.ts`. Nếu không cần đăng nhập trước, bỏ `dependencies: ['setup']` trong cấu hình.
5. Viết và review kỹ một luồng đầu tiên, vì AI sẽ làm theo mẫu đó. Sau đó xóa code saucedemo còn lại.

## CI

Workflow [run-tests.yml](.github/workflows/run-tests.yml) đang tắt chạy tự động, chỉ chạy tay trong tab Actions. Để bật lại, bỏ dấu `#` ở `push` và `pull_request`.

## Cập nhật thư viện

```bash
npm i -D vasu-playwright-utils@latest
```

Cẩn thận với `npx vasu-pw-setup --force`: lệnh này có thể ghi đè agent và skill đã chỉnh trong `.claude/`. Hãy commit trước, rồi xem lại bằng `git diff`.

## Nguồn gốc

Dựa trên [playwright-ts-template](https://github.com/vasu31dev/playwright-ts-template) của Vasudeva Annam, giấy phép MIT theo khai báo trong `package.json`. Tài liệu tiếng Anh của bản gốc nằm trong [docs/](docs/), một số phần đã cũ so với repo này. Danh sách hàm: [docs/Utilities.md](docs/Utilities.md).
