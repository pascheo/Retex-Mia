import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { AdminNav } from './Dashboard.jsx'

export default function Reponses() {
  const navigate = useNavigate()
  const [reponses, setReponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
  }

  function handleAuthError(err) {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      navigate('/admin/login')
    }
  }

  useEffect(() => {
    axios.get('/api/admin/reponses', { headers: getHeaders() })
      .then((res) => setReponses(res.data))
      .catch((err) => {
        handleAuthError(err)
        setError('Erreur lors du chargement des réponses.')
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleDelete(id) {
    if (!window.confirm('Confirmer la suppression de cette réponse ?')) return
    setDeleting(id)
    try {
      await axios.delete(`/api/admin/reponses/${id}`, { headers: getHeaders() })
      setReponses((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      handleAuthError(err)
      alert('Erreur lors de la suppression.')
    } finally {
      setDeleting(null)
    }
  }

  async function handleExportCSV() {
    try {
      const res = await axios.get('/api/admin/export/csv', {
        headers: getHeaders(),
        responseType: 'blob',
      })
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `Export_MIA_${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      handleAuthError(err)
      alert('Erreur lors de l\'export CSV.')
    }
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="admin-layout">
      <AdminNav />
      <div className="admin-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '22px' }}>Réponses collectées</h1>
          <button
            className="btn-secondary"
            onClick={handleExportCSV}
            style={{ fontSize: '13px', padding: '8px 16px' }}
          >
            Exporter CSV
          </button>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {!loading && reponses.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
            <p style={{ color: '#888' }}>Aucune réponse enregistrée pour le moment.</p>
          </div>
        )}

        {reponses.length > 0 && (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Direction</th>
                    <th>Répondant</th>
                    <th>Cas d'usage</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reponses.map((r) => (
                    <tr key={r.id}>
                      <td style={{ color: '#aaa', fontSize: '12px' }}>{r.id}</td>
                      <td style={{ fontSize: '13px', color: '#666', whiteSpace: 'nowrap' }}>{formatDate(r.soumisLe)}</td>
                      <td><span className="badge badge-primary">{r.direction.nom}</span></td>
                      <td style={{ fontSize: '13px' }}>
                        {r.repondant.prenom} {r.repondant.nom}
                      </td>
                      <td style={{ fontSize: '13px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.casUsage}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <Link to={`/admin/reponses/${r.id}`} style={{ fontSize: '13px', marginRight: '12px' }}>
                          Voir
                        </Link>
                        <button
                          className="btn-danger"
                          onClick={() => handleDelete(r.id)}
                          disabled={deleting === r.id}
                          style={{ fontSize: '12px', padding: '4px 10px' }}
                        >
                          {deleting === r.id ? '...' : 'Supprimer'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 16px', background: '#f9f9f9', borderTop: '1px solid #eee', fontSize: '13px', color: '#666' }}>
              {reponses.length} réponse{reponses.length > 1 ? 's' : ''} au total
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
