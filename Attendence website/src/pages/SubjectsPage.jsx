import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Plus, Edit2, Trash2, X, Book, Hash, Percent, Layers } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SubjectsPage() {
  const { subjects, addSubject, updateSubject, deleteSubject } = useApp()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSub, setEditingSub] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'Theory',
    minAttendance: 75
  })

  const handleOpenModal = (sub = null) => {
    if (sub) {
      setEditingSub(sub)
      setFormData({
        name: sub.name,
        code: sub.code,
        type: sub.type,
        minAttendance: sub.minAttendance
      })
    } else {
      setEditingSub(null)
      setFormData({ name: '', code: '', type: 'Theory', minAttendance: 75 })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingSub) {
      updateSubject(editingSub.id, formData)
      toast.success('Subject updated')
    } else {
      addSubject(formData)
      toast.success('Subject added')
    }
    setIsModalOpen(false)
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This will also remove it from the timetable.`)) {
      deleteSubject(id)
      toast.success('Subject deleted')
    }
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-title">Manage Subjects</h2>
          <p className="page-desc">Add, edit or remove academic subjects</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Subject
        </button>
      </div>

      <div className="grid-3">
        {subjects.map(sub => (
          <div key={sub.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{ 
                width: '48px', height: '48px', borderRadius: '12px', 
                background: 'var(--primary-bg)', color: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Book size={24} />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="icon-btn" onClick={() => handleOpenModal(sub)}><Edit2 size={14} /></button>
                <button className="icon-btn" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(sub.id, sub.name)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>{sub.name}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>{sub.code}</p>
            
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              <span className={`badge ${sub.type === 'Theory' ? 'badge-primary' : 'badge-neutral'}`}>
                {sub.type}
              </span>
              <span className="badge badge-neutral">Min: {sub.minAttendance}%</span>
            </div>

            <div className="separator" style={{ margin: '0 0 16px 0' }}></div>
            
            <button className="btn btn-secondary w-full" onClick={() => handleOpenModal(sub)}>
              View Details
            </button>
          </div>
        ))}

        <button 
          className="card" 
          style={{ 
            display: 'flex', flexDirection: 'column', alignItems: 'center', 
            justifyContent: 'center', border: '2px dashed var(--border)', 
            background: 'transparent', cursor: 'pointer', minHeight: '220px'
          }}
          onClick={() => handleOpenModal()}
        >
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <Plus size={20} className="text-muted" />
          </div>
          <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Add New Subject</p>
        </button>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editingSub ? 'Edit Subject' : 'Add Subject'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Subject Name</label>
                  <div className="input-wrap">
                    <input 
                      className="form-input" 
                      style={{ paddingLeft: '40px' }}
                      placeholder="e.g. Artificial Intelligence" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      required 
                    />
                    <Book size={18} className="search-icon" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subject Code</label>
                  <div className="input-wrap">
                    <input 
                      className="form-input" 
                      style={{ paddingLeft: '40px' }}
                      placeholder="e.g. CS401" 
                      value={formData.code}
                      onChange={e => setFormData({...formData, code: e.target.value})}
                      required 
                    />
                    <Hash size={18} className="search-icon" />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <div className="input-wrap">
                      <select 
                        className="form-select" 
                        style={{ paddingLeft: '40px' }}
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value})}
                      >
                        <option value="Theory">Theory</option>
                        <option value="Lab">Lab</option>
                      </select>
                      <Layers size={18} className="search-icon" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min. Attendance (%)</label>
                    <div className="input-wrap">
                      <input 
                        type="number" 
                        className="form-input" 
                        style={{ paddingLeft: '40px' }}
                        value={formData.minAttendance}
                        onChange={e => setFormData({...formData, minAttendance: parseInt(e.target.value)})}
                        min="0" max="100" 
                      />
                      <Percent size={18} className="search-icon" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingSub ? 'Save Changes' : 'Create Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
