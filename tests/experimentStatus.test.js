
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  validateStatusTransition,
} from '../server/services/ExperimentService.js'

const allowedTransitions = [
  ['Pending', 'In Progress'],
  ['Pending', 'Cancelled'],
  ['In Progress', 'Completed'],
  ['In Progress', 'Failed'],
]

const rejectedTransitions = [
  ['Pending', 'Completed'],
  ['Pending', 'Failed'],
  ['In Progress', 'Pending'],
  ['In Progress', 'Cancelled'],
  ['Completed', 'In Progress'],
  ['Failed', 'Completed'],
  ['Cancelled', 'In Progress'],
]

for (const [currentStatus, nextStatus] of allowedTransitions) {
  test(`allows ${currentStatus} -> ${nextStatus}`, () => {
    assert.equal(
      validateStatusTransition(currentStatus, nextStatus),
      true
    )
  })
}

for (const [currentStatus, nextStatus] of rejectedTransitions) {
  test(`rejects ${currentStatus} -> ${nextStatus}`, () => {
    assert.throws(
      () => validateStatusTransition(currentStatus, nextStatus),
      {
        message: `Cannot change experiment status from ${currentStatus} to ${nextStatus}.`,
      }
    )
  })
}

test('rejects invalid current experiment status', () => {
  assert.throws(
    () => validateStatusTransition('Unknown', 'Completed'),
    {
      message: 'Current experiment status is invalid.',
    }
  )
})
