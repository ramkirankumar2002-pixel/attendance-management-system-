import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { 
  Calendar as CalendarIcon, Check, X, Save, 
  ChevronLeft, ChevronRight, Clock, BookOpen, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { format, addDays, subDays, startOfToday } from 'date-fns'

export default function AttendancePage() {
  const { timetable, attendance, saveDayAttendance, getSubjectStats } = useApp()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [dayRecord, setDayRecord] = useState({})
  
  const dateKey = format(selectedDate, 'yyyy-MM-dd')
  const dayName = format(selectedDate, 'EEE') // Mon, Tue, etc.
  
  const scheduledClasses = timetable[dayName] || []

  // Load existing attendance for selected date
  useEffect(() => {
    const existing = attendance[dateKey] || {}
    const initialRecord = {}
    scheduledClasses.forEach(cls => {
      initialRecord[cls.subjectId] = existing[cls.subjectId] || ''
    })
    setDayRecord(initialRecord)
  }, [dateKey, scheduledClasses, attendance])

  const handleMark = (subjectId, status) => {
    setDayRecord(prev => ({ ...prev, [subjectId]: status }))
  }

  const handleSave = () => {
    saveDayAttendance(dateKey, dayRecord)
    toast.success(`Attendance saved for ${format(selectedDate, 'MMMM do')}`)
  }

  const handlePrevDay = () => setSelectedDate(subDays(selectedDate, 1))
  const handleNextDay = () => setSelectedDate(addDays(selectedDate, 1))
  const handleToday = () => setSelectedDate(new Date())

  const stats = getSubjectStats()
  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-title">Daily Attendance</h2>
          <p className="page-desc">Mark your presence for today's classes</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-icon" onClick={handlePrevDay}><ChevronLeft size={18} /></button>
          <button className={`btn ${isToday ? 'btn-primary' : 'btn-secondary'}`} onClick={handleToday}>Today</button>
          <button className="btn btn-secondary btn-icon" onClick={handleNextDay}><ChevronRight size={18} /></button>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: 'var(--primary-bg)', color: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <CalendarIcon size={20} />
              </div>
              <div>
                <h3 className="card-title">{format(selectedDate, 'EEEE, MMMM do')}</h3>
                <p className="card-subtitle">{scheduledClasses.length} classes scheduled</p>
              </div>
            </div>
            {scheduledClasses.length > 0 && (
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={18} /> Save Attendance
              </button>
            )}
          </div>

          {scheduledClasses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><CalendarIcon size={30} /></div>
              <p className="empty-state-title">No classes scheduled</p>
              <p className="empty-state-desc">You don't have any classes in your timetable for this day.</p>
              <button className="btn btn-secondary btn-sm mt-3">Edit Timetable</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Subject & Time</th>
                    <th>Type</th>
                    <th className="text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {scheduledClasses.map(cls => {
                    const status = dayRecord[cls.subjectId]
                    const subInfo = stats.find(s => s.id === cls.subjectId)
                    
                    return (
                      <tr key={cls.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cls.subjectName}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
                            <Clock size={12} /> {cls.time}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${cls.type === 'Theory' ? 'badge-primary' : 'badge-neutral'}`}>
                            {cls.type}
                          </span>
                        </td>
                        <td>
                          <div className="flexCenter">
                            <div className="attend-toggle">
                              <button 
                                className={`attend-toggle-btn present ${status === 'present' ? 'active' : ''}`}
                                onClick={() => handleMark(cls.subjectId, 'present')}
                              >
                                <Check size={14} style={{ marginRight: '4px' }} /> Present
                              </button>
                              <button 
                                className={`attend-toggle-btn absent ${status === 'absent' ? 'active' : ''}`}
                                onClick={() => handleMark(cls.subjectId, 'absent')}
                              >
                                <X size={14} style={{ marginRight: '4px' }} /> Absent
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex" style={{ flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <h3 className="card-title">Day Summary</h3>
            <div style={{ marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Present</span>
                <span className="fw-700" style={{ color: 'var(--success)' }}>
                  {Object.values(dayRecord).filter(v => v === 'present').length}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Absent</span>
                <span className="fw-700" style={{ color: 'var(--danger)' }}>
                  {Object.values(dayRecord).filter(v => v === 'absent').length}
                </span>
              </div>
              <div className="separator" style={{ margin: '12px 0' }}></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Pending</span>
                <span className="fw-700">
                  {scheduledClasses.length - Object.values(dayRecord).filter(v => v !== '').length}
                </span>
              </div>
            </div>
          </div>

          <div className="card" style={{ border: '1px solid rgba(245,158,11,0.2)', background: 'var(--warning-bg)' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <AlertCircle size={20} style={{ color: 'var(--warning)', flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#92400E', marginBottom: '4px' }}>Pro Tip</p>
                <p style={{ fontSize: '12px', color: '#92400E', opacity: 0.9 }}>
                  Regularly marking attendance helps in accurate bunk predictions and exam eligibility alerts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
