
import express from 'express'
import { requireAuth } from '../middleware/requireAuth.js'
import {
  listUserExperiments,
  findUserExperiment,
  registerExperiment,
  editExperiment,
  removeExperiment,
  changeExperimentStatus,
} from '../services/ExperimentService.js'

const router = express.Router()

// All experiment routes require authentication.
router.use(requireAuth)

// GET /api/experiments
router.get('/', async (req, res) => {
  try {
    const experiments = await listUserExperiments(req.user.uid)
    res.status(200).json({ experiments })
  } catch (error) {
    res.status(500).json({ error: 'Failed to load experiments.' })
  }
})

// GET /api/experiments/:id
router.get('/:id', async (req, res) => {
  try {
    const experiment = await findUserExperiment(
      req.user.uid,
      req.params.id
    )

    if (!experiment) {
      return res.status(404).json({ error: 'Experiment not found.' })
    }

    res.status(200).json({ experiment })
  } catch (error) {
    res.status(500).json({ error: 'Failed to load experiment.' })
  }
})

// POST /api/experiments
router.post('/', async (req, res) => {
  try {
    const experiment = await registerExperiment(req.user.uid, req.body)
    res.status(201).json({ experiment })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// PUT /api/experiments/:id
router.put('/:id', async (req, res) => {
  try {
    const experiment = await editExperiment(
      req.user.uid,
      req.params.id,
      req.body
    )

    res.status(200).json({ experiment })
  } catch (error) {
    const status = error.message === 'Experiment not found.' ? 404 : 400
    res.status(status).json({ error: error.message })
  }
})

// PATCH /api/experiments/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const experiment = await changeExperimentStatus(
      req.user.uid,
      req.params.id,
      req.body.status
    )

    res.status(200).json({ experiment })
  } catch (error) {
    const status = error.message === 'Experiment not found.' ? 404 : 400
    res.status(status).json({ error: error.message })
  }
})

// DELETE /api/experiments/:id
router.delete('/:id', async (req, res) => {
  try {
    await removeExperiment(req.user.uid, req.params.id)
    res.status(200).json({ message: 'Experiment deleted successfully.' })
  } catch (error) {
    const status = error.message === 'Experiment not found.' ? 404 : 400
    res.status(status).json({ error: error.message })
  }
})

export default router
