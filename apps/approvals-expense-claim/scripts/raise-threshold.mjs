// Turns the approval package into its second delivery: finance review starts above $1,500 instead of $1,000.
// Usage: node scripts/raise-threshold.mjs <app>/approvals/expense-claim
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir)
  throw new Error(
    'Pass the approvals/expense-claim directory of the application',
  );
const edit = (file, replacements) => {
  const path = join(dir, file);
  let text = readFileSync(path, 'utf8');
  for (const [from, to] of replacements) {
    if (!text.includes(from))
      throw new Error(`${file} does not contain ${from}`);
    text = text.replaceAll(from, to);
  }
  writeFileSync(path, text);
};
edit('flow.json', [
  ['over1k', 'over1500'],
  ['values.amount > 1000', 'values.amount > 1500'],
]);
edit('locales/en-US.json', [
  ['br.big.over1k', 'br.big.over1500'],
  ['$1,000', '$1,500'],
]);
edit('locales/zh-CN.json', [
  ['br.big.over1k', 'br.big.over1500'],
  ['1000 美元', '1500 美元'],
]);
edit('tests/route/small.test.json', [
  ['"amount": 1000', '"amount": 1500'],
  ['$1,000', '$1,500'],
]);
edit('tests/route/large.test.json', [['$1,000', '$1,500']]);
edit('tests/route/request-info.test.json', [
  ['"amount": 1240', '"amount": 1640'],
]);
console.log('Finance review now starts above $1,500');
