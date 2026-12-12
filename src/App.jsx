
import { useState } from 'react'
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
  const [experiments, setExperiments] = useState(initialExperiments)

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

  const handleExperimentSubmit = (e) => {
    e.preventDefault()

    const formData = new FormData(e.target)

    const newExperiment = {
      id: Date.now(),
      name: formData.get('name'),
      robotType: formData.get('robotType'),
      algorithm: formData.get('algorithm'),
      description: formData.get('description'),
      parameters: formData.get('parameters'),
      status: 'In Progress',
      date: new Date().toLocaleDateString('sv-SE').replaceAll('-', '.'),
    }

    setExperiments((prevExperiments) => [
      newExperiment,
      ...prevExperiments,
    ])

    e.target.reset()
    setShowForm(false)
  }

  const renderExperimentTable = () => (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Experiment Name</th>
            <th>Robot Type</th>
            <th>Algorithm</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {experiments.length === 0 ? (
            <tr>
              <td colSpan="5">No experiments registered yet.</td>
            </tr>
          ) : (
            experiments.map((experiment) => (
              <tr key={experiment.id}>
                <td>{experiment.name}</td>
                <td>{experiment.robotType}</td>
                <td>{experiment.algorithm}</td>
                <td>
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
                </td>
                <td>{experiment.date}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="app">
      {showForm && (
        <div className="form-overlay">
          <div className="experiment-form">
            <div className="panel-heading">
              <div>
                <h2>New Experiment</h2>
                <p>Register a new robotics experiment.</p>
              </div>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleExperimentSubmit}>
              <label>Experiment Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter experiment name"
                required
              />

              <label>Robot Type</label>
              <select name="robotType" required>
                <option value="">Select robot type</option>
                <option value="Humanoid">Humanoid</option>
                <option value="Robot Arm">Robot Arm</option>
                <option value="Mobile Robot">Mobile Robot</option>
                <option value="Other">Other</option>
              </select>

              <label>Algorithm</label>
              <input
                type="text"
                name="algorithm"
                placeholder="e.g. Reinforcement Learning"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                placeholder="Describe your experiment..."
                rows="4"
              />

              <label>Parameters</label>
              <textarea
                name="parameters"
                placeholder="Enter experiment parameters..."
                rows="3"
              />

              <button type="submit" className="primary-button">
                Register Experiment
              </button>
            </form>
          </div>
        </div>
      )}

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

          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <strong>Researcher</strong>
              <small>Research Member</small>
            </div>
          </div>
        </div>
      </aside>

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

        {activePage === 'Dashboard' && (
          <section className="dashboard" id="dashboard">
            <div className="page-heading">
              <div>
                <h1>Dashboard</h1>
                <p>Manage and monitor your robotics experiments.</p>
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
                  <p>Overview of your latest experiment activities.</p>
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
                  <p>View and manage registered experiments.</p>
                </div>
              </div>

              {renderExperimentTable()}
            </section>
          </section>
        )}

        {activePage === 'Results' && (
          <section className="dashboard" id="results">
            <div className="page-heading">
              <div>
                <h1>Results</h1>
                <p>Review your experiment results.</p>
              </div>
            </div>

            <section className="panel">
              <h2>Experiment Results</h2>
              <p>Experiment result analysis will be available here.</p>
            </section>
          </section>
        )}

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
              <p>Account settings will be available here.</p>
            </section>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
