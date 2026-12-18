
import { adminAuth } from '../firebaseAdmin.js'

export const requireAuth = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication token is required.',
      })
    }

    const token = authorization.split(' ')[1]
    const decodedToken = await adminAuth.verifyIdToken(token)

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
    }

    next()
  } catch (error) {
    console.error('Authentication verification failed:', error)

    return res.status(401).json({
      error: 'Invalid or expired authentication token.',
    })
  }
}
