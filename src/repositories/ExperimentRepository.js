
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'

import { db } from '../firebase'

// Repository Pattern
// Firestore experiment data operations are managed here.
class ExperimentRepository {
  // Get the current user's experiments.
  async getAll(userId) {
    const experimentsRef = collection(
      db,
      'users',
      userId,
      'experiments'
    )

    const snapshot = await getDocs(experimentsRef)

    return snapshot.docs.map((experimentDoc) => ({
      id: experimentDoc.id,
      ...experimentDoc.data(),
    }))
  }

  // Add initial sample experiments for a new user.
  async addInitialExperiments(userId, initialExperiments) {
    const experimentsRef = collection(
      db,
      'users',
      userId,
      'experiments'
    )

    const batch = writeBatch(db)

    initialExperiments.forEach((experiment) => {
      const experimentRef = doc(
        experimentsRef,
        `sample-${experiment.id}`
      )

      batch.set(experimentRef, {
        name: experiment.name,
        robotType: experiment.robotType,
        algorithm: experiment.algorithm,
        status: experiment.status,
        date: experiment.date,
        description: experiment.description,
        parameters: experiment.parameters,
      })
    })

    await batch.commit()
  }

  // Add a new experiment.
  async add(userId, experimentData) {
    const experimentsRef = collection(
      db,
      'users',
      userId,
      'experiments'
    )

    const documentRef = await addDoc(
      experimentsRef,
      experimentData
    )

    return {
      id: documentRef.id,
      ...experimentData,
    }
  }

  // Update an existing experiment.
  async update(userId, experimentId, experimentData) {
    const experimentRef = doc(
      db,
      'users',
      userId,
      'experiments',
      experimentId
    )

    await updateDoc(experimentRef, experimentData)
  }

  // Delete an experiment.
  async delete(userId, experimentId) {
    const experimentRef = doc(
      db,
      'users',
      userId,
      'experiments',
      experimentId
    )

    await deleteDoc(experimentRef)
  }

  // Update an experiment's status.
  async updateStatus(userId, experimentId, nextStatus) {
    const experimentRef = doc(
      db,
      'users',
      userId,
      'experiments',
      experimentId
    )

    await updateDoc(experimentRef, {
      status: nextStatus,
    })
  }
}

const experimentRepository = new ExperimentRepository()

export default experimentRepository
