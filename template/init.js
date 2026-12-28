/**
 * Turns a fresh copy of this template into a new project. Run once: npm run init-project
 * Without prompts: npm run init-project -- --name my-app --url https://staging.example.com --test-id data-testid
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline/promises');
const { parseArgs } = require('util');

const ROOT = path.resolve(__dirname, '..');
const STARTER = path.join(__dirname, 'starter');
const at = file => path.join(ROOT, file);
const read = file => fs.readFileSync(at(file), 'utf8');
const write = (file, text) => fs.writeFileSync(at(file), text);

// The saucedemo sample, and documents that only describe the original template
const REMOVE = [
  'requirements/checkout',
  'specs/checkout-test-plan.md',
  'tests/pages/cart-page-class.ts',
  'tests/pages/checkout-complete-page-class.ts',
  'tests/pages/checkout-information-page-class.ts',
  'tests/pages/checkout-overview-page-class.ts',
  'tests/pages/item-list-page-class.ts',
  'tests/pages/login-page-class.ts',
  'tests/pages/mini-cart-class.ts',
  'tests/pages/products-page-class.ts',
  'tests/specs/checkout.spec.ts',
  'tests/specs/login-using-storage-states.spec.ts',
  'tests/specs/login-without-storage-states.spec.ts',
  'tests/specs/parameterised-tests.spec.ts',
  'tests/testdata/sauce-demo-test-data.ts',
  'docs/CustomizeFrameworkSetup.md',
  'docs/ExecutingTests.md',
  'docs/FAQs.md',
  'docs/POMComparision.md',
  'docs/ProjectInstallationAndUpdateGuide.md',
  'docs/ProjectStructure.md',
  'docs/UpgradingNodeAndNPM.md',
  'docs/WhyPlaywright.md',
  'docs/images',
  'playwright/.auth',
  'template',
];

function git(...args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

function stop(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

const toName = text =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function toUrl(text) {
  try {
    const url = new URL(text);
    return /^https?:$/.test(url.protocol) && !url.username ? url.href.replace(/\/$/, '') : null;
  } catch {
    return null;
  }
}

const toAttribute = text => (/^[a-z][a-z0-9-]*$/.test(text) ? text : null);

async function getAnswers() {
  const { values } = parseArgs({
    options: { name: { type: 'string' }, url: { type: 'string' }, 'test-id': { type: 'string' } },
  });
  const questions = [
    { key: 'name', text: 'Tên dự án', fallback: path.basename(ROOT), parse: toName, error: 'Tên không hợp lệ' },
    {
      key: 'url',
      text: 'URL môi trường test',
      parse: toUrl,
      error: 'Cần URL đầy đủ, ví dụ https://staging.example.com',
    },
    {
      key: 'test-id',
      text: 'Thuộc tính test ID',
      fallback: 'data-testid',
      parse: toAttribute,
      error: 'Thuộc tính không hợp lệ',
    },
  ];
  const interactive = process.stdin.isTTY && Object.keys(values).length === 0;
  const terminal = interactive ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  const answers = {};
  for (const { key, text, fallback, parse, error } of questions) {
    for (;;) {
      const typed = terminal ? await terminal.question(`${text}${fallback ? ` (${fallback})` : ''}: `) : values[key];
      answers[key] = parse((typed ?? '').trim() || fallback || '');
      if (answers[key]) break;
      if (!terminal) stop(`--${key}: ${error}`);
      console.log(error);
    }
  }
  terminal?.close();
  return answers;
}

function copyStarter() {
  for (const entry of fs.readdirSync(STARTER, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const source = path.join(entry.parentPath, entry.name);
    const target = at(path.relative(STARTER, source).replace(/\.tpl$/, ''));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  }
}

function updateConfig({ url, 'test-id': testId }) {
  let text = read('project.config.ts');
  const quote = value => `'${value.replace(/['\\]/g, '\\$&')}'`;
  const values = { baseUrl: quote(url), testIdAttribute: quote(testId), loginSetup: 'false', sessionCookieName: "''" };
  for (const [key, value] of Object.entries(values)) {
    text = text.replace(new RegExp(`^(  ${key}: ).*,$`, 'm'), (_, start) => `${start}${value},`);
  }
  write('project.config.ts', text);
}

function updatePackage(name) {
  const manifest = JSON.parse(read('package.json'));
  const templateUrl = manifest.repository.url;
  for (const key of ['description', 'keywords', 'license', 'repository', 'author', 'homepage', 'bugs'])
    delete manifest[key];
  delete manifest.scripts['init-project'];
  const { name: _name, version: _version, ...rest } = manifest;
  write('package.json', `${JSON.stringify({ name, version: '0.1.0', private: true, ...rest }, null, 2)}\n`);

  const lock = JSON.parse(read('package-lock.json'));
  for (const target of [lock, lock.packages['']]) Object.assign(target, { name, version: '0.1.0' });
  delete lock.packages[''].license;
  write('package-lock.json', `${JSON.stringify(lock, null, 2)}\n`);
  return templateUrl;
}

function updateReadme(name) {
  const text = read('README.md')
    .replace(/^# .*$/m, `# ${name}`)
    .replace(
      /^Template viết test e2e.*$/m,
      `Test e2e cho ${name}, viết bằng Playwright + TypeScript. Test được viết với AI theo quy ước trong CLAUDE.md.`,
    )
    .replace(/<!-- template-only:start -->[\s\S]*?<!-- template-only:end -->\n*/g, '');
  write('README.md', `${text.trimEnd()}\n`);
}

// A clone still points at the template: keep it for updates, but make pushing to it impossible
function detachFromTemplate(templateUrl) {
  const repository = url =>
    (url ?? '')
      .toLowerCase()
      .replace(/\.git$/, '')
      .split(/[/:]/)
      .slice(-2)
      .join('/');
  if (repository(git('remote', 'get-url', 'origin')) !== repository(templateUrl)) return false;
  if (git('remote', 'rename', 'origin', 'template') === null) return false;
  git('remote', 'set-url', '--push', 'template', 'DISABLED');
  return true;
}

async function main() {
  const changes = git('status', '--porcelain', '--', '.', ':!package-lock.json');
  if (changes) stop(`Hãy commit hoặc bỏ các thay đổi sau trước, vì lệnh này sẽ xóa code mẫu:\n${changes}`);

  const answers = await getAnswers();
  copyStarter();
  updateConfig(answers);
  updateReadme(answers.name);
  const detached = detachFromTemplate(updatePackage(answers.name));
  if (!fs.existsSync(at('.env'))) fs.copyFileSync(at('.env.example'), at('.env'));
  for (const file of REMOVE) fs.rmSync(at(file), { recursive: true, force: true });

  console.log(`
Đã khởi tạo "${answers.name}" cho ${answers.url}

Tiếp theo:
  1. npm run test                 kiểm tra trang chủ mở được
  2. Điền tài khoản test vào .env
  3. git add -A && git commit -m "chore: initialize project"${
    detached
      ? `
  4. git remote add origin <URL repo mới của bạn>
     git push -u origin main

Remote của template đã đổi tên thành "template" và bị chặn push.`
      : ''
  }
`);
}

main().catch(error => stop(error.stack));
