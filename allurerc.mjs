// Overview report with charts: npm run report:allure
import { defineConfig } from 'allure';

// Saving the login session is not a test case, so show it only when it fails.
// Also runs on past results, which have labels but no parameters
const isPassedLoginSetup = ({ labels, status }) =>
  ['passed', 'skipped'].includes(status) &&
  labels.some(({ name, value }) => name === 'feature' && value === 'Login setup');

export default defineConfig({
  name: 'Báo cáo test e2e',
  output: 'allure-report',
  resultsDir: 'allure-results',
  // Serve on this machine only, not on the whole network
  host: '127.0.0.1',
  // Feeds the trend charts. Kept outside allure-report, which is rebuilt every time
  historyPath: '.allure/history.jsonl',
  historyLimit: 30,
  categories: [
    { name: 'Bug đã biết', matchers: { statuses: ['failed'], message: /^Known bug: / }, groupByMessage: true },
    { name: 'Lỗi mới, cần xem', matchers: { statuses: ['failed', 'broken'] }, groupByMessage: true },
  ],
  plugins: {
    awesome: {
      options: {
        singleFile: true, // one HTML file, easy to send
        groupBy: ['feature', 'story'],
        sections: ['charts'],
        defaultSection: 'charts',
        filter: test => !isPassedLoginSetup(test),
        charts: [
          { type: 'currentStatus', title: 'Kết quả lần chạy này' },
          {
            type: 'testResultSeverities',
            title: 'Theo mức độ (critical là @smoke)',
            levels: ['critical', 'normal'],
            statuses: ['passed', 'failed', 'broken', 'skipped'],
          },
          { type: 'successRateDistribution', title: 'Tỷ lệ đạt theo tính năng và yêu cầu' },
          { type: 'durations', title: 'Thời gian chạy' },
          { type: 'statusDynamics', title: 'Kết quả qua các lần chạy' },
          { type: 'testBaseGrowthDynamics', title: 'Số test thêm và bớt' },
        ],
      },
    },
  },
});
