import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Plus, Trash2, Edit2, X, Clock, BookOpen, Layers } from 'lucide-react'
import toast from 'react-hot-toast'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const TIME_SLOTS = [
  '09:00–10:00', '10:00–11:00', '11:00–12:00', 
  '12:00–01:00', '01:00–02:00', '02:00–03:00', '03:00–04:00'
]

export default function TimetablePage() {
  const { timetable, subjects, addClassToDay, updateClass, deleteClass } = useApp()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [formData, setFormData] = useState({
    day: 'Mon',
    subjectId: subjects[0]?.id || '',
    time: TIME_SLOTS[0],
    type: 'Theory'
  })

  const handleOpenModal = (day = 'Mon', slot = TIME_SLOTS[0], existingClass = null) => {
    if (existingClass) {
      setEditingClass(existingClass)
      setFormData({
        day,
        subjectId: existingClass.subjectId,
        time: existingClass.time,
        type: existingClass.type
      })
    } else {
      setEditingClass(null)
      setFormData({ ...formData, day, time: slot })
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingClass(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const subject = subjects.find(s => s.id === parseInt(formData.subjectId))
    const classData = {
      subjectId: parseInt(formData.subjectId),
      subjectName: subject?.name || 'Unknown',
      time: formData.time,
      type: formData.type
    }

    if (editingClass) {
      updateClass(formData.day, editingClass.id, classData)
      toast.success('Class updated')
    } else {
      addClassToDay(formData.day, classData)
      toast.success('Class added to timetable')
    }
    handleCloseModal()
  }

  const handleDelete = (day, id) => {
    if (window.confirm('Are you sure you want to remove this class?')) {
      deleteClass(day, id)
      toast.success('Class removed')
    }
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-title">Weekly Timetable</h2>
          <p className="page-desc">Manage your weekly class schedule</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Class
        </button>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="timetable-grid">
          <table className="timetable-table">
            <thead>
              <tr>
                <th className="time-cell" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>Time</th>
                {DAYS.map(day => (
                  <th key={day} className={`day-header ${new Date().getDay() === (DAYS.indexOf(day)+1) ? 'today' : ''}`}>
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map(slot => (
                <tr key={slot}>
                  <td className="time-cell">{slot}</td>
                  {DAYS.map(day => {
                    const classes = (timetable[day] || []).filter(c => c.time === slot)
                    return (
                      <td key={day} className="class-cell">
                        {classes.map(cls => (
                          <div key={cls.id} className="class-item">
                            <div className="class-item-name">{cls.subjectName}</div>
                            <div className="class-item-code">{cls.time}</div>
                            <span className={`class-item-badge ${cls.type.toLowerCase()}`}>
                              {cls.type}
                            </span>
                            <div className="class-item-actions">
                              <button className="class-action-btn" onClick={() => handleOpenModal(day, slot, cls)}>
                                <Edit2 size={10} />
                              </button>
                              <button className="class-action-btn" onClick={() => handleDelete(day, cls.id)}>
                                <Trash2 size={10} />
                              </button>
                            </div>
                          </div>
                        ))}
                        {classes.length === 0 && (
                          <button className="add-class-btn" onClick={() => handleOpenModal(day, slot)}>
                            <Plus size={14} />
                          </button>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editingClass ? 'Edit Class' : 'Add New Class'}</h3>
              <button className="modal-close" onClick={handleCloseModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Day of Week</label>
                  <select 
                    className="form-select" 
                    value={formData.day} 
                    onChange={e => setFormData({...formData, day: e.target.value})}
                  >
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select 
                    className="form-select" 
                    value={formData.subjectId} 
                    onChange={e => setFormData({...formData, subjectId: e.target.value})}
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Time Slot</label>
                    <select 
                      className="form-select" 
                      value={formData.time} 
                      onChange={e => setFormData({...formData, time: e.target.value})}
                    >
                      {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select 
                      className="form-select" 
                      value={formData.type} 
                      onChange={e => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="Theory">Theory</option>
                      <option value="Lab">Lab</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingClass ? 'Update Class' : 'Add Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
