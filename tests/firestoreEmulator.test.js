
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

import {
  getExperiments,
  getExperiment,
  createExperiment,
  updateExperiment,
  deleteExperiment,
} from '../server/repositories/ExperimentRepository.js'

test('Firestore Emulator supports experiment CRUD operations', async (t) => {
  const userId = `emulator-test-${randomUUID()}`
  let experimentId

  t.after(async () => {
    if (experimentId) {
      await deleteExperiment(userId, experimentId)
    }
  })

  // 1. Create
  const created = await createExperiment(userId, {
    name: 'Firestore Emulator Test',
    robotType: 'Humanoid',
    algorithm: 'Test Algorithm',
    status: 'Pending',
    date: '2026.12.18',
    description: 'Emulator integration test',
    parameters: '',
  })

  experimentId = created.id

  assert.ok(experimentId)
  assert.equal(created.name, 'Firestore Emulator Test')

  // 2. Read one
  const found = await getExperiment(userId, experimentId)

  assert.ok(found)
  assert.equal(found.name, 'Firestore Emulator Test')

  // 3. Read list
  const experiments = await getExperiments(userId)

  assert.ok(experiments.some((item) => item.id === experimentId))

  // 4. Update
  const updated = await updateExperiment(userId, experimentId, {
    name: 'Updated Emulator Test',
  })

  assert.equal(updated.name, 'Updated Emulator Test')

  // 5. Delete
  const deleted = await deleteExperiment(userId, experimentId)

  assert.equal(deleted, true)

  // 6. Confirm deletion
  const deletedExperiment = await getExperiment(userId, experimentId)

  assert.equal(deletedExperiment, null)

  experimentId = null
})
