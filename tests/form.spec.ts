import { test, expect, type Page } from '@playwright/test';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

/** Each test gets its own made-up IP, so the per-IP limit does not mix tests up (works on the dev server only). */
const ownIp = async (page: Page) => {
  const ip = 'test-' + Math.random().toString(36).slice(2);
  await page.route('**/api/book', (r) => r.continue({ headers: { ...r.request().headers(), 'x-test-ip': ip } }));
};
const open = async (page: Page) => {
  await ownIp(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.getElementById('book')!.scrollIntoView(); });
};
const fillGood = async (page: Page, name = 'Test Person') => {
  await page.fill('#name', name);
  await page.fill('#phone', '+91 98470 12345');
  await page.selectOption('#goal', 'Sports nutrition');
  await page.check('#m2');
  await page.check('#consent');
};
/** Fake emails (written by the dev server to .mail/) that contain this text. */
const mailsWith = (text: string) =>
  (existsSync('.mail') ? readdirSync('.mail') : []).map((f) => readFileSync(`.mail/${f}`, 'utf8')).filter((m) => m.includes(text));
const unique = (label: string) => `${label} ${Math.random().toString(36).slice(2, 8)}`;

test.describe.configure({ mode: 'serial' });

test('empty form: every error shows next to its field, focus goes to the first', async ({ page }) => {
  await open(page);
  await page.click('#f button[type=submit]');
  await expect(page.locator('#name-err')).toHaveText('Enter your name.');
  await expect(page.locator('#phone-err')).toHaveText('Enter a phone number with at least 10 digits.');
  await expect(page.locator('#cerr')).toHaveText('Tick this box so we can contact you.');
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#name')).toBeFocused();
});

test('wrong phone: only the phone error, and it clears once fixed', async ({ page }) => {
  await open(page);
  await fillGood(page);
  await page.fill('#phone', '98 47');
  await page.click('#f button[type=submit]');
  await expect(page.locator('#phone-err')).toHaveText('Enter a phone number with at least 10 digits.');
  await expect(page.locator('#name-err')).toBeEmpty();
  await expect(page.locator('#phone')).toBeFocused();
  await page.fill('#phone', '9847012345');
  await expect(page.locator('#phone-err')).toBeEmpty();
  // more than 15 digits is also wrong
  await page.fill('#phone', '1234567890123456');
  await page.click('#f button[type=submit]');
  await expect(page.locator('#phone-err')).not.toBeEmpty();
});

test('success: thank you message, the form is cleared, and one email is written', async ({ page }) => {
  const name = unique('Success');
  await open(page);
  await page.selectOption('#plan', 'Family plan');
  await page.waitForTimeout(3100); // a person needs at least 3 s
  await fillGood(page, name);
  await page.click('#f button[type=submit]');
  await expect(page.locator('#msg')).toHaveText(/Thank you\. We will call or message you to fix a time\./);
  await expect(page.locator('#name')).toHaveValue('');
  await expect.poll(() => mailsWith(name).length).toBe(1);
  const text = mailsWith(name)[0]!;
  expect(text).toContain(`Name: ${name}`);
  expect(text).toContain('Plan: Family plan');
  expect(text).toContain('How would you like to talk? Phone');
});

test('server failure: says it was not sent and keeps what was typed', async ({ page }) => {
  await page.route('**/api/book', (r) => r.fulfill({ status: 502, contentType: 'application/json', body: '{"ok":false,"error":"send"}' }));
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3100);
  await fillGood(page);
  await page.click('#f button[type=submit]');
  await expect(page.locator('#msg')).toContainText('Sorry, your enquiry was not sent');
  await expect(page.locator('#name')).toHaveValue('Test Person');
  await expect(page.locator('#phone')).toHaveValue('+91 98470 12345');
  await expect(page.locator('#f button[type=submit]')).toBeEnabled();
});

test('network down: same honest message', async ({ page }) => {
  await page.route('**/api/book', (r) => r.abort());
  await page.goto('/', { waitUntil: 'networkidle' });
  await fillGood(page);
  await page.click('#f button[type=submit]');
  await expect(page.locator('#msg')).toContainText('was not sent');
  await expect(page.locator('#name')).toHaveValue('Test Person');
});

test('the spam trap sends nothing', async ({ page }) => {
  const name = unique('Trap');
  await open(page);
  await page.waitForTimeout(3100);
  await fillGood(page, name);
  await page.locator('#website').evaluate((i: HTMLInputElement) => { i.value = 'http://spam.example'; });
  await page.click('#f button[type=submit]');
  await expect(page.locator('#msg')).toContainText('Thank you');
  await page.waitForTimeout(500);
  expect(mailsWith(name)).toHaveLength(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the form still submits and the server answers with a page', async ({ page }) => {
    const name = unique('NoScript');
    await ownIp(page);
    await page.goto('/');
    await page.fill('#name', name);
    await page.fill('#phone', '9847012345');
    await page.check('#consent');
    await page.click('#f button[type=submit]');
    await expect(page.locator('h1')).toHaveText('Thank you');
    expect(mailsWith(name)).toHaveLength(1);
  });
});
