
import {
  getExperiments,
  getExperiment,
  createExperiment,
  updateExperiment,
  deleteExperiment,
  seedInitialExperiments,
} from '../repositories/ExperimentRepository.js'

const validateExperiment = (data) => {
  if (!data.name || !data.name.trim()) {
    throw new Error('Experiment name is required.')
  }

  if (!data.robotType) {
    throw new Error('Robot type is required.')
  }

  if (!data.algorithm || !data.algorithm.trim()) {
    throw new Error('Algorithm is required.')
  }

  if (
    data.accuracy !== undefined &&
    data.accuracy !== null &&
    (!Number.isFinite(data.accuracy) ||
      data.accuracy < 0 ||
      data.accuracy > 100)
  ) {
    throw new Error('Accuracy must be between 0 and 100.')
  }

  if (
    data.executionTime !== undefined &&
    data.executionTime !== null &&
    (!Number.isFinite(data.executionTime) ||
      data.executionTime < 0)
  ) {
    throw new Error('Execution time must be zero or greater.')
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
    status: 'In Progress',
    date: data.date || now.toLocaleString('sv-SE').replace(' ', ' '),
  }

  return await createExperiment(userId, experimentData)
}

export const editExperiment = async (userId, experimentId, data) => {
  const existing = await getExperiment(userId, experimentId)

  if (!existing) {
    throw new Error('Experiment not found.')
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
    'status'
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

  return await updateExperiment(userId, experimentId, updates)
}

export const removeExperiment = async (userId, experimentId) => {
  const deleted = await deleteExperiment(userId, experimentId)

  if (!deleted) {
    throw new Error('Experiment not found.')
  }

  return true
}
