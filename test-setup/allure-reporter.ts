/**
 * Allure reporter that groups tests without any extra code in the specs:
 * - Feature: the outermost test.describe() title
 * - Story: the requirement ID that starts the test title, for example REQ-01
 * - Severity: critical for @smoke tests, normal for the rest
 *
 * Allure counts a test marked with test.fail() as passed. Here it counts as failed, in the "known bug" category of
 * allurerc.mjs, so the report shows requirements that the app does not meet. The Playwright run itself stays green.
 */
import * as fs from 'fs';
import AllureReporter from 'allure-playwright';
import type { FullConfig, TestCase, TestError, TestResult } from '@playwright/test/reporter';

const RESULTS_DIR = 'allure-results';

const withoutTags = (title: string): string => title.replace(/\s*@[\w-]+/g, '').trim();

function getLabels(test: TestCase): TestCase['annotations'] {
  const [, project, file, ...titles] = test.titlePath();
  const feature = project === 'setup' ? 'Login setup' : withoutTags(titles.length > 1 ? titles[0] : file);
  const requirement = /^[A-Z]+-\d+/.exec(test.title)?.[0];
  return [
    { type: 'allure.label.feature', description: feature },
    { type: 'allure.label.severity', description: test.tags.includes('@smoke') ? 'critical' : 'normal' },
    ...(requirement ? [{ type: 'allure.label.story', description: requirement }] : []),
  ];
}

const isKnownBug = (test: TestCase, result: TestResult): boolean =>
  test.expectedStatus === 'failed' && result.status === 'failed';

// Returns a changed view of the object, because the other reporters share the original
const withChanges = <T extends object>(original: T, changes: Partial<T>): T =>
  Object.assign(Object.create(original) as T, changes);

export default class ProjectAllureReporter extends AllureReporter {
  constructor() {
    super({}); // writes to RESULTS_DIR by default
  }

  override onConfigure(config: FullConfig): void {
    // Allure adds to earlier results, which would count the same test more than once
    fs.rmSync(RESULTS_DIR, { recursive: true, force: true });
    super.onConfigure(config);
  }

  override onTestBegin(test: TestCase, result: TestResult): void {
    super.onTestBegin(withChanges(test, { annotations: [...test.annotations, ...getLabels(test)] }), result);
  }

  override async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    if (!isKnownBug(test, result)) return super.onTestEnd(test, result);

    const reason = test.annotations.find(({ type }) => type === 'fail')?.description ?? 'no description';
    const error: TestError = {
      ...result.errors[0],
      message: `Known bug: ${reason}\n\n${result.errors[0]?.message ?? ''}`,
    };
    return super.onTestEnd(
      withChanges(test, { expectedStatus: 'passed' }),
      withChanges(result, { error, errors: [error, ...result.errors.slice(1)] }),
    );
  }
}
