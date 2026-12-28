import { expect, test } from '@playwright/test';

test('public landing page shows primary navigation', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Digitally Sign Documents' })
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Login' })).toHaveAttribute(
    'href',
    '/auth/login'
  );
  await expect(page.getByRole('link', { name: 'My Envelopes' })).toHaveAttribute(
    'href',
    '/envelopes'
  );
});

test('login page exposes the credentials form', async ({ page }) => {
  await page.goto('/auth/login');

  await expect(page.getByText('Welcome Back', { exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
});

test('signed-out visitors are redirected from envelopes to login', async ({
  page,
}) => {
  await page.goto('/envelopes');

  await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=/);
  await expect(page.getByText('Welcome Back', { exact: true })).toBeVisible();
});
