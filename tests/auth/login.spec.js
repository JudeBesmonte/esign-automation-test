import { expect, test } from '@playwright/test';

test('invalid credentials show an authentication failure', async ({ page }) => {
  await page.goto('/auth/login');

  await page.getByRole('textbox', { name: 'Email' }).fill(
    'invalid.qa@example.com'
  );
  await page.getByRole('textbox', { name: 'Password' }).fill(
    'not-the-test-password'
  );
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login/);
});

test('owner account signs in and can open envelopes', async ({ page }) => {
  const email = process.env.E2E_OWNER_EMAIL || 'demo_user1@email.com';
  const password = process.env.E2E_OWNER_PASSWORD || 'demo_password';

  await page.goto('/auth/login');
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();

  await page.waitForURL(/\/(envelopes|auth\/signature)(\?|$)/);

  if (page.url().includes('/auth/signature')) {
    await page.getByRole('button', { name: 'Skip for Now' }).click();
  }

  await page.goto('/envelopes');
  await expect(page).toHaveURL(/\/envelopes$/);
  await expect(
    page.getByRole('heading', { name: 'Envelopes', exact: true })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'New Envelope' })).toBeVisible();
});
