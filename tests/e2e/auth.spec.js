
import { test, expect } from '@playwright/test'

const emulatorUrl = 'http://127.0.0.1:9099'
const apiKey = 'demo-api-key'
const password = 'Test1234!'

test('사용자가 로그인하고 Dashboard에 접근할 수 있다', async ({ page }) => {
  const email = `playwright-${Date.now()}@example.com`

  // Create a temporary test account in the Auth Emulator.
  const signupResponse = await fetch(
    `${emulatorUrl}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true,
      }),
    }
  )

  expect(signupResponse.ok).toBeTruthy()

  const account = await signupResponse.json()

  try {
    // Open the application.
    await page.goto('/robot-experiment-manager/')

    // Sign in.
    await page.locator('#auth-email').fill(email)
    await page.locator('#auth-password').fill(password)
    await page.getByRole('button', { name: 'Sign In' }).click()

    // Verify that the Dashboard is displayed.
    await expect(
      page.getByRole('button', { name: /New Experiment/ })
    ).toBeVisible({ timeout: 15000 })
  } finally {
    // Delete the temporary test account.
    await fetch(
      `${emulatorUrl}/identitytoolkit.googleapis.com/v1/accounts:delete?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken: account.idToken,
        }),
      }
    )
  }
})
