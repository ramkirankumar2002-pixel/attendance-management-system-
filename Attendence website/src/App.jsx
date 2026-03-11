import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import DashboardPage from './pages/DashboardPage'
import TimetablePage from './pages/TimetablePage'
import AttendancePage from './pages/AttendancePage'
import SubjectsPage from './pages/SubjectsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import CalculatorPage from './pages/CalculatorPage'
import ProfilePage from './pages/ProfilePage'

function PrivateRoute({ children }) {
  const { session, loading } = useApp()
  if (loading) return (
    <div className="flex-center h-screen" style={{ flexDirection: 'column', gap: '16px' }}>
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      <p style={{ color: 'var(--text-muted)' }}>Loading your profile...</p>
    </div>
  )
  return session ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { session } = useApp()
  return !session ? children : <Navigate to="/dashboard" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignUpPage /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="calculator" element={<CalculatorPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
