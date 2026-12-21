// Shared browser helpers: 1440x900 viewport at device scale 2, English UI.
const { chromium } = require('@playwright/test');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:13000';
const BASE = `${APP_URL}/main`;
const ORIGIN = new URL(APP_URL).origin;
const OUT = process.env.SHOTS_DIR || 'screenshots';
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Demo12345!';
const PEOPLE = ['alice', 'mike', 'fiona', 'carol'];

let browser;
async function session(who) {
  browser ??= await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
  );
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: 'en-US',
    timezoneId: 'America/New_York',
  });
  const [email, password] =
    who === 'admin'
      ? [process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD]
      : [`${who}@example.com`, DEMO_PASSWORD];
  if (!PEOPLE.includes(who) && who !== 'admin')
    throw new Error(`Unknown person ${who}`);
  const response = await context.request.post(
    `${BASE}/api/auth/sign-in/email`,
    { data: { email, password }, headers: { origin: ORIGIN } },
  );
  if (!response.ok())
    throw new Error(`Sign-in failed for ${who}: ${response.status()}`);
  return context.newPage();
}
async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
}
async function shot(page, name) {
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('captured', name);
}
async function close() {
  await browser?.close();
}
module.exports = { session, open, shot, close };
