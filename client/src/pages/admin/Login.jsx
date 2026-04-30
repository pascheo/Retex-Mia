import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Login() {
  const navigate = useNavigate()
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!login.trim() || !password) {
      setError('Veuillez renseigner le login et le mot de passe.')
      return
    }
    setLoading(true)
    try {
      const res = await axios.post('/api/admin/login', { login, password })
      localStorage.setItem('admin_token', res.data.token)
      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.error || 'Identifiants incorrects.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f5f7fa',
    }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '16px' }}>
        {/* Logo / Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            background: '#1A3C6B',
            color: 'white',
            display: 'inline-block',
            padding: '12px 24px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontWeight: 'bold',
            fontSize: '16px',
          }}>
            DSI — CD78
          </div>
          <h1 style={{ fontSize: '20px', color: '#1A3C6B', marginBottom: '4px' }}>
            Administration
          </h1>
          <p style={{ fontSize: '13px', color: '#888' }}>REX POC MIA Artemia</p>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '20px', fontSize: '17px', color: '#1A3C6B' }}>Connexion</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Identifiant</label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '12px', fontSize: '15px', marginTop: '8px' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Connexion...
                </span>
              ) : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
