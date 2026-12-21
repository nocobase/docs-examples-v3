// Starts and handles the demo expense claims through the user interface.
// Run once on a fresh application right after V1 is imported. Captures the screenshots that need a document mid-flow.
const { session, open, shot, close } = require('./lib.cjs');

const claims = [
  {
    title: 'Conference trip to Berlin',
    type: 'Travel',
    amount: 1850,
    description: 'Flights and two hotel nights for the European Retail Summit',
  },
  {
    title: 'Client lunch with Northwind Traders',
    type: 'Meals',
    amount: 186.4,
    description: 'Quarterly account review lunch',
  },
  {
    title: 'Ergonomic keyboard',
    type: 'Office supplies',
    amount: 129,
    description: 'Replacement keyboard for the support desk',
  },
  {
    title: 'Team offsite catering',
    type: 'Meals',
    amount: 640,
    description: 'Lunch for 16 people at the planning day',
  },
  {
    title: 'Trade show booth rental',
    type: 'Travel',
    amount: 2400,
    description: 'Booth space at the Spring Home Goods Fair',
  },
];

async function fill(page, claim) {
  await open(page, '/approvals/new/expense-claim');
  await page.getByLabel('Title').fill(claim.title);
  await page.getByLabel('Expense type').click();
  await page.getByRole('option', { name: claim.type }).click();
  await page.getByLabel('Amount').fill(String(claim.amount));
  if (claim.description)
    await page.getByLabel('Description').fill(claim.description);
  await page.waitForTimeout(500);
}

async function act(page, id, action, comment, { target, capture } = {}) {
  await open(page, `/approvals/${id}`);
  await page.getByRole('button', { name: action, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  if (target !== undefined) await dialog.getByRole('radio').nth(target).check();
  if (comment) await dialog.locator('textarea').fill(comment);
  if (capture) {
    await shot(page, capture);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    return;
  }
  await dialog.getByRole('button', { name: `Confirm: ${action}` }).click();
  await page.waitForTimeout(1500);
}

(async () => {
  // A person reviews V1 in the designer and enables the approval for submissions.
  const admin = await session('admin');
  await open(admin, '/settings/approvals/flows/expense-claim/1/flow');
  await admin.getByRole('button', { name: 'Enable', exact: true }).click();
  await admin.waitForTimeout(1500);
  // Approvals Pro asks for confirmation, with the change summary and an option to enable the flow too.
  const confirm = admin.getByRole('dialog');
  if (await confirm.count()) {
    await confirm
      .getByRole('checkbox', { name: 'Also enable this approval flow' })
      .check();
    await shot(admin, 'pro-enable-version');
    await confirm.getByRole('button', { name: 'Enable', exact: true }).click();
    await admin.waitForTimeout(1500);
  }

  const alice = await session('alice');
  await fill(alice, claims[0]);
  await shot(alice, 'start-form');
  await alice.getByRole('button', { name: 'Submit' }).click();
  await alice.waitForTimeout(1500);
  for (const claim of claims.slice(1)) {
    await fill(alice, claim);
    await alice.getByRole('button', { name: 'Submit' }).click();
    await alice.waitForTimeout(1500);
  }
  await fill(alice, {
    title: 'Taxi to the airport',
    type: 'Travel',
    amount: 58,
  });
  await alice.getByRole('button', { name: 'Save draft' }).click();
  await alice.waitForTimeout(1500);

  const mike = await session('mike');
  await open(mike, '/approvals/pending');
  await shot(mike, 'center-pending');
  await open(mike, '/approvals/1');
  await mike
    .getByPlaceholder('Optional; required to reject or return')
    .fill("Approved, the summit is in this year's plan.");
  await shot(mike, 'document-handler');
  await act(mike, 1, 'Approve', "Approved, the summit is in this year's plan.");
  await act(mike, 2, 'Approve', '');
  await act(mike, 3, 'Approve', 'Fine.');
  await act(mike, 5, 'Approve', 'OK for the booth.');
  await act(
    mike,
    4,
    'Return',
    'Please attach the headcount list and split the drinks out.',
  );

  const fiona = await session('fiona');
  await act(
    fiona,
    5,
    'Return',
    'The booth price is above the quote, please confirm with Mike.',
    { target: 1, capture: 'return-dialog' },
  );
  await act(fiona, 1, 'Approve', 'Within the travel budget.');
  await close();
})().catch(async (error) => {
  console.error(error);
  await close();
  process.exit(1);
});
