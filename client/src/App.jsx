import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import FormWizard from './pages/FormWizard.jsx'
import Confirmation from './pages/Confirmation.jsx'
import Login from './pages/admin/Login.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import Reponses from './pages/admin/Reponses.jsx'
import ReponseDetail from './pages/admin/ReponseDetail.jsx'
import Analyse from './pages/admin/Analyse.jsx'

function RequireAuth({ children }) {
  const token = localStorage.getItem('admin_token')
  if (!token) {
    return <Navigate to="/admin/login" replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FormWizard />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/reponses"
          element={
            <RequireAuth>
              <Reponses />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/reponses/:id"
          element={
            <RequireAuth>
              <ReponseDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/analyse"
          element={
            <RequireAuth>
              <Analyse />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
