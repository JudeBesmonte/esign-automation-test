import { expect, test } from '@playwright/test';
import path from 'node:path';

async function signInOwner(page) {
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
}

test('owner creates, reloads, and uploads a PDF to an envelope', async ({
  page,
}) => {
  await signInOwner(page);
  await page.goto('/envelopes');

  const title = `QA E2E ${Date.now()}`;
  await page.getByRole('button', { name: 'New Envelope' }).click();
  await page.getByRole('textbox', { name: 'Title' }).fill(title);
  await page
    .getByRole('textbox', { name: 'Description' })
    .fill('Automated owner flow verification');
  await page.getByRole('button', { name: 'Create', exact: true }).click();

  await page.waitForURL(/\/envelope\/[A-Za-z0-9-]+$/);
  await expect(
    page.getByRole('heading', { name: title, exact: true })
  ).toBeVisible({ timeout: 20000 });

  await page.reload();
  await expect(
    page.getByRole('heading', { name: title, exact: true })
  ).toBeVisible({ timeout: 20000 });

  await page.getByRole('button', { name: 'Upload Documents' }).first().click();
  const pdfPath = path.resolve('test-data/qa-tier2.pdf');

  page.on('response', (response) => {
    if (
      response.url().includes('/api/trpc') ||
      response.url().includes('supabase')
    ) {
      console.log(
        `UPLOAD NETWORK ${response.status()} ${response.request().method()} ${response.url()}`
      );
    }
  });

  await page
    .locator('input[type="file"][accept="application/pdf"]')
    .setInputFiles(pdfPath);

  await expect(page.getByText('qa-tier2.pdf', { exact: true })).toBeVisible({
    timeout: 15000,
  });

  await page.reload();
  await expect(page.getByText('qa-tier2.pdf', { exact: true })).toBeVisible({
    timeout: 15000,
  });
});
