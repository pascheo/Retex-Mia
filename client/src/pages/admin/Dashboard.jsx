import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts'

function AdminNav() {
  const navigate = useNavigate()
  function logout() {
    localStorage.removeItem('admin_token')
    navigate('/admin/login')
  }
  return (
    <nav style={{
      background: '#1A3C6B',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      height: '52px',
      gap: '0',
    }}>
      <span style={{ fontWeight: 'bold', fontSize: '15px', marginRight: '32px' }}>
        DSI — CD78 | MIA Admin
      </span>
      {[
        { to: '/admin', label: 'Tableau de bord' },
        { to: '/admin/reponses', label: 'Réponses' },
        { to: '/admin/analyse', label: 'Analyse' },
      ].map((item) => (
        <Link
          key={item.to}
          to={item.to}
          style={{
            color: 'white',
            textDecoration: 'none',
            padding: '16px 16px',
            fontSize: '14px',
            borderBottom: window.location.pathname === item.to ? '3px solid #F5A623' : '3px solid transparent',
          }}
        >
          {item.label}
        </Link>
      ))}
      <div style={{ flex: 1 }} />
      <button
        onClick={logout}
        style={{
          background: 'transparent',
          border: '1px solid rgba(255,255,255,0.4)',
          color: 'white',
          padding: '6px 16px',
          borderRadius: '4px',
          fontSize: '13px',
          cursor: 'pointer',
        }}
      >
        Déconnexion
      </button>
    </nav>
  )
}

function StatCard({ label, value, sub }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1A3C6B' }}>{value ?? '—'}</div>
      <div style={{ fontSize: '13px', color: '#555', marginTop: '4px' }}>{label}</div>
      {sub && <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    axios.get('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => setStats(res.data))
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('admin_token')
          window.location.href = '/admin/login'
        } else {
          setError('Erreur lors du chargement des statistiques.')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const radarData = stats ? [
    { subject: 'A — Pertinence', value: stats.moyennesGlobales?.A || 0 },
    { subject: 'B — UX', value: stats.moyennesGlobales?.B || 0 },
    { subject: 'C — Qualité', value: stats.moyennesGlobales?.C || 0 },
    { subject: 'D — Avancées', value: stats.moyennesGlobales?.D || 0 },
    { subject: 'E — Sécurité', value: stats.moyennesGlobales?.E || 0 },
    { subject: 'F — Intégration', value: stats.moyennesGlobales?.F || 0 },
  ] : []

  function formatDate(d) {
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="admin-layout">
      <AdminNav />
      <div className="admin-content">
        <h1 style={{ marginBottom: '24px', fontSize: '22px' }}>Tableau de bord</h1>

        {loading && (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
            <p style={{ marginTop: '12px', color: '#888' }}>Chargement...</p>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {stats && (
          <>
            {/* KPI cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              <StatCard label="Répondants" value={stats.totalRepondants} />
              <StatCard label="Réponses (cas d'usage)" value={stats.totalReponses} />
              <StatCard label="Directions représentées" value={stats.directionsRepresentees} />
              <StatCard
                label="Note globale"
                value={stats.moyennesGlobales?.globale != null ? `${stats.moyennesGlobales.globale}/4` : '—'}
                sub="Moyenne toutes sections"
              />
              <StatCard label="Recommandations favorables" value={stats.recommandations?.favorable ?? 0} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px' }}>
              {/* Radar Chart */}
              <div className="card">
                <h2 style={{ fontSize: '15px', marginBottom: '16px' }}>Moyennes par axe</h2>
                {radarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 4]} tick={{ fontSize: 10 }} />
                      <Radar dataKey="value" stroke="#1A3C6B" fill="#1A3C6B" fillOpacity={0.3} />
                      <Tooltip formatter={(v) => v?.toFixed(2)} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ color: '#aaa', textAlign: 'center', padding: '48px 0' }}>Aucune donnée</p>
                )}
              </div>

              {/* Averages by direction */}
              <div className="card">
                <h2 style={{ fontSize: '15px', marginBottom: '16px' }}>Moyennes par direction</h2>
                {stats.moyennesParDirection?.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Direction</th>
                          <th>Rép.</th>
                          <th>A</th>
                          <th>B</th>
                          <th>C</th>
                          <th>Globale</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.moyennesParDirection.map((d) => (
                          <tr key={d.direction}>
                            <td><strong>{d.direction}</strong></td>
                            <td>{d.nbReponses}</td>
                            <td>{d.moyennes?.A?.toFixed(1) ?? '—'}</td>
                            <td>{d.moyennes?.B?.toFixed(1) ?? '—'}</td>
                            <td>{d.moyennes?.C?.toFixed(1) ?? '—'}</td>
                            <td><strong>{d.globale?.toFixed(2) ?? '—'}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ color: '#aaa', textAlign: 'center', padding: '32px 0' }}>Aucune donnée</p>
                )}
              </div>
            </div>

            {/* Latest submissions */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '15px' }}>Dernières soumissions</h2>
                <Link to="/admin/reponses" style={{ fontSize: '13px' }}>Voir tout</Link>
              </div>
              {stats.dernieresReponses?.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Direction</th>
                      <th>Cas d'usage</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.dernieresReponses.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontSize: '13px', color: '#666' }}>{formatDate(r.soumisLe)}</td>
                        <td><span className="badge badge-primary">{r.direction}</span></td>
                        <td style={{ fontSize: '13px' }}>{r.casUsage}</td>
                        <td>
                          <Link to={`/admin/reponses/${r.id}`} style={{ fontSize: '13px' }}>Voir</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ color: '#aaa', textAlign: 'center', padding: '32px 0' }}>Aucune réponse pour le moment.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export { AdminNav }
