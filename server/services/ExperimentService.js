
import {
  getExperiments,
  getExperiment,
  createExperiment,
  updateExperiment,
  updateExperimentStatusIfCurrent,
  deleteExperiment,
  seedInitialExperiments,
} from '../repositories/ExperimentRepository.js'

export const validateExperiment = (data) => {
  // Check request data.
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid experiment data.')
  }

  // Validate experiment name.
  if (typeof data.name !== 'string' || !data.name.trim()) {
    throw new Error('Experiment name is required.')
  }

  // Validate robot type.
  const allowedRobotTypes = [
    'Humanoid',
    'Robot Arm',
    'Mobile Robot',
    'Other',
  ]

  if (!allowedRobotTypes.includes(data.robotType)) {
    throw new Error('Invalid robot type.')
  }

  // Validate algorithm.
  if (typeof data.algorithm !== 'string' || !data.algorithm.trim()) {
    throw new Error('Algorithm is required.')
  }

  // Validate accuracy.
  if (
    data.accuracy !== undefined &&
    data.accuracy !== null &&
    (
      typeof data.accuracy !== 'number' ||
      !Number.isFinite(data.accuracy) ||
      data.accuracy < 0 ||
      data.accuracy > 100
    )
  ) {
    throw new Error('Accuracy must be between 0 and 100.')
  }

  // Validate execution time.
  if (
    data.executionTime !== undefined &&
    data.executionTime !== null &&
    (
      typeof data.executionTime !== 'number' ||
      !Number.isFinite(data.executionTime) ||
      data.executionTime < 0
    )
  ) {
    throw new Error('Execution time must be zero or greater.')
  }

  // Validate optional text fields.
  const textFields = [
    'description',
    'parameters',
    'resultNotes',
  ]

  for (const field of textFields) {
    if (
      data[field] !== undefined &&
      data[field] !== null &&
      typeof data[field] !== 'string'
    ) {
      throw new Error(`${field} must be a string.`)
    }
  }
}


export const listUserExperiments = async (userId) => {
  const initialExperiments = [
    {
      id: 1,
      name: 'Humanoid Walking Test',
      robotType: 'Humanoid',
      algorithm: 'Reinforcement Learning',
      status: 'In Progress',
      date: '2026.12.12 09:00:00',
      description: '',
      parameters: '',
    },
    {
      id: 2,
      name: 'Robot Arm Control',
      robotType: 'Robot Arm',
      algorithm: 'PID Control',
      status: 'Completed',
      date: '2026.12.11 09:00:00',
      description: '',
      parameters: '',
    },
    {
      id: 3,
      name: 'Object Recognition',
      robotType: 'Mobile Robot',
      algorithm: 'Computer Vision',
      status: 'Failed',
      date: '2026.12.10 09:00:00',
      description: '',
      parameters: '',
    },
  ]

  await seedInitialExperiments(userId, initialExperiments)

  return await getExperiments(userId)
}


export const findUserExperiment = async (userId, experimentId) => {
  return await getExperiment(userId, experimentId)
}


export const registerExperiment = async (userId, data) => {
  validateExperiment(data)

  const now = new Date()

  const experimentData = {
    name: data.name.trim(),
    robotType: data.robotType,
    algorithm: data.algorithm.trim(),
    description: data.description?.trim() ?? '',
    parameters: data.parameters?.trim() ?? '',
    accuracy: data.accuracy ?? null,
    executionTime: data.executionTime ?? null,
    resultNotes: data.resultNotes?.trim() ?? '',
    status: 'Pending',
    date: data.date || now.toLocaleString('sv-SE').replace(' ', ' '),
  }

  return await createExperiment(userId, experimentData)
}



export const editExperiment = async (userId, experimentId, data) => {
  const existing = await getExperiment(userId, experimentId)

  if (!existing) {
    throw new Error('Experiment not found.')
  }

  // Status changes must use the dedicated status service.
  if (Object.hasOwn(data, 'status')) {
    throw new Error('Experiment status must be changed through the status API.')
  }

  validateExperiment({
    ...existing,
    ...data,
  })

  const allowedFields = [
    'name',
    'robotType',
    'algorithm',
    'description',
    'parameters',
    'accuracy',
    'executionTime',
    'resultNotes',
  ]

  const updates = {}

  for (const field of allowedFields) {
    if (Object.hasOwn(data, field)) {
      updates[field] = data[field]
    }
  }

  if (updates.name !== undefined) {
    updates.name = updates.name.trim()
  }

  if (updates.algorithm !== undefined) {
    updates.algorithm = updates.algorithm.trim()
  }

  if (Object.keys(updates).length === 0) {
    throw new Error('No valid fields provided for update.')
  }

  return await updateExperiment(userId, experimentId, updates)
}


export const removeExperiment = async (userId, experimentId) => {
  const deleted = await deleteExperiment(userId, experimentId)

  if (!deleted) {
    throw new Error('Experiment not found.')
  }

  return true
}

export const validateStatusTransition = (
  currentStatus,
  nextStatus
) => {
  const allowedTransitions = {
    Pending: ['In Progress', 'Cancelled'],
    'In Progress': ['Completed', 'Failed'],
    Completed: [],
    Failed: [],
    Cancelled: [],
  }

  const allowedStatuses = allowedTransitions[currentStatus]

  if (!allowedStatuses) {
    throw new Error('Current experiment status is invalid.')
  }

  if (!allowedStatuses.includes(nextStatus)) {
    throw new Error(
      `Cannot change experiment status from ${currentStatus} to ${nextStatus}.`
    )
  }

  return true
}

export const changeExperimentStatus = async (
  userId,
  experimentId,
  nextStatus
) => {
  const existing = await getExperiment(userId, experimentId)

  if (!existing) {
    throw new Error('Experiment not found.')
  }

  validateStatusTransition(existing.status, nextStatus)

  return await updateExperimentStatusIfCurrent(
    userId,
    experimentId,
    existing.status,
    nextStatus
  )
}