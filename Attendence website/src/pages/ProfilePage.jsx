import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  User, Mail, GraduationCap, MapPin,
  Settings, Shield, Bell, AppWindow,
  Edit2, Camera, Save, LogOut, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateUserProfile, uploadAvatar, logout, getOverallStats, subjects } = useApp()
  const [activeTab, setActiveTab] = useState('account')
  const [isEditing, setIsEditing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    institution: '',
    course: '',
    semester: ''
  })

  const fileInputRef = useRef(null)
  const navigate = useNavigate()
  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      // No need for navigate if PrivateRoute handles it, but let's be safe
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Failed to logout')
    }
  }

  // Sync formData with user profile when profile is fetched or editing state changes
  useEffect(() => {
    if (user && !isEditing) {
      setFormData({
        full_name: user.full_name || '',
        institution: user.institution || '',
        course: user.course || '',
        semester: user.semester || ''
      })
    }
  }, [user, isEditing])

  const stats = getOverallStats ? getOverallStats() : { overallPct: 0 }
  const initials = (user?.full_name || 'User').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  const handleSave = async () => {
    if (!formData.full_name.trim()) return toast.error('Full Name cannot be empty')

    setSaving(true)
    try {
      await updateUserProfile({
        full_name: formData.full_name,
        institution: formData.institution,
        course: formData.course,
        semester: formData.semester
      })
      setIsEditing(false)
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png']
    if (!validTypes.includes(file.type)) {
      return toast.error('Please upload a valid image (JPG, PNG)')
    }

    if (file.size > 2 * 1024 * 1024) {
      return toast.error('Image size must be less than 2MB')
    }

    setUploading(true)
    try {
      await uploadAvatar(file)
      toast.success('Profile photo updated!')
    } catch (error) {
      toast.error(error.message || 'Failed to upload photo')
    } finally {
      setUploading(false)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="page-enter">
      <div className="profile-hero">
        <div className="profile-avatar-large" style={{
          width: '100px',
          height: '100px',
          fontSize: '40px',
          boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
          border: '4px solid rgba(255,255,255,0.3)',
          overflow: 'hidden',
          background: user?.avatar_url ? 'white' : 'rgba(255,255,255,0.2)',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 700
        }}>
          {uploading ? (
            <Loader2 className="animate-spin text-white" size={32} />
          ) : user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt="Avatar"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            initials
          )}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            hidden
            accept="image/*"
          />

          <button
            className="icon-btn camera-btn"
            onClick={triggerFileInput}
            disabled={uploading}
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'white',
              color: 'var(--primary)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: uploading ? 'not-allowed' : 'pointer',
              zIndex: 10
            }}
          >
            <Camera size={16} />
          </button>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 className="profile-name">{user?.full_name || 'Loading...'}</h2>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>Student</span>
          </div>
          <p className="profile-meta">{user?.course || 'Not specified'} • {user?.semester || 'Not specified'}</p>
          <div className="profile-stats">
            <div>
              <div className="profile-stat-val">{subjects?.length || 0}</div>
              <div className="profile-stat-label">Subjects</div>
            </div>
            <div>
              <div className="profile-stat-val">{stats.overallPct}%</div>
              <div className="profile-stat-label">Attendance</div>
            </div>
            <div>
              <div className="profile-stat-val">{stats.overallPct >= 75 ? 'A+' : 'C'}</div>
              <div className="profile-stat-label">Grade</div>
            </div>
          </div>
        </div>
        <div>
          {!isEditing ? (
            <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
              <Edit2 size={16} /> Edit Profile
            </button>
          ) : (
            <button className="btn btn-success" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`} onClick={() => setActiveTab('account')}>Account Info</button>
        <button className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')}>Security</button>
        <button className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>Preferences</button>
      </div>

      {activeTab === 'account' && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Personal Information</h3>
            <div className="form-group mt-4">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={formData.full_name}
                readOnly={!isEditing}
                onChange={e => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="form-group mt-3">
              <label className="form-label">Institution</label>
              <input
                className="form-input"
                value={formData.institution}
                readOnly={!isEditing}
                onChange={e => setFormData({ ...formData, institution: e.target.value })}
              />
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">Academic Details</h3>
            <div className="form-group mt-4">
              <label className="form-label">Course / Program</label>
              <input
                className="form-input"
                value={formData.course}
                readOnly={!isEditing}
                onChange={e => setFormData({ ...formData, course: e.target.value })}
              />
            </div>
            <div className="form-group mt-3">
              <label className="form-label">Current Semester</label>
              <input
                className="form-input"
                value={formData.semester}
                readOnly={!isEditing}
                onChange={e => setFormData({ ...formData, semester: e.target.value })}
              />
            </div>

            <div className="alert alert-primary mt-4">
              <Shield size={18} className="alert-icon" />
              <p>Profile information is synced across your devices.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="card" style={{ maxWidth: '600px' }}>
          <h3 className="card-title">Privacy & Security</h3>
          <div className="form-group mt-4">
            <label className="form-label">Current Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          <div className="form-group mt-3">
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          <button className="btn btn-primary mt-4">Update Password</button>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="card" style={{ maxWidth: '600px' }}>
          <h3 className="card-title">Preferences</h3>
          {[
            { title: 'Attendance Threshold', desc: 'Alert me when below 75%' },
            { title: 'Push Notifications', desc: 'Enable browser push alerts' },
          ].map((n, i) => (
            <div key={i} className="flex justify-between items-center py-3" style={{ borderBottom: i === 0 ? '1px solid var(--border-light)' : 'none' }}>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 600 }}>{n.title}</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{n.desc}</p>
              </div>
              <input type="checkbox" defaultChecked />
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <button className="btn btn-danger" style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' }} onClick={handleLogout}>
          <LogOut size={18} /> Sign Out of Account
        </button>
      </div>
    </div>
  )
}
