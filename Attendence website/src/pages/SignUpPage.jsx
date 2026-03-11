import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { GraduationCap, User, Mail, Lock, Book } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    identity: '',
    password: '',
    confirmPassword: '',
    course: ''
  })
  const [loading, setLoading] = useState(false)
  const { signup } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match')
    }

    setLoading(true)
    try {
      await signup(formData.identity, formData.password, formData.name, formData.course || 'B.Tech')
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.message || 'Failed to create account')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="auth-modern-container">
      <div className="auth-modern-card signup-mode">
        {/* Left Section: Welcome Message (for Signup) */}
        <div className="auth-panel auth-panel-welcome">
          <div className="welcome-content">
            <h1 className="welcome-heading">HELLO THERE!</h1>
            <p className="welcome-desc">
              Join AttendTrack today and start managing your academic journey like a pro.
            </p>
          </div>
        </div>

        {/* Right Section: Register Form */}
        <div className="auth-panel auth-panel-form">
          <div className="auth-logo" style={{ marginBottom: '32px', justifyContent: 'flex-end' }}>
            <div className="auth-logo-text" style={{ color: 'white' }}>Attend<span style={{ color: '#6366F1' }}>Track</span></div>
            <div className="auth-logo-icon" style={{ marginLeft: '10px' }}><GraduationCap size={24} /></div>
          </div>

          <h2 className="auth-modern-title" style={{ textAlign: 'right' }}>Sign Up</h2>
          <p className="auth-modern-subtitle" style={{ textAlign: 'right' }}>Create your free student account.</p>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label className="auth-input-label">Full Name</label>
              <div className="auth-input-wrapper">
                <User size={18} className="auth-input-icon" />
                <input
                  name="name"
                  type="text"
                  className="auth-modern-input"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label className="auth-input-label">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={18} className="auth-input-icon" />
                <input
                  name="identity"
                  type="email"
                  className="auth-modern-input"
                  placeholder="name@email.com"
                  value={formData.identity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label className="auth-input-label">Password</label>
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-input-icon" />
                <input
                  name="password"
                  type="password"
                  className="auth-modern-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label className="auth-input-label">Confirm Password</label>
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-input-icon" />
                <input
                  name="confirmPassword"
                  type="password"
                  className="auth-modern-input"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="auth-modern-btn"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?
            <Link to="/login" className="auth-switch-link">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
