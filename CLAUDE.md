# Playwright TypeScript Project

## Project Overview

A Playwright TypeScript end-to-end testing framework for Web (Desktop & Mobile), API, and Electron apps. Built on top of `vasu-playwright-utils` which provides simplified utility functions for actions, assertions, locators, elements, page management, and API requests.

**Project settings**: `project.config.ts` holds the default URL, test ID attribute, login setup, and session cookie name. `URL` in `.env` overrides the default URL.
**AI Tools**: Claude Code and Cursor (skills and agents shared via `.claude/` and `.cursor/rules/`)

## Project Structure

```
├── project.config.ts             # Settings that differ between projects
├── allurerc.mjs                  # Allure report settings: charts, categories
├── playwright.config.ts          # Playwright configuration (projects, timeouts, reporters)
├── requirements/                 # FRS and its analysis, one folder per feature
├── specs/                        # Test plans written by the planner
├── test-setup/
│   ├── allure-reporter.ts        # Groups tests by feature and requirement in the Allure report
│   ├── page-setup.ts             # Sets page context via setPage() before each test
│   ├── global-setup.ts           # Runs before all tests (initialization hooks)
│   └── global-teardown.ts        # Runs after all tests (cleanup hooks)
├── tests/
│   ├── specs/                    # Test spec files (*.spec.ts)
│   ├── pages/                    # Page Object classes (class-based POM)
│   ├── fixtures/testFixtures.ts  # Registers page objects as fixtures
│   ├── testdata/                 # Test data; accounts are in users.ts and read from .env
│   └── storage-setup/            # Saves and reuses login sessions
├── .claude/
│   ├── skills/                   # e2e-from-frs, vasu-playwright-utils, playwright-cli
│   └── agents/                   # Planner, generator, healer
└── .cursor/rules/                # Cursor rules referencing .claude/ via @file
```

## Key Conventions

### Imports and Path Aliases

Use TypeScript path aliases defined in `tsconfig.json`:

- `@pages/*` -> `tests/pages/*`
- `@testdata/*` -> `tests/testdata/*`
- `@fixturesetup` -> `tests/fixtures/testFixtures`
- `@pagesetup` -> `test-setup/page-setup`
- `@playwright-config` -> `playwright.config`
- `@project-config` -> `project.config`

### Page Setup

Always import `test` from `@fixturesetup` instead of `@playwright/test`. This ensures `setPage(page)` is called before each test (required by all `vasu-playwright-utils` functions) and provides page object class instances as fixtures.

```typescript
import { test } from '@fixturesetup';
```

The fixture setup (`tests/fixtures/testFixtures.ts`) extends `@pagesetup` which handles `setPage(page)` automatically, and registers page object classes as Playwright fixtures.

### Use vasu-playwright-utils Functions

Always prefer `vasu-playwright-utils` utility functions over raw Playwright API calls:

```typescript
// DO: Use utility functions
import { click, fill, clickAndNavigate, expectElementToBeVisible, gotoURL } from 'vasu-playwright-utils';
import { getLocatorByLabel, getLocatorByRole, getLocatorByTestId } from 'vasu-playwright-utils';

await gotoURL('https://example.com');
await fill(getLocatorByLabel('Username'), 'user');
await clickAndNavigate(getLocatorByRole('button', { name: 'Login' }));
await expectElementToBeVisible(getLocatorByTestId('dashboard'));

// DON'T: Use raw Playwright API
await page.goto('https://example.com');
await page.locator('#username').fill('user');
await page.getByRole('button', { name: 'Login' }).click();
```

### Page Object Model (Class-based)

All page objects use class-based POM in `tests/pages/`. Classes use `vasu-playwright-utils` functions internally and are registered as Playwright fixtures in `tests/fixtures/testFixtures.ts`.

**Locator definitions:**

- **Locators** (functions, evaluated when used): `private readonly userName = () => getLocatorByLabel('Username');`
- **Locators with a parameter**: `private readonly productCard = (name: string) => getLocatorByTestId('inventory-item').filter({ has: getLocatorByText(name, { exact: true }) });`
- **CSS strings**, only when the Locator Strategy below calls for CSS: `private readonly searchInput = '#search-input';`

**Test usage with fixtures:**

```typescript
import { test } from '@fixturesetup';

test('example', async ({ loginPage, productsPage }) => {
  await loginPage.open();
  await loginPage.loginWithValidCredentials();
  await productsPage.verifyProductsPageIsDisplayed();
});
```

When creating new page objects, add them as fixtures in `tests/fixtures/testFixtures.ts`.

### Locator Strategy

Choose by situation. This section is the source of truth and overrides any conflicting locator guidance in skills, agents, or Cursor rules:

1. **Clear, stable accessible name** -> `getLocatorByRole()` with `name`, or `getLocatorByLabel()` for form fields (`getLocatorByPlaceholder()` if there is no label)
2. **Dynamic content, multi-language UI, or custom component** -> `getLocatorByTestId()`
3. **HTML cannot be changed and neither of the above works** -> CSS with a stable `id`, `name`, `data-*` or `aria-*` attribute
4. **Nothing else works** -> XPath on stable attributes, with a comment explaining why

Rules for every locator:

