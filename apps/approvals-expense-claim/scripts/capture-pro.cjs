// Approvals Pro screenshots. Needs @nocobase/app-plugin-approvals-pro registered.
//   node scripts/capture-pro.cjs people    after demo-data.cjs: transfer and approval delegation
//   node scripts/capture-pro.cjs design    after the second delivery (V2 candidate): Git deliveries, designer editing,
//                                          comparing and using V2
//   node scripts/capture-pro.cjs signer    after V2 is in use: a new claim and the add-signer dialog
const { session, open, shot, close } = require('./lib.cjs');

async function people() {
  const fiona = await session('fiona');
  await open(fiona, '/approvals/5');
  await fiona.getByRole('button', { name: 'More', exact: true }).last().click();
  await fiona.getByRole('menuitem', { name: 'Transfer' }).click();
  const dialog = fiona.getByRole('dialog');
  await dialog.waitFor();
  await dialog.getByText('Carol Davis').click();
  await dialog.locator('textarea').fill('Carol handles booth contracts this month.');
  await shot(fiona, 'pro-transfer-dialog');
  await dialog.getByRole('button', { name: 'Cancel' }).click();

  const mike = await session('mike');
  await open(mike, '/approvals/delegations');
  await mike.getByRole('button', { name: 'New delegation' }).first().click();
  const form = mike.getByRole('dialog');
  await form.waitFor();
  await form.getByPlaceholder('Search by name').pressSequentially('Alice', { delay: 50 });
  await form.getByText('Alice Chen', { exact: true }).click();
  // The dates default to the coming days.
  await shot(mike, 'pro-delegation-new');
  await form.getByRole('button', { name: 'Save' }).click();
  await mike.waitForTimeout(1500);
  await open(mike, '/approvals/delegations');
  await shot(mike, 'pro-delegations');
}

async function more(page, item) {
  await page.getByRole('button', { name: /More|Actions/ }).last().click();
  await page.getByRole('menuitem', { name: item }).click();
  await page.waitForTimeout(1200);
}

async function design() {
  const admin = await session('admin');
  const designer = '/settings/approvals/flows/expense-claim/2/';
  await open(admin, designer + 'flow');
  await shot(admin, 'designer-flow');
  await admin.getByText('Manager review').first().click();
  await admin.waitForTimeout(1000);
  await shot(admin, 'designer-assignee');
  // Online editing of the delivered candidate: let finance ask for feedback and add signers.
  await admin.getByText('Finance review').first().click();
  await admin.waitForTimeout(1000);
  for (const name of ['Ask for feedback', 'Adding signers']) {
    const toggle = admin.getByRole('switch', { name });
    if ((await toggle.getAttribute('aria-checked')) !== 'true') await toggle.click();
    await admin.waitForTimeout(800);
  }
  await admin.getByRole('switch', { name: 'Adding signers' }).scrollIntoViewIfNeeded();
  await shot(admin, 'pro-designer-actions');
  await admin.getByRole('tab', { name: 'Fields', exact: true }).last().click();
  await shot(admin, 'designer-permissions');
  await open(admin, designer + 'fields');
  await shot(admin, 'designer-form-fields');
  await open(admin, designer + 'notifications');
  await shot(admin, 'designer-notifications');

  await open(admin, designer + 'flow');
  await more(admin, 'Version history');
  const history = admin.getByRole('dialog');
  await history.getByText('Git deliveries').click();
  await admin.waitForTimeout(1000);
  await shot(admin, 'pro-version-history');
  await history.getByText('Compare with current V1').click();
  await admin.waitForTimeout(1500);
  await shot(admin, 'pro-compare');
  await open(admin, designer + 'flow');
  await admin.getByRole('button', { name: 'Use this version' }).click();
  const confirm = admin.getByRole('dialog');
  await confirm.waitFor();
  await admin.waitForTimeout(1000);
  await shot(admin, 'pro-use-version');
  await confirm.getByRole('button', { name: /Use this version|Set as current version|Enable/ }).last().click();
  await admin.waitForTimeout(1500);
}

async function signer() {
  const alice = await session('alice');
  await open(alice, '/approvals/new/expense-claim');
  await alice.getByLabel('Title').fill('Booth freight for the Spring Home Goods Fair');
  await alice.getByLabel('Expense type').click();
  await alice.getByRole('option', { name: 'Travel' }).click();
  await alice.getByLabel('Amount').fill('1720');
  await alice.getByRole('button', { name: 'Submit' }).click();
  await alice.waitForURL(/\/approvals\/\d+/);
  await alice.waitForTimeout(1500);
  const path = new URL(alice.url()).pathname.replace(/^.*?\/approvals\//, '/approvals/');

  const mike = await session('mike');
  await open(mike, path);
  await mike.getByRole('button', { name: 'Approve', exact: true }).click();
  await mike.getByRole('dialog').getByRole('button', { name: 'Confirm: Approve' }).click();
  await mike.waitForTimeout(1500);

  const fiona = await session('fiona');
  await open(fiona, path);
  await fiona.getByRole('button', { name: 'More', exact: true }).last().click();
  await fiona.waitForTimeout(600);
  await shot(fiona, 'pro-task-more');
  await fiona.getByRole('menuitem', { name: 'Add signer' }).click();
  const add = fiona.getByRole('dialog');
  await add.waitFor();
  await add.getByText('Carol Davis').first().click();
  await add.locator('textarea').first().fill('Please confirm the freight quote matches the booth contract.');
  await shot(fiona, 'add-signer-dialog');
  await add.getByRole('button', { name: 'Cancel' }).click();

  // The example plugin's custom action: ask an earlier reviewer, who replies from the header.
  await fiona.getByRole('button', { name: 'Ask for feedback' }).click();
  const ask = fiona.getByRole('dialog');
  await ask.waitFor();
  await ask.getByText('Mike Brown').first().click();
  await ask.locator('textarea').fill('Was the freight included in the booth budget you approved?');
  await shot(fiona, 'custom-action-dialog');
  await ask.getByRole('button', { name: 'Ask for feedback' }).click();
  await fiona.waitForTimeout(1500);

  await open(mike, path);
  await mike.getByRole('button', { name: 'Reply to question' }).click();
  const reply = mike.getByRole('dialog');
  await reply.waitFor();
  await reply.getByRole('radio').first().check();
  await reply.locator('textarea').fill('Yes, freight was part of the booth budget.');
  await reply.getByRole('button', { name: 'Reply to question' }).click();
  await mike.waitForTimeout(1500);
  await open(fiona, path);
  await shot(fiona, 'custom-action-activity');
}

const steps = { people, design, signer };

(async () => {
  const step = steps[process.argv[2]];
  if (!step) throw new Error(`Usage: node scripts/capture-pro.cjs ${Object.keys(steps).join('|')}`);
  await step();
  await close();
})().catch(async (error) => {
  console.error(error);
  await close();
  process.exit(1);
});
