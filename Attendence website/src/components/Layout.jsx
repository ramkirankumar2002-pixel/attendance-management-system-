import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopNav from './TopNav'

export default function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <TopNav />
        <main className="page-content page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