- Take it from the real page; never guess it.
- It must match exactly one element, and still match after a reload. Narrow with `.filter()` or a parent scope, not `.first()` or `.nth()`.
- Define it in a page object, never in a spec file.
- Never use auto-generated IDs or classes, or position in the DOM.
- If no good locator exists, suggest adding an `aria-label` or `data-testid` to the app.

Per-element guidance and examples: `.claude/skills/vasu-playwright-utils/references/locators.md`

### Action and Assertion Reference

- **Actions**: `.claude/skills/vasu-playwright-utils/references/actions.md` - click, fill, select, check, hover, drag, upload, alerts
- **Assertions**: `.claude/skills/vasu-playwright-utils/references/assertions.md` - visibility, text, value, attribute, page URL/title, soft assertions
- **Full API**: `.claude/skills/vasu-playwright-utils/SKILL.md` - complete function signatures and CLI-to-library mapping

### Test Patterns

- Use `test.describe.configure({ mode: 'parallel' });` for parallel execution within a spec
- Use `test.beforeEach` for navigation setup
- Name the outermost `test.describe()` after the feature (`Checkout`), and start titles with the requirement ID (`REQ-01: ...`). The Allure report groups tests by both
- Use tags like `@smoke`, `@reg` in describe/test names for filtering
- Use `clickAndNavigate()` when a click triggers page navigation; `click()` for AJAX/same-page actions

## Common Commands

```bash
# Run all tests
npm run test

# Run in chromium headless
npm run test:chromium -- <spec-file>

# Run in chromium headed (visible browser)
npm run test:chromium-headed -- <spec-file>

# Run specific test by name
npm run test:chromium-headed -- -g 'test name'

# Run smoke tests
npm run test:smoke

# Run regression tests
npm run test:reg

# Run with retries and workers
npm run test:chromium -- <spec-file> -j 3 --retries 2

# View HTML report
npm run report

# Overview report with charts, after a full run
npm run report:allure

# Check types, lint and formatting
npm run check

# Lint
npm run lint
npm run lint:fix

# Format
npm run format

# UI mode
npm run ui

# Record tests with codegen
npm run record
```

## Configuration

- **Project settings**: `project.config.ts`
- **Playwright config**: `playwright.config.ts` - projects: `setup`, `chromium` (headed), `chromiumheadless`
- **TypeScript**: `tsconfig.json` - strict mode, ES6 target, CommonJS modules
- **ESLint**: `eslint.config.js` - extends `vasu-playwright-utils/eslint` shared config (flat config format)
- **Husky**: Pre-commit hooks for lint-staged (ESLint + Prettier)
- **Timeouts**: Imported from `vasu-playwright-utils` (`TEST_TIMEOUT`, `EXPECT_TIMEOUT`, `ACTION_TIMEOUT`, `NAVIGATION_TIMEOUT`)

## AI Skills and Agents

This project includes AI skills and agent workflows in `.claude/` for automated test development. Cursor rules in `.cursor/rules/` reference the same skills and agents via `@file` directives, so both Claude Code and Cursor share the same knowledge base.

**Install/update skills and agents**: `npx vasu-pw-setup` (or `--skills` / `--agents` individually, `--force` to update)

### Skills (`.claude/skills/`)

- **vasu-playwright-utils**: Complete API reference for all utility functions. Use this skill when writing or modifying test code.
  - `references/locators.md` - Locator strategy priority and examples
  - `references/actions.md` - Action functions (click, fill, select, drag, upload, alerts)
  - `references/assertions.md` - Assertion functions (visibility, text, value, attribute, page)
  - `references/browser-strategy.md` - When to use WebFetch vs playwright-cli for optimal token usage (3 tiers: Lite, Snapshot, Full Browser)
- **playwright-cli**: Browser automation CLI for interactive page exploration, snapshots, form filling, screenshots, and debugging. Use `playwright-cli` commands to explore a page before writing tests.

### Agents (`.claude/agents/`)

All agents follow the browser strategy in `.claude/skills/vasu-playwright-utils/references/browser-strategy.md` and use `vasu-playwright-utils` functions when writing test code.

- **playwright-test-planner**: Explores a web application (WebFetch first, then playwright-cli for interactive discovery) and creates comprehensive test plans in `specs/` directory with steps mapped to vasu-playwright-utils functions.
- **playwright-test-generator**: Generates Playwright test code from test plans or from a prompt/URL. Uses playwright-cli to capture real selectors, translates to vasu-playwright-utils functions. Generated tests should follow this project's class-based POM and fixture conventions.
- **playwright-test-healer**: Debugs and fixes failing Playwright tests. Runs tests, analyzes errors, uses playwright-cli for live debugging, and applies fixes using vasu-playwright-utils patterns.

### Workflow

1. **Plan**: Use the test planner agent to explore a URL and create a test plan
2. **Generate**: Use the test generator agent to create test code from the plan or from a URL
3. **Heal**: Use the test healer agent to fix any failing tests

**Starting from requirements:** put the FRS in `requirements/<feature>/` and run `/e2e-from-frs <feature>`. It analyzes the FRS, plans, generates, and verifies the tests, and stops twice for human approval. See `requirements/README.md`.
