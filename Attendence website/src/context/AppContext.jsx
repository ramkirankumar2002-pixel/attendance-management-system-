import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'

const AppContext = createContext(null)

const DEFAULT_SUBJECTS = [
  { name: 'Mathematics', code: 'MATH301', type: 'Theory', min_attendance: 75 },
  { name: 'Physics', code: 'PHY201', type: 'Theory', min_attendance: 75 },
  { name: 'Physics Lab', code: 'PHY201L', type: 'Lab', min_attendance: 75 },
  { name: 'Data Structures', code: 'CS302', type: 'Theory', min_attendance: 75 },
  { name: 'Web Development', code: 'CS404', type: 'Lab', min_attendance: 75 },
]

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [subjects, setSubjects] = useState([])
  const [timetable, setTimetable] = useState({
    Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: []
  })
  const [attendance, setAttendance] = useState({})
  const [notifications, setNotifications] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  // Initialization and Session management
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) {
        setUser(session.user)
        fetchUserData(session.user.id)
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) {
        setUser(session.user)
        fetchUserData(session.user.id)
      } else {
        setUser(null)
        setProfile(null)
        setSubjects([])
        setAttendance({})
        setTimetable({ Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [] })
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserData = async (userId) => {
    if (!userId) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      // Fetch profile
      const { data: profileData, error: pError } = await supabase
        .from('profiles')
        .select('id, full_name, institution, course, semester, avatar_url')
        .eq('id', userId)
        .single()

      if (pError && pError.code !== 'PGRST116') {
        throw pError
      }

      if (profileData) {
        setProfile(profileData)
      } else {
        // Create initial profile if it doesn't exist
        const initialProfile = {
          id: userId,
          full_name: session?.user?.user_metadata?.full_name || 'New Student',
          course: session?.user?.user_metadata?.course || 'B.Tech',
          avatar_url: '',
          institution: 'Indian Institute of Technology',
          semester: '1st Semester'
        }
        try {
          const { data: newProfile } = await supabase.from('profiles').insert(initialProfile).select().single()
          if (newProfile) setProfile(newProfile)
        } catch (err) {
          console.error('Error creating profile:', err)
          setProfile(initialProfile)
        }
      }

      // Fetch subjects
      const { data: subjectsData } = await supabase
        .from('subjects')
        .select('*')
        .eq('user_id', userId)

      if (subjectsData && subjectsData.length > 0) {
        setSubjects(subjectsData)
      } else {
        // Seed default subjects if none exist
        const seedSubjects = DEFAULT_SUBJECTS.map(s => ({ ...s, user_id: userId }))
        const { data: newSubjects } = await supabase.from('subjects').insert(seedSubjects).select()
        if (newSubjects) setSubjects(newSubjects)
      }

      // Fetch timetable
      const { data: timetableData } = await supabase
        .from('timetable')
        .select('*, subjects(name)')
        .eq('user_id', userId)

      if (timetableData) {
        const mappedTimetable = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [] }
        timetableData.forEach(item => {
          if (mappedTimetable[item.day]) {
            mappedTimetable[item.day].push({
              id: item.id,
              subjectId: item.subject_id,
              subjectName: item.subjects?.name,
              time: item.time,
              type: item.type
            })
          }
        })
        setTimetable(mappedTimetable)
      }

      // Fetch attendance
      const { data: attendanceData } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', userId)

      if (attendanceData) {
        const mappedAttendance = {}
        attendanceData.forEach(item => {
          if (!mappedAttendance[item.date]) mappedAttendance[item.date] = {}
          mappedAttendance[item.date][item.subject_id] = item.status
        })
        setAttendance(mappedAttendance)
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Auth actions
  const login = async (identity, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: identity, password })
    if (error) throw error
    return data
  }

  const signup = async (identity, password, name, course) => {
    const { data, error } = await supabase.auth.signUp({
      email: identity,
      password,
      options: {
        data: { full_name: name, course: course }
      }
    })
    if (error) throw error

    // Create profile
    if (data.user) {
      const { error: pError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: name,
        course: course,
        avatar_url: '',
        institution: 'Indian Institute of Technology',
        semester: '1st Semester'
      })
      if (pError) console.error('Profile creation error:', pError)
    }
    return data
  }

  const logout = async () => {
    await supabase.auth.signOut()
  }

  const updateUserProfile = async (updates) => {
    if (!user) return
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()

    if (error) throw error
    setProfile(data)
    return data
  }

  const uploadAvatar = async (file) => {
    if (!user) return

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/avatar.${fileExt}`
    const filePath = `${fileName}`

    // Upload image
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadError) throw uploadError

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    // Update profile with new avatar URL
    await updateUserProfile({ avatar_url: publicUrl })

    return publicUrl
  }

  // Data actions
  const markAttendance = async (date, subjectId, status) => {
    if (!user) return
    const { error } = await supabase
      .from('attendance')
      .upsert({
        user_id: user.id,
        date,
        subject_id: subjectId,
        status
      }, { onConflict: 'user_id,date,subject_id' })

    if (error) {
      console.error('Error marking attendance:', error)
    } else {
      setAttendance(prev => ({
        ...prev,
        [date]: { ...(prev[date] || {}), [subjectId]: status }
      }))
    }
  }

  const addSubject = async (sub) => {
    if (!user) return
    const { data, error } = await supabase
      .from('subjects')
      .insert({ ...sub, user_id: user.id })
      .select()
      .single()

    if (error) throw error
    setSubjects(prev => [...prev, data])
    return data
  }

  const updateSubject = async (id, updates) => {
    const { data, error } = await supabase
      .from('subjects')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    setSubjects(prev => prev.map(s => s.id === id ? data : s))
  }

  const deleteSubject = async (id) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id)
    if (error) throw error
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  const addClassToDay = async (day, cls) => {
    if (!user) return
    const { data, error } = await supabase
      .from('timetable')
      .insert({
        user_id: user.id,
        day,
        subject_id: cls.subjectId,
        time: cls.time,
        type: cls.type
      })
      .select('*, subjects(name)')
      .single()

    if (error) throw error
    setTimetable(prev => ({
      ...prev,
      [day]: [...prev[day], {
        id: data.id,
        subjectId: data.subject_id,
        subjectName: data.subjects?.name,
        time: data.time,
        type: data.type
      }]
    }))
  }

  const deleteClass = async (day, id) => {
    const { error } = await supabase.from('timetable').delete().eq('id', id)
    if (error) throw error
    setTimetable(prev => ({
      ...prev,
      [day]: prev[day].filter(c => c.id !== id)
    }))
  }

  const getOverallStats = () => {
    if (subjects.length === 0) return { overallPct: 0 }

    let totalPresents = 0
    let totalClasses = 0

    Object.values(attendance).forEach(dateData => {
      Object.values(dateData).forEach(status => {
        totalClasses++
        if (status === 'present') totalPresents++
      })
    })

    const overallPct = totalClasses > 0 ? Math.round((totalPresents / totalClasses) * 100) : 0
    return { overallPct }
  }

  const getSubjectStats = () => {
    return subjects.map(sub => {
      let presents = 0
      let total = 0

      Object.values(attendance).forEach(dateData => {
        if (dateData[sub.id]) {
          total++
          if (dateData[sub.id] === 'present') presents++
        }
      })

      const pct = total > 0 ? Math.round((presents / total) * 100) : 0
      return { ...sub, pct, presents, total }
    })
  }

  return (
    <AppContext.Provider value={{
      user: profile, session, loading, login, signup, logout, updateUserProfile, uploadAvatar,
      subjects, addSubject, updateSubject, deleteSubject,
      timetable, addClassToDay, deleteClass,
      attendance, markAttendance,
      getOverallStats, getSubjectStats,
      notifications, setNotifications,
      searchQuery, setSearchQuery
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
