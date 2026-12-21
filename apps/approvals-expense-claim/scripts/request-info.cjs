// Runs the custom actions of server/providers/expense-feedback.ts through the user interface and captures them:
// Alice submits a claim over the finance threshold, Mike approves it, Fiona asks Mike for more information from
// the task's More menu, and Mike answers from the document header.
// Run after V1 (or V2) is the current version and enabled for submissions.
const { session, open, shot, close } = require('./lib.cjs');

(async () => {
  const alice = await session('alice');
  await open(alice, '/approvals/new/expense-claim');
  await alice
    .getByLabel('Title')
    .fill('Booth freight for the Spring Home Goods Fair');
  await alice.getByLabel('Expense type').click();
  await alice.getByRole('option', { name: 'Travel' }).click();
  await alice.getByLabel('Amount').fill('1720');
  await alice.getByRole('button', { name: 'Submit' }).click();
  await alice.waitForURL(/\/approvals\/\d+/);
  await alice.waitForTimeout(1500);
  const path = new URL(alice.url()).pathname.replace(
    /^.*?\/approvals\//,
    '/approvals/',
  );

  const mike = await session('mike');
  await open(mike, path);
  await mike.getByRole('button', { name: 'Approve', exact: true }).click();
  await mike
    .getByRole('dialog')
    .getByRole('button', { name: 'Confirm: Approve' })
    .click();
  await mike.waitForTimeout(1500);

  const fiona = await session('fiona');
  await open(fiona, path);
  await fiona.getByRole('button', { name: 'More', exact: true }).last().click();
  await fiona.waitForTimeout(600);
  await shot(fiona, 'custom-action-menu');
  await fiona.getByRole('menuitem', { name: 'Request info' }).click();
  const ask = fiona.getByRole('dialog');
  await ask.waitFor();
  await ask
    .locator('textarea')
    .fill('Was the freight included in the booth budget you approved?');
  await shot(fiona, 'custom-action-dialog');
  await ask.getByRole('button', { name: 'Request info' }).click();
  await ask.waitFor({ state: 'hidden' });
  await fiona.waitForTimeout(1000);

  await open(mike, path);
  await mike.getByRole('button', { name: 'Answer request' }).click();
  const answer = mike.getByRole('dialog');
  await answer.waitFor();
  await answer
    .locator('textarea')
    .fill('Yes, freight was part of the booth budget.');
  await answer.getByRole('button', { name: 'Answer request' }).click();
  await answer.waitFor({ state: 'hidden' });
  await mike.waitForTimeout(1000);

  await open(fiona, path);
  await shot(fiona, 'custom-action-activity');
  await close();
})().catch(async (error) => {
  console.error(error);
  await close();
  process.exit(1);
});
