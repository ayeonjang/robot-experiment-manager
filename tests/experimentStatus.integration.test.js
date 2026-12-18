
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const AUTH_URL = 'http://127.0.0.1:9099'
const API_URL = 'http://localhost:3000/api'

const createTestUser = async () => {
  const id = randomUUID()

  const response = await fetch(
    `${AUTH_URL}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `status-${id}@example.com`,
        password: 'Test1234!',
        returnSecureToken: true,
      }),
    }
  )

  const data = await response.json()
  assert.equal(response.status, 200, JSON.stringify(data))

  return {
    uid: data.localId,
    token: data.idToken,
  }
}

const apiRequest = async (path, token, options = {}) => {
  return await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
}

test('Experiment status API enforces transitions and ownership', async (t) => {
  const userA = await createTestUser()
  const userB = await createTestUser()

  let experimentId

  t.after(async () => {
    if (experimentId) {
      await apiRequest(
        `/experiments/${experimentId}`,
        userA.token,
        { method: 'DELETE' }
      )
    }
  })

  // 1. User A creates an experiment. Initial status should be Pending.
  const createResponse = await apiRequest('/experiments', userA.token, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Status API Integration Test',
      robotType: 'Humanoid',
      algorithm: 'Test Algorithm',
    }),
  })

  assert.equal(createResponse.status, 201)

  const created = await createResponse.json()
  experimentId = created.experiment.id

  assert.equal(created.experiment.status, 'Pending')

  // 2. Pending -> Completed is not allowed.
  const invalidTransition = await apiRequest(
    `/experiments/${experimentId}/status`,
    userA.token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Completed' }),
    }
  )

  assert.equal(invalidTransition.status, 400)

  // 3. Pending -> In Progress is allowed.
  const startResponse = await apiRequest(
    `/experiments/${experimentId}/status`,
    userA.token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'In Progress' }),
    }
  )

  assert.equal(startResponse.status, 200)

  const started = await startResponse.json()
  assert.equal(started.experiment.status, 'In Progress')

  // 4. An unknown status value is rejected.
  const unknownStatus = await apiRequest(
    `/experiments/${experimentId}/status`,
    userA.token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Unknown' }),
    }
  )

  assert.equal(unknownStatus.status, 400)

  // 5. In Progress -> Completed is allowed.
  const completeResponse = await apiRequest(
    `/experiments/${experimentId}/status`,
    userA.token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Completed' }),
    }
  )

  assert.equal(completeResponse.status, 200)

  const completed = await completeResponse.json()
  assert.equal(completed.experiment.status, 'Completed')

  // 6. Completed is a terminal state.
  const terminalTransition = await apiRequest(
    `/experiments/${experimentId}/status`,
    userA.token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Pending' }),
    }
  )

  assert.equal(terminalTransition.status, 400)

  // 7. User B cannot change User A's experiment status.
  const otherUserResponse = await apiRequest(
    `/experiments/${experimentId}/status`,
    userB.token,
    {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Failed' }),
    }
  )

  assert.equal(otherUserResponse.status, 404)

  // 8. Confirm the original status has not changed.
  const finalResponse = await apiRequest(
    `/experiments/${experimentId}`,
    userA.token
  )

  assert.equal(finalResponse.status, 200)

  const finalData = await finalResponse.json()
  assert.equal(finalData.experiment.status, 'Completed')
})
