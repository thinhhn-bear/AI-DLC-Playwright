# Locator Utils Reference

Source: `src/vasu-playwright-lib/utils/locator-utils.ts`

## Locator Strategy

Choose by situation, not by a fixed ranking. `CLAUDE.md` holds the short version of this rule; if the two ever differ, `CLAUDE.md` wins.

1. **Clear, stable accessible name** -> role or label
2. **Dynamic content, multi-language UI, or custom component** -> test ID
3. **HTML cannot be changed and neither of the above works** -> CSS with stable attributes
4. **Nothing else works** -> XPath, with a comment explaining why

### Which locator for which element

| Element                                               | Use                                                        |
| ----------------------------------------------------- | ---------------------------------------------------------- |
| Button, link, checkbox, heading with a stable name    | `getLocatorByRole(role, { name })`                         |
| Form field with a label (including password fields)   | `getLocatorByLabel()`                                      |
| Form field with only a placeholder                    | `getLocatorByPlaceholder()`                                |
| Icon-only button                                      | Ask for an `aria-label`, then `getLocatorByRole()`         |
| Static, non-interactive text                          | `getLocatorByText()`                                       |
| Table row, product card, list item                    | Role or test ID, narrowed with `.filter()`                 |
| Dynamic value (total, badge, status)                  | `getLocatorByTestId()`, assert the value separately        |
| Custom dropdown, date picker, canvas                  | `getLocatorByTestId()`                                     |
| Any element whose text is translated or often changes | `getLocatorByTestId()`                                     |
| Legacy or third-party HTML that cannot be changed     | CSS with a stable `id`, `name`, `data-*` or `aria-*` value |

### 1. Role and label (default)

These reflect what users and assistive technology perceive, and need no extra markup.

```typescript
await click(getLocatorByRole('button', { name: 'Place order' }));
await fill(getLocatorByLabel('Email address'), 'user@example.com');

// Password inputs have no `textbox` role, so use the label
await fill(getLocatorByLabel('Password'), 'secret');

// Only when the field has no label
await fill(getLocatorByPlaceholder('Search...'), 'playwright');
```

Do not use `getLocatorByText()` to click buttons or links; use `getLocatorByRole()`.

### 2. Test ID

Use when the text is dynamic or translated, or the element has no meaningful role or name.

```typescript
// HTML: <span data-testid="order-total">$42.00</span>
await expectElementToHaveText(getLocatorByTestId('order-total'), '$42.00');
```

- Name test IDs after business meaning (`order-total`), not appearance (`blue-box`).
- Add them where needed, not on every element.
- If the app uses another attribute such as `data-test` or `data-qa`, set `testIdAttribute` in `playwright.config.ts`.

### 3. CSS with stable attributes

```typescript
await fill('#search-input', 'playwright');
await selectByText('[name="country"]', 'United States');
await click('[data-section="billing"] button[type="submit"]');
```

### 4. XPath (last resort)

Target stable attributes, never position, and record the reason.

```typescript
// XPath: legacy grid, no role or test ID, and the HTML cannot be changed
await click('//td[@data-col="status"]/ancestor::tr//button[@type="submit"]');
```

### Match exactly one element

When a locator matches several elements, narrow its scope. Do not add `.first()` or `.nth()` just to silence a strictness error.

```typescript
const product = (name: string) => getLocatorByRole('listitem').filter({ hasText: name });
await click(product('Sauce Labs Backpack').getByRole('button', { name: 'Add to cart' }));
```

### Assert dynamic text separately

Locate the element by something stable and put the changing text in the assertion. A failure then distinguishes "element missing" from "text changed".

```typescript
await expectElementToContainText(getLocatorByTestId('order-message'), /thank you for your order/i);
```

### Before committing a locator

1. Take it from the real page (codegen, DevTools or `playwright-cli`); never guess it.
2. Confirm it matches exactly one element.
3. Reload the page and confirm it still matches.
4. Define it in a page object, not in a spec file.

If an element has no good locator, prefer adding an `aria-label` or `data-testid` to the app over writing a complex selector.

### What to Avoid

