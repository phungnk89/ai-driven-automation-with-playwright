#!/usr/bin/env node
/**
 * Summarizes flaky tests from a Playwright JSON reporter file.
 *
 * Usage:
 *   node scripts/flaky-report.mjs [path/to/results.json]
 *
 * Defaults to `test-results/results.json`. Writes a Markdown summary to stdout
 * and, when running in GitHub Actions, appends it to GITHUB_STEP_SUMMARY.
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const reportPath = path.resolve(process.argv[2] ?? 'test-results/results.json');

if (!existsSync(reportPath)) {
  console.log(`No Playwright JSON report found at ${reportPath}; skipping flaky report.`);
  process.exit(0);
}

let report;
try {
  report = JSON.parse(readFileSync(reportPath, 'utf8'));
} catch (error) {
  console.error(`Could not parse ${reportPath}: ${error.message}`);
  process.exit(1);
}

const rows = [];

function walk(suite, titlePath, file) {
  const nextPath = suite.title ? [...titlePath, suite.title] : titlePath;
  const suiteFile = suite.file ?? file;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const results = test.results ?? [];
      const attempts = results.length;
      const finalStatus = results.at(-1)?.status ?? test.status;
      const retried = attempts > 1;
      const flaky = test.status === 'flaky' || (retried && finalStatus === 'passed');
      if (!flaky) continue;
      rows.push({
        title: [...nextPath, spec.title].join(' › '),
        project: test.projectName ?? 'unknown',
        attempts,
        finalStatus,
        file: suiteFile ?? '',
      });
    }
  }
  for (const child of suite.suites ?? []) {
    walk(child, nextPath, suiteFile);
  }
}

for (const suite of report.suites ?? []) {
  walk(suite, [], suite.file ?? '');
}

const stats = report.stats ?? {};
const lines = [
  '## Flaky test report',
  '',
  `- Expected/passed: ${stats.expected ?? 0}`,
  `- Unexpected/failed: ${stats.unexpected ?? 0}`,
  `- Skipped: ${stats.skipped ?? 0}`,
  `- Flaky: ${rows.length || stats.flaky || 0}`,
  '',
];

if (rows.length === 0) {
  lines.push('No flaky tests were detected in this run.');
} else {
  lines.push('| Project | Test | Attempts | File |');
  lines.push('| --- | --- | --- | --- |');
  for (const row of rows) {
    lines.push(
      `| ${row.project} | ${row.title.replace(/\|/g, '\\|')} | ${row.attempts} | ${row.file} |`,
    );
  }
}

const markdown = `${lines.join('\n')}\n`;
console.log(markdown);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
}
