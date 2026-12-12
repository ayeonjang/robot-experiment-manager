
import { useState } from 'react'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [showForm, setShowForm] = useState(false)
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

            <form
              onSubmit={(e) => {
                e.preventDefault()
                alert('Experiment form submitted!')
                setShowForm(false)
              }}
            >
              <label>Experiment Name</label>
              <input type="text" placeholder="Enter experiment name" required />

              <label>Robot Type</label>
              <select required>
                <option value="">Select robot type</option>
                <option>Humanoid</option>
                <option>Robot Arm</option>
                <option>Mobile Robot</option>
                <option>Other</option>
              </select>

              <label>Algorithm</label>
              <input
                type="text"
                placeholder="e.g. Reinforcement Learning"
                required
              />

              <label>Description</label>
              <textarea placeholder="Describe your experiment..." rows="4" />

              <label>Parameters</label>
              <textarea placeholder="Enter experiment parameters..." rows="3" />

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
    className={`nav-item ${activePage === 'Dashboard' ? 'active' : ''}`}
    href="#dashboard"
    onClick={() => setActivePage('Dashboard')}
  >
    <span>▦</span> Dashboard
  </a>

  <a
    className={`nav-item ${activePage === 'Experiments' ? 'active' : ''}`}
    href="#experiments"
    onClick={() => setActivePage('Experiments')}
  >
    <span>◈</span> Experiments
  </a>

  <a
    className={`nav-item ${activePage === 'Results' ? 'active' : ''}`}
    href="#results"
    onClick={() => setActivePage('Results')}
  >
    <span>▤</span> Results
  </a>
</nav>

        <div className="sidebar-bottom">
          <div className="menu-label">ACCOUNT</div>
          <a className="nav-item" href="#settings">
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
        <h2>24</h2>
        <small>All registered experiments</small>
      </div>
      <div className="stat-card">
        <span>In Progress</span>
        <h2>05</h2>
        <small>Currently running</small>
      </div>
      <div className="stat-card">
        <span>Completed</span>
        <h2>16</h2>
        <small>Successfully completed</small>
      </div>
      <div className="stat-card">
        <span>Failed</span>
        <h2>03</h2>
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
            <tr>
              <td>Humanoid Walking Test</td>
              <td>Humanoid</td>
              <td>Reinforcement Learning</td>
              <td><span className="badge progress">In Progress</span></td>
              <td>2026.12.12</td>
            </tr>
            <tr>
              <td>Robot Arm Control</td>
              <td>Robot Arm</td>
              <td>PID Control</td>
              <td><span className="badge completed">Completed</span></td>
              <td>2026.12.11</td>
            </tr>
            <tr>
              <td>Object Recognition</td>
              <td>Mobile Robot</td>
              <td>Computer Vision</td>
              <td><span className="badge failed">Failed</span></td>
              <td>2026.12.10</td>
            </tr>
          </tbody>
        </table>
      </div>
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
          <strong>16 / 24</strong>
          <p>Experiments completed</p>
        </div>
        <div className="progress-track">
          <div className="progress-fill"></div>
        </div>
        <span className="completion-rate">67% completion rate</span>
      </div>
    </section>
  </section>
)}

{activePage === 'Experiments' && (
  <section className="dashboard">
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
            <tr>
              <td>Humanoid Walking Test</td>
              <td>Humanoid</td>
              <td>Reinforcement Learning</td>
              <td><span className="badge progress">In Progress</span></td>
              <td>2026.12.12</td>
            </tr>
            <tr>
              <td>Robot Arm Control</td>
              <td>Robot Arm</td>
              <td>PID Control</td>
              <td><span className="badge completed">Completed</span></td>
              <td>2026.12.11</td>
            </tr>
            <tr>
              <td>Object Recognition</td>
              <td>Mobile Robot</td>
              <td>Computer Vision</td>
              <td><span className="badge failed">Failed</span></td>
              <td>2026.12.10</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
)}

{activePage === 'Results' && (
  <section className="dashboard">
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
  <section className="dashboard">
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
