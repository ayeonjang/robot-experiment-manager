import { applicationDefault, initializeApp, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

// Initialize Firebase Admin only once.
const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: process.env.GCLOUD_PROJECT || 'robot-experiment-manager-6b20f',
      })

export const adminAuth = getAuth(adminApp)
export const adminDb = getFirestore(adminApp)

// Connect to local Firestore Emulator during local testing.
if (process.env.FIRESTORE_EMULATOR_HOST) {
  console.log(
    `Using Firestore Emulator: ${process.env.FIRESTORE_EMULATOR_HOST}`
  )
}