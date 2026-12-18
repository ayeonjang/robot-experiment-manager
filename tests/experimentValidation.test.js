
import test from 'node:test'
import assert from 'node:assert/strict'

import { validateExperiment } from '../server/services/ExperimentService.js'

const validExperiment = {
  name: 'Humanoid Walking Test',
  robotType: 'Humanoid',
  algorithm: 'Reinforcement Learning',
  description: 'Walking experiment',
  parameters: 'Learning rate: 0.001',
  accuracy: 95,
  executionTime: 12.5,
  resultNotes: 'Test completed',
}

test('accepts valid experiment data', () => {
  assert.doesNotThrow(() => {
    validateExperiment(validExperiment)
  })
})

test('rejects empty experiment name', () => {
  assert.throws(
    () => validateExperiment({ ...validExperiment, name: ' ' }),
    { message: 'Experiment name is required.' }
  )
})

test('rejects invalid robot type', () => {
  assert.throws(
    () => validateExperiment({
      ...validExperiment,
      robotType: 'Invalid Robot',
    }),
    { message: 'Invalid robot type.' }
  )
})

test('rejects empty algorithm', () => {
  assert.throws(
    () => validateExperiment({ ...validExperiment, algorithm: '' }),
    { message: 'Algorithm is required.' }
  )
})

test('rejects accuracy greater than 100', () => {
  assert.throws(
    () => validateExperiment({ ...validExperiment, accuracy: 101 }),
    { message: 'Accuracy must be between 0 and 100.' }
  )
})

test('rejects negative execution time', () => {
  assert.throws(
    () => validateExperiment({ ...validExperiment, executionTime: -1 }),
    { message: 'Execution time must be zero or greater.' }
  )
})

test('rejects non-string description', () => {
  assert.throws(
    () => validateExperiment({
      ...validExperiment,
      description: { invalid: true },
    }),
    { message: 'description must be a string.' }
  )
})

test('rejects invalid request data', () => {
  assert.throws(
    () => validateExperiment(null),
    { message: 'Invalid experiment data.' }
  )
})
