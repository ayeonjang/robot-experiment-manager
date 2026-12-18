
import { test, expect } from '@playwright/test'

const emulatorUrl = 'http://127.0.0.1:9099'
const apiKey = 'demo-api-key'
const password = 'Test1234!'

test('실험 등록, 수정, 상태 변경, 삭제가 정상 작동한다', async ({ page }) => {
  const email = `playwright-crud-${Date.now()}@example.com`
  const originalName = `Playwright Experiment ${Date.now()}`
  const updatedName = `${originalName} Updated`

  // Create a temporary Auth Emulator account.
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
    // 1. Login.
    await page.goto('/robot-experiment-manager/')
    await page.locator('#auth-email').fill(email)
    await page.locator('#auth-password').fill(password)
    await page.getByRole('button', { name: 'Sign In' }).click()

    await expect(
      page.getByRole('button', { name: /New Experiment/ })
    ).toBeVisible({ timeout: 15000 })

    // 2. Register an experiment.
    await page.getByRole('button', { name: /New Experiment/ }).click()

    await page.locator('input[name="name"]').fill(originalName)
    await page.locator('select[name="robotType"]').selectOption('Humanoid')
    await page.locator('input[name="algorithm"]').fill('Reinforcement Learning')
    await page.locator('textarea[name="description"]').fill('Playwright E2E test')
    await page.locator('textarea[name="parameters"]').fill('Learning rate: 0.001')
    await page.locator('input[name="accuracy"]').fill('95')
    await page.locator('input[name="executionTime"]').fill('120')
    await page.locator('textarea[name="resultNotes"]').fill('Initial test result')

    await page.getByRole('button', { name: 'Register Experiment' }).click()

    // 3. Verify the experiment appears in the list.
    await page.getByRole('link', { name: 'Experiments' }).click()

    let experimentRow = page.getByRole('row', { name: new RegExp(originalName) })
    await expect(experimentRow).toBeVisible({ timeout: 15000 })

    // 4. Edit the experiment.
    await experimentRow.getByRole('button', { name: 'Edit' }).click()

    await page.locator('input[name="name"]').fill(updatedName)
    await page.getByRole('button', { name: 'Save Changes' }).click()

    experimentRow = page.getByRole('row', { name: new RegExp(updatedName) })
    await expect(experimentRow).toBeVisible({ timeout: 15000 })

    // 5. Change the experiment status.
    const statusSelect = page.getByLabel(`${updatedName} status`)

    await statusSelect.selectOption('In Progress')
    await expect(statusSelect).toHaveValue('In Progress')

    await statusSelect.selectOption('Completed')
    await expect(statusSelect).toHaveValue('Completed')

    // 6. Reload and verify persistence.
    await page.reload()

    experimentRow = page.getByRole('row', { name: new RegExp(updatedName) })
    await expect(experimentRow).toBeVisible({ timeout: 15000 })
    await expect(
      page.getByLabel(`${updatedName} status`)
    ).toHaveValue('Completed')

    // 7. Delete the experiment.
    page.once('dialog', (dialog) => dialog.accept())

    await experimentRow.getByRole('button', { name: 'Delete' }).click()

    await expect(
      page.getByRole('row', { name: new RegExp(updatedName) })
    ).toHaveCount(0, { timeout: 15000 })
  } finally {
    // Delete the temporary Auth Emulator account.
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
