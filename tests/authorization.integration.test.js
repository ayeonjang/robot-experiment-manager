
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const AUTH_EMULATOR_URL = 'http://127.0.0.1:9099'
const API_URL = 'http://localhost:3000/api'

const createTestUser = async () => {
  const id = randomUUID()

  const response = await fetch(
    `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `test-${id}@example.com`,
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
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  return await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })
}

test('API authentication and user ownership authorization', async (t) => {
  // 1. Unauthenticated requests must be rejected.
  const unauthenticatedResponse = await apiRequest('/experiments')

  assert.equal(unauthenticatedResponse.status, 401)

  // 2. Create two independent test users.
  const userA = await createTestUser()
  const userB = await createTestUser()

  let experimentId

  t.after(async () => {
    // Clean up the experiment using its owner's token.
    if (experimentId) {
      await apiRequest(
        `/experiments/${experimentId}`,
        userA.token,
        { method: 'DELETE' }
      )
    }
  })

  // 3. User A creates an experiment.
  const createResponse = await apiRequest('/experiments', userA.token, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Ownership Authorization Test',
      robotType: 'Humanoid',
      algorithm: 'Test Algorithm',
      description: 'Testing user ownership',
      parameters: '',
    }),
  })

  assert.equal(createResponse.status, 201)

  const createdData = await createResponse.json()
  experimentId = createdData.experiment.id

  assert.ok(experimentId)

  // 4. User A can read their own experiment.
  const ownerReadResponse = await apiRequest(
    `/experiments/${experimentId}`,
    userA.token
  )

  assert.equal(ownerReadResponse.status, 200)

  // 5. User B cannot read User A's experiment.
  const otherReadResponse = await apiRequest(
    `/experiments/${experimentId}`,
    userB.token
  )

  assert.equal(otherReadResponse.status, 404)

  // 6. User B cannot update User A's experiment.
  const otherUpdateResponse = await apiRequest(
    `/experiments/${experimentId}`,
    userB.token,
    {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Unauthorized Update',
      }),
    }
  )

  assert.equal(otherUpdateResponse.status, 404)

  // 7. User B cannot delete User A's experiment.
  const otherDeleteResponse = await apiRequest(
    `/experiments/${experimentId}`,
    userB.token,
    { method: 'DELETE' }
  )

  assert.equal(otherDeleteResponse.status, 404)

  // 8. User A's experiment must still exist.
  const finalOwnerReadResponse = await apiRequest(
    `/experiments/${experimentId}`,
    userA.token
  )

  assert.equal(finalOwnerReadResponse.status, 200)

  const finalData = await finalOwnerReadResponse.json()

  assert.equal(
    finalData.experiment.name,
    'Ownership Authorization Test'
  )
})
