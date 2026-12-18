
import { adminDb } from '../firebaseAdmin.js'

// Get the authenticated user's experiments collection.
const getExperimentsCollection = (userId) => {
  return adminDb.collection('users').doc(userId).collection('experiments')
}

// Get all experiments belonging to a user.
export const getExperiments = async (userId) => {
  const snapshot = await getExperimentsCollection(userId).get()

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }))
}

// Get one experiment belonging to a user.
export const getExperiment = async (userId, experimentId) => {
  const document = await getExperimentsCollection(userId)
    .doc(experimentId)
    .get()

  if (!document.exists) {
    return null
  }

  return {
    id: document.id,
    ...document.data(),
  }
}

// Create a new experiment.
export const createExperiment = async (userId, experimentData) => {
  const document = await getExperimentsCollection(userId).add(experimentData)

  return {
    id: document.id,
    ...experimentData,
  }
}

// Update an existing experiment.
export const updateExperiment = async (
  userId,
  experimentId,
  experimentData
) => {
  const documentRef = getExperimentsCollection(userId).doc(experimentId)

  await documentRef.update(experimentData)

  const updatedDocument = await documentRef.get()

  return {
    id: updatedDocument.id,
    ...updatedDocument.data(),
  }
}

// Delete an experiment.
export const deleteExperiment = async (userId, experimentId) => {
  const documentRef = getExperimentsCollection(userId).doc(experimentId)

  const document = await documentRef.get()

  if (!document.exists) {
    return false
  }

  await documentRef.delete()

  return true
}


// Create initial experiments only when the user has no experiments.
export const seedInitialExperiments = async (userId, initialExperiments) => {
  const experimentsRef = getExperimentsCollection(userId)

  return await adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(experimentsRef)

    if (!snapshot.empty) {
      return false
    }

    initialExperiments.forEach((experiment) => {
      const documentRef = experimentsRef.doc(`sample-${experiment.id}`)

      transaction.set(documentRef, {
        name: experiment.name,
        robotType: experiment.robotType,
        algorithm: experiment.algorithm,
        status: experiment.status,
        date: experiment.date,
        description: experiment.description,
        parameters: experiment.parameters,
      })
    })

    return true
  })
}

// Update experiment status only if its current status has not changed.
export const updateExperimentStatusIfCurrent = async (
  userId,
  experimentId,
  expectedStatus,
  nextStatus
) => {
  const documentRef = getExperimentsCollection(userId).doc(experimentId)

  return await adminDb.runTransaction(async (transaction) => {
    const document = await transaction.get(documentRef)

    if (!document.exists) {
      throw new Error('Experiment not found.')
    }

    const currentStatus = document.data().status

    if (currentStatus !== expectedStatus) {
      throw new Error(
        'Experiment status has changed. Please refresh and try again.'
      )
    }

    transaction.update(documentRef, {
      status: nextStatus,
    })

    return {
      id: document.id,
      ...document.data(),
      status: nextStatus,
    }
  })
}