```typescript
// DON'T: auto-generated IDs
await click('#ember-1234');
await click('#react-select-3-option-0');

// DON'T: positional selectors
await click('//tr[42]/td[3]/button');
await click('.form-group:nth-child(2) button');

// DON'T: timestamp or session-dependent values
await click('[data-id="item-1710612345"]');

// DON'T: deeply nested structural paths
await click('div > div > div > ul > li:nth-child(3) > a');

// DON'T: class names from CSS frameworks (change on rebuild)
await click('.css-1a2b3c');
await click('.MuiButton-root-123');
```

## Key Concept: Visible by Default

`getVisibleLocator()` (and by extension all action functions) filters to only visible elements by default. This prevents accidentally interacting with hidden duplicates.

```typescript
// Returns locator filtered to visible elements
const loc = getVisibleLocator('#submit');

// Equivalent to:
const loc = getLocator('#submit', { onlyVisible: true });

// To include hidden elements:
const loc = getLocator('#submit', { onlyVisible: false });
```

## Locator Functions

### `getLocator(input: string | Locator, options?: LocatorOptions): Locator`

Core function. If `input` is a string, creates a locator via `page.locator(input)`. If `input` is already a Locator, returns it as-is. When `onlyVisible: true`, appends `visible=true` filter.

### `getVisibleLocator(input: string | Locator, options?: LocatorOptions): Locator`

Same as `getLocator` but defaults to `onlyVisible: true`. This is what action functions use internally.

### `getLocatorByTestId(testId: string | RegExp): Locator`

Uses `page.getByTestId()`. The test ID attribute is configured in `playwright.config.ts` (defaults to `data-testid`).

### `getLocatorByText(text: string | RegExp, options?: GetByTextOptions): Locator`

Uses `page.getByText()`. Finds elements by their text content.

### `getLocatorByRole(role: GetByRoleTypes, options?: GetByRoleOptions): Locator`

Uses `page.getByRole()`. Finds elements by ARIA role.

```typescript
const btn = getLocatorByRole('button', { name: 'Submit' });
const link = getLocatorByRole('link', { name: /learn more/i });
```

### `getLocatorByLabel(text: string | RegExp, options?: GetByRoleOptions): Locator`

Uses `page.getByLabel()`. Finds form elements by their associated label.

### `getLocatorByPlaceholder(text: string | RegExp, options?: GetByPlaceholderOptions): Locator`

Uses `page.getByPlaceholder()`. Finds input elements by placeholder text.

### `getAllLocators(input: string | Locator, options?): Promise<Locator[]>`

Returns all matching locators as an array. Waits for at least the first element to be attached before resolving.

Options include `waitForLocator?: boolean` (default `true`) and `timeout?: number`.

## Frame Functions

### `getFrame(frameSelector: FrameOptions, options?): Frame | null`

Gets a Frame by name or URL. Throws if not found unless `{ force: true }`.

```typescript
const frame = getFrame({ name: 'my-iframe' });
const frame = getFrame({ url: /embed/ });
```

### `getFrameLocator(frameInput: string | FrameLocator): FrameLocator`

Gets a FrameLocator from a selector or existing FrameLocator.

### `getLocatorInFrame(frameInput, input): Locator`

Gets a locator for an element inside a frame.

```typescript
const btn = getLocatorInFrame('#my-iframe', '#submit-btn');
await click(btn); // Works with action utils
```

## Option Types

```typescript
type LocatorOptions = PlaywrightLocatorOptions & { onlyVisible?: boolean };
type LocatorWaitOptions = { waitForLocator?: boolean } & TimeoutOption;
type GetByTextOptions = PlaywrightGetByTextOptions & { onlyVisible?: boolean };
type GetByRoleTypes = PlaywrightGetByRoleTypes & { onlyVisible?: boolean };
type GetByRoleOptions = PlaywrightGetByRoleOptions & { onlyVisible?: boolean };
type GetByPlaceholderOptions = PlaywrightGetByPlaceholderOptions & { onlyVisible?: boolean };
type FrameOptions = PlaywrightFrameOptions; // { name?: string, url?: string | RegExp }
```
