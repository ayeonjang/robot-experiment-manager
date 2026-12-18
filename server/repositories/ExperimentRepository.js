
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
