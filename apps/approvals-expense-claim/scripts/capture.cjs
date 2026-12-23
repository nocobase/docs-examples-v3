// Captures the remaining screenshots after demo-data.cjs and the second delivery (V2).
const { session, open, shot, close } = require('./lib.cjs');

(async () => {
  const carol = await session('carol');
  await open(carol, '/approvals/cc');
  await shot(carol, 'center-cc');

  const alice = await session('alice');
  await open(alice, '/approvals/mine');
  await shot(alice, 'center-mine');
  await open(alice, '/approvals/4');
  await shot(alice, 'document-returned');

  const admin = await session('admin');
  await open(admin, '/settings/approvals/flows');
  await shot(admin, 'admin-flows');
  await open(admin, '/settings/approvals/items');
  await shot(admin, 'admin-items');
  const designer = '/settings/approvals/flows/expense-claim/1/';
  await open(admin, designer + 'flow');
  await shot(admin, 'designer-flow');
  await admin.getByText('Manager review').first().click();
  await admin.waitForTimeout(1000);
  await shot(admin, 'designer-assignee');
  await open(admin, designer + 'flow');
  await admin.getByText('Finance review').first().click();
  await admin.waitForTimeout(1000);
  await admin.getByRole('tab', { name: 'Fields', exact: true }).last().click();
  await shot(admin, 'designer-permissions');
  await open(admin, designer + 'fields');
  await shot(admin, 'designer-form-fields');
  await open(admin, designer + 'notifications');
  await shot(admin, 'designer-notifications');
  await open(admin, '/settings/approvals/flows/expense-claim/2/flow');
  await admin.getByRole('button', { name: 'Version history' }).click();
  await admin.waitForTimeout(1000);
  await admin.getByRole('button', { name: 'Actions of V2' }).first().click();
  await shot(admin, 'version-history');
  await close();
})().catch(async (error) => {
  console.error(error);
  await close();
  process.exit(1);
});
