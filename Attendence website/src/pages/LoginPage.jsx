import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { GraduationCap, User, Lock, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await login(identity, password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.message || 'Failed to login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-modern-container">
      <div className="auth-modern-card">
        {/* Left Section: Login Form */}
        <div className="auth-panel auth-panel-form">
          <div className="auth-logo" style={{ marginBottom: '40px' }}>
            <div className="auth-logo-icon"><GraduationCap size={24} /></div>
            <div className="auth-logo-text" style={{ color: 'white' }}>Attend<span style={{ color: '#6366F1' }}>Track</span></div>
          </div>

          <h2 className="auth-modern-title">Login</h2>
          <p className="auth-modern-subtitle">Welcome back! Please enter your details.</p>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label className="auth-input-label">Email Address</label>
              <div className="auth-input-wrapper">
                <User size={18} className="auth-input-icon" />
                <input
                  type="email"
                  className="auth-modern-input"
                  placeholder="Enter your email"
                  value={identity}
                  onChange={(e) => setIdentity(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label className="auth-input-label">Password</label>
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-modern-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <div
                  className="password-toggle"
                  style={{ color: '#94a3b8' }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="auth-modern-btn"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="auth-switch-text">
            Don't have an account?
            <Link to="/signup" className="auth-switch-link">Sign Up</Link>
          </p>
        </div>

        {/* Right Section: Welcome Panel (rendered by CSS split) */}
        <div className="auth-panel auth-panel-welcome">
          <div className="welcome-content">
            <h1 className="welcome-heading">WELCOME BACK!</h1>
            <p className="welcome-desc">
              We are happy to have you here again. Manage your attendance smarter with AttendTrack.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
