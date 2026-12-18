
import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { auth, db } from './firebase'

import './App.css'

const initialExperiments = [
  {
    id: 1,
    name: 'Humanoid Walking Test',
    robotType: 'Humanoid',
    algorithm: 'Reinforcement Learning',
    status: 'In Progress',
    date: '2026.12.12',
    description: '',
    parameters: '',
  },
  {
    id: 2,
    name: 'Robot Arm Control',
    robotType: 'Robot Arm',
    algorithm: 'PID Control',
    status: 'Completed',
    date: '2026.12.11',
    description: '',
    parameters: '',
  },
  {
    id: 3,
    name: 'Object Recognition',
    robotType: 'Mobile Robot',
    algorithm: 'Computer Vision',
    status: 'Failed',
    date: '2026.12.10',
    description: '',
    parameters: '',
  },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [showForm, setShowForm] = useState(false)
  const [experiments, setExperiments] = useState([])
  const [editingExperiment, setEditingExperiment] = useState(null)
  const [experimentsLoading, setExperimentsLoading] = useState(true)
  const [experimentSaving, setExperimentSaving] = useState(false)
  const [dataError, setDataError] = useState('')
  const [dataErrorField, setDataErrorField] = useState('')
  const [toast, setToast] = useState({
  message: '',
  type: 'success',
  })
  const [toastClosing, setToastClosing] = useState(false)
  const [resultSearch, setResultSearch] = useState('')
  const [resultStatus, setResultStatus] = useState('All')

  // Experiments page search, sorting, and pagination.
  const [experimentSearch, setExperimentSearch] = useState('')
  const [experimentSort, setExperimentSort] = useState('date-desc')
  const [experimentPage, setExperimentPage] = useState(1)
  const [experimentsPerPage, setExperimentsPerPage] = useState(5)

  // Firebase Authentication
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [serverUser, setServerUser] = useState(null)
  const [serverAuthLoading, setServerAuthLoading] = useState(false)
  const [serverAuthError, setServerAuthError] = useState('')
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [authError, setAuthError] = useState('')

  
  // Firebase Authentication 상태 확인
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
      setExperiments([])
      setExperimentsLoading(Boolean(currentUser))
      setDataError('')
    })

    return unsubscribe
  }, [])

  // Express 서버에서 Firebase 인증 토큰 검증
  useEffect(() => {
    if (!user) {
      setServerUser(null)
      setServerAuthError('')
      setServerAuthLoading(false)
      return
    }

    let isActive = true

    const verifyWithServer = async () => {
      setServerAuthLoading(true)
      setServerAuthError('')

      try {
        const idToken = await user.getIdToken()

        const response = await fetch('/api/auth/me', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Server authentication failed.')
        }

        if (isActive) {
          setServerUser(data.user)
        }
      } catch (error) {
        if (isActive) {
          setServerUser(null)
          setServerAuthError(error.message)
        }
      } finally {
        if (isActive) {
          setServerAuthLoading(false)
        }
      }
    }

    verifyWithServer()

    return () => {
      isActive = false
    }
  }, [user])

  useEffect(() => {
    if (!toast.message) return

    setToastClosing(false)

    const hideTimer = setTimeout(() => {
      setToastClosing(true)
    }, 2700)

    const removeTimer = setTimeout(() => {
      setToast({ message: '', type: 'success' })
      setToastClosing(false)
    }, 3000)

    return () => {
      clearTimeout(hideTimer)
      clearTimeout(removeTimer)
    }
  }, [toast.message])

  // Load the signed-in user's experiments from Cloud Firestore.
  useEffect(() => {
    if (!user) {
      setExperiments([])
      setExperimentsLoading(false)
      return
    }

    let isActive = true

    const loadExperiments = async () => {
      setExperimentsLoading(true)
      setDataError('')

      try {
        const experimentsRef = collection(db, 'users', user.uid, 'experiments')
        let snapshot = await getDocs(experimentsRef)

        // Keep the original starter experience for a new user's first visit.
        if (snapshot.empty) {
          const batch = writeBatch(db)

          initialExperiments.forEach((experiment) => {
            const experimentRef = doc(experimentsRef, `sample-${experiment.id}`)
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
          snapshot = await getDocs(experimentsRef)
        }

        if (isActive) {
          const loadedExperiments = snapshot.docs.map((experimentDoc) => ({
            id: experimentDoc.id,
            ...experimentDoc.data(),
          }))

          loadedExperiments.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
          setExperiments(loadedExperiments)
        }
      } catch (error) {
        console.error('Failed to load experiments:', error)
        if (isActive) {
          setDataError(
            '실험 데이터를 불러오지 못했습니다. Firestore 보안 규칙과 인터넷 연결을 확인해 주세요.'
          )
        }
      } finally {
        if (isActive) setExperimentsLoading(false)
      }
    }

    loadExperiments()

    return () => {
      isActive = false
    }
  }, [user])

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSubmitting(true)

    const formData = new FormData(e.target)
    const email = formData.get('email').trim()
    const password = formData.get('password')

    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (error) {
      const messages = {
        'auth/email-already-in-use': '이미 사용 중인 이메일입니다.',
        'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
        'auth/weak-password': '비밀번호는 6자 이상으로 입력해 주세요.',
        'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
        'auth/user-not-found': '등록되지 않은 이메일입니다.',
        'auth/wrong-password': '비밀번호가 올바르지 않습니다.',
        'auth/network-request-failed': '네트워크 연결을 확인해 주세요.',
      }

      setAuthError(
        messages[error.code] ||
          '인증 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
      )
    } finally {
      setAuthSubmitting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setActivePage('Dashboard')
      setShowForm(false)
      setEditingExperiment(null)
    } catch (error) {
      window.alert('로그아웃 중 오류가 발생했습니다.')
    }
  }

  // Dashboard statistics
  const totalExperiments = experiments.length

  const inProgressCount = experiments.filter(
    (experiment) => experiment.status === 'In Progress'
  ).length

  const completedCount = experiments.filter(
    (experiment) => experiment.status === 'Completed'
  ).length

  const failedCount = experiments.filter(
    (experiment) => experiment.status === 'Failed'
  ).length

  const completionRate =
    totalExperiments === 0
      ? 0
      : Math.round((completedCount / totalExperiments) * 100)

  // Results page summaries and filters.
  const experimentsWithAccuracy = experiments.filter(
    (experiment) =>
      typeof experiment.accuracy === 'number' &&
      Number.isFinite(experiment.accuracy)
  )
  const averageAccuracy =
    experimentsWithAccuracy.length === 0
      ? null
      : experimentsWithAccuracy.reduce(
          (sum, experiment) => sum + experiment.accuracy,
          0
        ) / experimentsWithAccuracy.length

  const experimentsWithExecutionTime = experiments.filter(
    (experiment) =>
      typeof experiment.executionTime === 'number' &&
      Number.isFinite(experiment.executionTime)
  )
  const averageExecutionTime =
    experimentsWithExecutionTime.length === 0
      ? null
      : experimentsWithExecutionTime.reduce(
          (sum, experiment) => sum + experiment.executionTime,
          0
        ) / experimentsWithExecutionTime.length

  const filteredResultExperiments = experiments.filter((experiment) => {
    const searchText = `${experiment.name || ''} ${experiment.robotType || ''} ${
      experiment.algorithm || ''
    }`.toLowerCase()
    const matchesSearch = searchText.includes(resultSearch.toLowerCase())
    const matchesStatus =
      resultStatus === 'All' || experiment.status === resultStatus
    return matchesSearch && matchesStatus
  })

  // Filter, sort, and paginate experiments without changing Dashboard or Results.
  const filteredExperimentList = experiments.filter((experiment) => {
    const searchText = `${experiment.name || ''} ${experiment.robotType || ''} ${
      experiment.algorithm || ''
    }`.toLowerCase()
    return searchText.includes(experimentSearch.trim().toLowerCase())
  })

  const sortedExperimentList = [...filteredExperimentList].sort((a, b) => {
    switch (experimentSort) {
      case 'date-asc':
        return (a.date || '').localeCompare(b.date || '')
      case 'name-asc':
        return (a.name || '').localeCompare(b.name || '')
      case 'name-desc':
        return (b.name || '').localeCompare(a.name || '')
      case 'status-asc':
        return (a.status || '').localeCompare(b.status || '')
      case 'date-desc':
      default:
        return (b.date || '').localeCompare(a.date || '')
    }
  })

  const totalExperimentPages = Math.max(
    1,
    Math.ceil(sortedExperimentList.length / experimentsPerPage)
  )
  const currentExperimentPage = Math.min(experimentPage, totalExperimentPages)
  const paginatedExperiments = sortedExperimentList.slice(
    (currentExperimentPage - 1) * experimentsPerPage,
    currentExperimentPage * experimentsPerPage
  )

  // Register or update an experiment in Cloud Firestore.
  const handleExperimentSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    setExperimentSaving(true)
    setDataError('')
    setDataErrorField('')

    const formData = new FormData(e.target)

    const experimentData = {
      name: formData.get('name').trim(),
      robotType: formData.get('robotType'),
      algorithm: formData.get('algorithm').trim(),
      description: formData.get('description').trim(),
      parameters: formData.get('parameters').trim(),
      accuracy:
        formData.get('accuracy') === ''
          ? null
          : Number(formData.get('accuracy')),
      executionTime:
        formData.get('executionTime') === ''
          ? null
          : Number(formData.get('executionTime')),
      resultNotes: formData.get('resultNotes').trim(),
    }

    // Validate experiment data before saving.
    if (!experimentData.name) {
      setDataErrorField('name')
      setDataError('Experiment Name을 입력해 주세요.')
      setExperimentSaving(false)
      return
    }

    if (!experimentData.robotType) {
    setDataErrorField('robotType')
    setDataError('Robot Type을 선택해 주세요.')
    setExperimentSaving(false)
    return
  }

    if (!experimentData.algorithm) {
      setDataErrorField('algorithm')
      setDataError('Algorithm을 입력해 주세요.')
      setExperimentSaving(false)
      return
    }

    if (
      experimentData.accuracy !== null &&
      (!Number.isFinite(experimentData.accuracy) ||
        experimentData.accuracy < 0 ||
        experimentData.accuracy > 100)
    ) {
      setDataErrorField('accuracy')
      setDataError('Accuracy는 0~100 사이의 숫자여야 합니다.')
      setExperimentSaving(false)
      return
    }

    if (
      experimentData.executionTime !== null &&
      (!Number.isFinite(experimentData.executionTime) ||
        experimentData.executionTime < 0)
    ) {
      setDataErrorField('executionTime')
      setDataError('Execution Time은 0 이상의 숫자여야 합니다.')
      setExperimentSaving(false)
      return
    }

    try {
      const experimentsRef = collection(db, 'users', user.uid, 'experiments')

      if (editingExperiment) {
        const experimentRef = doc(
          db,
          'users',
          user.uid,
          'experiments',
          editingExperiment.id
        )

        await updateDoc(experimentRef, experimentData)

        setExperiments((prevExperiments) =>
          prevExperiments.map((experiment) =>
            experiment.id === editingExperiment.id
              ? { ...experiment, ...experimentData }
              : experiment
          )
        )
      } else {

        const now = new Date()

        const newExperiment = {
          ...experimentData,
          status: 'In Progress',
          date: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
        }

        const documentRef = await addDoc(experimentsRef, newExperiment)

        setExperiments((prevExperiments) => [
          { id: documentRef.id, ...newExperiment },
          ...prevExperiments,
        ])
      }

      setToast({
        message: editingExperiment
          ? 'Experiment updated successfully!'
          : 'Experiment saved successfully!',
        type: 'success',
      })

      e.target.reset()
      setEditingExperiment(null)
      setShowForm(false)
    } catch (error) {
      console.error('Failed to save experiment:', error)
      setDataError(
        '실험 정보를 저장하지 못했습니다. Firestore 보안 규칙을 확인해 주세요.'
      )
    } finally {
      setExperimentSaving(false)
    }
  }

  // Delete an experiment from Cloud Firestore.
  const handleDeleteExperiment = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this experiment?'
    )

    if (!confirmed || !user) return

    setDataError('')

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'experiments', id))
      setExperiments((prevExperiments) =>
        prevExperiments.filter((experiment) => experiment.id !== id)
      )
      setToast({
        message: 'Experiment deleted successfully!',
        type: 'success',
      })
    } catch (error) {
      console.error('Failed to delete experiment:', error)
      setDataError(
        '실험 정보를 삭제하지 못했습니다. Firestore 보안 규칙을 확인해 주세요.'
      )
    }
  }

  // Update experiment status in Cloud Firestore.
  const handleStatusChange = async (id, nextStatus) => {
    if (!user) return

    setDataError('')

    try {
      const experimentRef = doc(db, 'users', user.uid, 'experiments', id)
      await updateDoc(experimentRef, { status: nextStatus })

      setExperiments((prevExperiments) =>
        prevExperiments.map((experiment) =>
          experiment.id === id
            ? { ...experiment, status: nextStatus }
            : experiment
        )
      )
      setToast({
        message: 'Experiment status updated successfully!',
        type: 'success',
      })
    } catch (error) {
      console.error('Failed to update experiment status:', error)
      setDataError(
        '실험 상태를 변경하지 못했습니다. Firestore 보안 규칙과 인터넷 연결을 확인해 주세요.'
      )
    }
  }

  // Edit experiment
  const handleEditExperiment = (experiment) => {
    setEditingExperiment(experiment)
    setShowForm(true)
  }

  // Close form
  const handleCloseForm = () => {
    setShowForm(false)
    setEditingExperiment(null)
  }

  // Shared experiment table
  const renderExperimentTable = (
  displayedExperiments = experiments,
  emptyMessage = 'No experiments registered yet.',
  showRowNumbers = false
  ) => (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {showRowNumbers && <th>No.</th>}
            <th>Experiment Name</th>
            <th>Robot Type</th>
            <th>Algorithm</th>
            <th>Status</th>
            <th>Date & Time</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {experimentsLoading ? (
            <tr>
              <td colSpan="6">Loading experiments...</td>
            </tr>
          ) : displayedExperiments.length === 0 ? (
            <tr>
              <td colSpan={showRowNumbers ? 7 : 6}>{emptyMessage}</td>
            </tr>
          ) : (
            displayedExperiments.map((experiment, index) => (
              <tr key={experiment.id}>
                {showRowNumbers && (
                  <td>
                    {(currentExperimentPage - 1) * experimentsPerPage + index + 1}
                  </td>
                )}
                <td>{experiment.name}</td>
                <td>{experiment.robotType}</td>
                <td>{experiment.algorithm}</td>

                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span
                      className={`badge ${
                        experiment.status === 'Completed'
                          ? 'completed'
                          : experiment.status === 'Failed'
                            ? 'failed'
                            : 'progress'
                      }`}
                    >
                      {experiment.status}
                    </span>
                    <select
                      aria-label={`${experiment.name} status`}
                      value={experiment.status || 'In Progress'}
                      onChange={(event) =>
                        handleStatusChange(experiment.id, event.target.value)
                      }
                      style={{
                        maxWidth: '140px',
                        padding: '6px 8px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        background: '#ffffff',
                        color: '#334155',
                        fontSize: '12px',
                      }}
                    >
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                </td>

                <td>{experiment.date}</td>

                <td>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleEditExperiment(experiment)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() =>
                      handleDeleteExperiment(experiment.id)
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f7fb',
          color: '#475569',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        Loading...
      </div>
    )
  }

  if (!user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: '#f5f7fb',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            padding: '36px',
            background: '#ffffff',
            border: '1px solid #e5eaf2',
            borderRadius: '16px',
            boxShadow: '0 12px 36px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                margin: '0 auto 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '12px',
                background: '#2563eb',
                color: '#ffffff',
                fontSize: '24px',
                fontWeight: 700,
              }}
            >
              R
            </div>
            <h1 style={{ margin: '0 0 8px', color: '#172033' }}>
              {isRegister ? 'Create your account' : 'Welcome to RobotLab'}
            </h1>
            <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
              {isRegister
                ? 'Register to manage your robotics experiments.'
                : 'Sign in to continue to your workspace.'}
            </p>
          </div>

          <form
            onSubmit={handleAuthSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
          >
            <label
              htmlFor="auth-email"
              style={{ color: '#334155', fontSize: '14px', fontWeight: 600 }}
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              name="email"
              placeholder="name@example.com"
              autoComplete="email"
              required
              style={{
                boxSizing: 'border-box',
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            />

            <label
              htmlFor="auth-password"
              style={{ color: '#334155', fontSize: '14px', fontWeight: 600 }}
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              name="password"
              placeholder="At least 6 characters"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength="6"
              required
              style={{
                boxSizing: 'border-box',
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            />

            {authError && (
              <p
                role="alert"
                style={{
                  margin: '2px 0',
                  color: '#dc2626',
                  fontSize: '13px',
                }}
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              style={{
                marginTop: '8px',
                padding: '13px',
                border: 0,
                borderRadius: '8px',
                background: authSubmitting ? '#93a9d5' : '#2563eb',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: 700,
                cursor: authSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              {authSubmitting
                ? 'Please wait...'
                : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
            </button>
          </form>

          <p
            style={{
              margin: '22px 0 0',
              textAlign: 'center',
              color: '#64748b',
              fontSize: '14px',
            }}
          >
            {isRegister
              ? 'Already have an account? '
              : "Don't have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsRegister((previous) => !previous)
                setAuthError('')
              }}
              style={{
                padding: 0,
                border: 0,
                background: 'none',
                color: '#2563eb',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {isRegister ? 'Sign In' : 'Create Account'}
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">

      {/* Toast Notification */}
      {toast.message && (
        <div
          className={`toast-notification ${toast.type} ${toastClosing ? 'closing' : ''}`}
          role="status"
        >
          <span className="toast-icon">
            {toast.type === 'success' ? '✓' : '!'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* New / Edit Experiment Form */}
      {showForm && (
        <div className="form-overlay">
          <div className="experiment-form">

            <div className="panel-heading">
              <div>
                <h2>
                  {editingExperiment
                    ? 'Edit Experiment'
                    : 'New Experiment'}
                </h2>

                <p>
                  {editingExperiment
                    ? 'Update your experiment information.'
                    : 'Register a new robotics experiment.'}
                </p>
              </div>

              <button
                className="secondary-button"
                type="button"
                onClick={handleCloseForm}
              >
                Close
              </button>
            </div>

            <form
              key={editingExperiment?.id ?? 'new'}
              onSubmit={handleExperimentSubmit}
              noValidate
            >
              <label>Experiment Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter experiment name"
                defaultValue={editingExperiment?.name ?? ''}
                required
              />
              {dataErrorField === 'name' && (
                <p role="alert" className="field-error">
                  <span className="error-icon">!</span>
                  {dataError}
                </p>
              )}

              <label>Robot Type</label>
              <select
                name="robotType"
                defaultValue={editingExperiment?.robotType ?? ''}
                required
              >
                <option value="">Select robot type</option>
                <option value="Humanoid">Humanoid</option>
                <option value="Robot Arm">Robot Arm</option>
                <option value="Mobile Robot">Mobile Robot</option>
                <option value="Other">Other</option>
              </select>
              {dataErrorField === 'robotType' && (
                <p role="alert" className="field-error">
                  <span className="error-icon">!</span>
                  {dataError}
                </p>
              )}

              <label>Algorithm</label>
              <input
                type="text"
                name="algorithm"
                placeholder="e.g. Reinforcement Learning"
                defaultValue={editingExperiment?.algorithm ?? ''}
                required
              />
              {dataErrorField === 'algorithm' && (
                <p role="alert" className="field-error">{dataError}</p>
              )}

              <label>Description</label>
              <textarea
                name="description"
                placeholder="Describe your experiment..."
                rows="4"
                defaultValue={editingExperiment?.description ?? ''}
              />

              <label>Parameters</label>
              <textarea
                name="parameters"
                placeholder="Enter experiment parameters..."
                rows="3"
                defaultValue={editingExperiment?.parameters ?? ''}
              />

              <label>Accuracy (%)</label>
              <input
                type="number"
                name="accuracy"
                placeholder="e.g. 95.5"
                min="0"
                max="100"
                step="0.01"
                defaultValue={editingExperiment?.accuracy ?? ''}
              />
              {dataErrorField === 'accuracy' && (
                <p role="alert" className="field-error">{dataError}</p>
              )}

              <label>Execution Time (seconds)</label>
              <input
                type="number"
                name="executionTime"
                placeholder="e.g. 12.5"
                min="0"
                step="0.01"
                defaultValue={editingExperiment?.executionTime ?? ''}
              />
              {dataErrorField === 'executionTime' && (
                <p role="alert" className="field-error">{dataError}</p>
              )}

              <label>Result Notes</label>
              <textarea
                name="resultNotes"
                placeholder="Record observations, issues, or conclusions..."
                rows="3"
                defaultValue={editingExperiment?.resultNotes ?? ''}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={experimentSaving}
              >
                {experimentSaving
                  ? 'Saving...'
                  : editingExperiment
                    ? 'Save Changes'
                    : 'Register Experiment'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">R</div>
          <span>RobotLab</span>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav className="navigation">
          <a
            className={`nav-item ${
              activePage === 'Dashboard' ? 'active' : ''
            }`}
            href="#dashboard"
            onClick={() => setActivePage('Dashboard')}
          >
            <span>◫</span> Dashboard
          </a>

          <a
            className={`nav-item ${
              activePage === 'Experiments' ? 'active' : ''
            }`}
            href="#experiments"
            onClick={() => setActivePage('Experiments')}
          >
            <span>▤</span> Experiments
          </a>

          <a
            className={`nav-item ${
              activePage === 'Results' ? 'active' : ''
            }`}
            href="#results"
            onClick={() => setActivePage('Results')}
          >
            <span>▥</span> Results
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="menu-label">ACCOUNT</div>

          <a
            className={`nav-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            href="#settings"
            onClick={() => setActivePage('Settings')}
          >
            <span>⚙</span> Settings
          </a>

          
          <div
            className="profile"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: '12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                minWidth: 0,
              }}
            >
              <div className="avatar">U</div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <strong
                  style={{
                    display: 'block',
                    overflowWrap: 'anywhere',
                    fontSize: '14px',
                  }}
                >
                  {user.email}
                </strong>
                <small>Research Member</small>
              </div>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={handleLogout}
              style={{ alignSelf: 'flex-end' }}
            >
              Logout
            </button>
          </div>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            System Online
          </div>
        </header>

        {experimentsLoading && (
          <div style={{ padding: '24px', color: '#64748b' }}>
            Loading experiments...
          </div>
        )}

        {/* Dashboard */}
        {activePage === 'Dashboard' && (
          <section className="dashboard" id="dashboard">

            <div className="page-heading">
              <div>
                <h1>Dashboard</h1>
                <p>
                  Manage and monitor your robotics experiments.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                + New Experiment
              </button>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <span>Total Experiments</span>
                <h2>{totalExperiments}</h2>
                <small>All registered experiments</small>
              </div>

              <div className="stat-card">
                <span>In Progress</span>
                <h2>{String(inProgressCount).padStart(2, '0')}</h2>
                <small>Currently running</small>
              </div>

              <div className="stat-card">
                <span>Completed</span>
                <h2>{completedCount}</h2>
                <small>Successfully completed</small>
              </div>

              <div className="stat-card">
                <span>Failed</span>
                <h2>{failedCount}</h2>
                <small>Experiments with errors</small>
              </div>

            </div>

            <section className="panel">

              <div className="panel-heading">
                <div>
                  <h2>Recent Experiments</h2>
                  <p>
                    Overview of your latest experiment activities.
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => setActivePage('Experiments')}
                >
                  View All
                </button>
              </div>

              {renderExperimentTable()}

            </section>

            <section className="panel">

              <div className="panel-heading">
                <div>
                  <h2>Experiment Overview</h2>
                  <p>Summary of experiment performance.</p>
                </div>
              </div>

              <div className="overview-content">

                <div>
                  <strong>
                    {completedCount} / {totalExperiments}
                  </strong>
                  <p>Experiments completed</p>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>

                <span className="completion-rate">
                  {completionRate}% completion rate
                </span>

              </div>

            </section>

          </section>
        )}

        {/* Experiments */}
        {activePage === 'Experiments' && (
          <section className="dashboard" id="experiments">

            <div className="page-heading">
              <div>
                <h1>Experiments</h1>
                <p>Manage your robotics experiments.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                + New Experiment
              </button>
            </div>

            <section className="panel">

              <div className="panel-heading">
                <div>
                  <h2>Experiment Management</h2>
                  <p>
                    View and manage registered experiments.
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '20px',
                }}
              >
                <input
                  type="search"
                  value={experimentSearch}
                  onChange={(event) => {
                    setExperimentSearch(event.target.value)
                    setExperimentPage(1)
                  }}
                  placeholder="Search experiment, robot, or algorithm"
                  aria-label="Search experiments"
                  style={{
                    flex: '1 1 260px',
                    minWidth: 0,
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                  }}
                />

                <select
                  value={experimentSort}
                  onChange={(event) => {
                    setExperimentSort(event.target.value)
                    setExperimentPage(1)
                  }}
                  aria-label="Sort experiments"
                  style={{
                    flex: '0 1 190px',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    background: '#ffffff',
                  }}
                >
                  <option value="date-desc">Newest first</option>
                  <option value="date-asc">Oldest first</option>
                  <option value="name-asc">Name (A–Z)</option>
                  <option value="name-desc">Name (Z–A)</option>
                  <option value="status-asc">Status</option>
                </select>

                <select
                  value={experimentsPerPage}
                  onChange={(event) => {
                    setExperimentsPerPage(Number(event.target.value))
                    setExperimentPage(1)
                  }}
                  aria-label="Experiments per page"
                  style={{
                    flex: '0 1 140px',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    background: '#ffffff',
                  }}
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                </select>
              </div>

              {renderExperimentTable(
                paginatedExperiments,
                'No matching experiments found.',
                true
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginTop: '18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={currentExperimentPage === 1}
                    onClick={() =>
                      setExperimentPage((page) => Math.max(1, page - 1))
                    }
                  >
                    Previous
                  </button>
                  <span style={{ color: '#475569', fontSize: '13px' }}>
                    Page {currentExperimentPage} of {totalExperimentPages}
                  </span>
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={currentExperimentPage >= totalExperimentPages}
                    onClick={() =>
                      setExperimentPage((page) =>
                        Math.min(totalExperimentPages, page + 1)
                      )
                    }
                  >
                    Next
                  </button>
                </div>
              </div>

            </section>

          </section>
        )}

        {/* Results */}
        {activePage === 'Results' && (
          <section className="dashboard" id="results">

            <div className="page-heading">
              <div>
                <h1>Results</h1>
                <p>Analyze the performance of your robotics experiments.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage('Experiments')}
              >
                Manage Experiments
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>Experiments with Results</span>
                <h2>{experimentsWithAccuracy.length}</h2>
                <small>Experiments with recorded accuracy</small>
              </div>

              <div className="stat-card">
                <span>Average Accuracy</span>
                <h2>
                  {averageAccuracy === null
                    ? '—'
                    : `${averageAccuracy.toFixed(2)}%`}
                </h2>
                <small>Based on recorded accuracy values</small>
              </div>

              <div className="stat-card">
                <span>Average Execution Time</span>
                <h2>
                  {averageExecutionTime === null
                    ? '—'
                    : `${averageExecutionTime.toFixed(2)}s`}
                </h2>
                <small>Based on recorded execution times</small>
              </div>

              <div className="stat-card">
                <span>Completed Experiments</span>
                <h2>{completedCount}</h2>
                <small>Experiments marked as completed</small>
              </div>
            </div>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Experiment Results</h2>
                  <p>Search and review saved experiment metrics.</p>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '20px',
                }}
              >
                <input
                  type="search"
                  value={resultSearch}
                  onChange={(event) => setResultSearch(event.target.value)}
                  placeholder="Search experiment, robot, or algorithm"
                  aria-label="Search experiment results"
                  style={{
                    flex: '1 1 240px',
                    minWidth: 0,
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                  }}
                />

                <select
                  value={resultStatus}
                  onChange={(event) => setResultStatus(event.target.value)}
                  aria-label="Filter results by status"
                  style={{
                    flex: '0 1 180px',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    background: '#ffffff',
                  }}
                >
                  <option value="All">All statuses</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Experiment</th>
                      <th>Robot Type</th>
                      <th>Algorithm</th>
                      <th>Status</th>
                      <th>Accuracy</th>
                      <th>Execution Time</th>
                      <th>Result Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {experimentsLoading ? (
                      <tr>
                        <td colSpan="7">Loading results...</td>
                      </tr>
                    ) : filteredResultExperiments.length === 0 ? (
                      <tr>
                        <td colSpan="7">
                          No matching experiment results found.
                        </td>
                      </tr>
                    ) : (
                      filteredResultExperiments.map((experiment) => (
                        <tr key={experiment.id}>
                          <td>{experiment.name}</td>
                          <td>{experiment.robotType}</td>
                          <td>{experiment.algorithm}</td>
                          <td>{experiment.status}</td>
                          <td>
                            {typeof experiment.accuracy === 'number'
                              ? `${experiment.accuracy.toFixed(2)}%`
                              : '—'}
                          </td>
                          <td>
                            {typeof experiment.executionTime === 'number'
                              ? `${experiment.executionTime.toFixed(2)}s`
                              : '—'}
                          </td>
                          <td>{experiment.resultNotes || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <p style={{ marginTop: '16px', color: '#64748b', fontSize: '13px' }}>
                To add or update result metrics, open Experiments and select
                Edit for the experiment you want to update.
              </p>
            </section>

          </section>
        )}

        {/* Settings */}
        {activePage === 'Settings' && (
          <section className="dashboard" id="settings">

            <div className="page-heading">
              <div>
                <h1>Settings</h1>
                <p>Manage your account settings.</p>
              </div>
            </div>

            <section className="panel">
              <h2>Account Settings</h2>
              <p>
                Account settings will be available here.
              </p>
            </section>

          </section>
        )}

      </main>
    </div>
  )
}

export default App
