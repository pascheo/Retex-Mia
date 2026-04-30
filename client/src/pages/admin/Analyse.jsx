import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { AdminNav } from './Dashboard.jsx'

export default function Analyse() {
  const navigate = useNavigate()
  const [loadingDSI, setLoadingDSI] = useState(false)
  const [loadingDG, setLoadingDG] = useState(false)
  const [errorDSI, setErrorDSI] = useState('')
  const [errorDG, setErrorDG] = useState('')

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
  }

  function handleAuthError(err) {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      navigate('/admin/login')
    }
  }

  async function generateReport(type) {
    const setLoading = type === 'dsi' ? setLoadingDSI : setLoadingDG
    const setError = type === 'dsi' ? setErrorDSI : setErrorDG
    const label = type === 'dsi' ? 'DSI' : 'DG'

    setLoading(true)
    setError('')

    try {
      const res = await axios.post(
        `/api/admin/rapport/${type}`,
        {},
        {
          headers: getHeaders(),
          responseType: 'blob',
        }
      )

      const url = URL.createObjectURL(new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }))
      const a = document.createElement('a')
      a.href = url
      a.download = `Rapport_${label}_MIA_${new Date().toISOString().slice(0, 10)}.docx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      handleAuthError(err)
      // Try to parse blob error response
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text()
          const json = JSON.parse(text)
          setError(json.error || `Erreur lors de la génération du rapport ${label}.`)
        } catch {
          setError(`Erreur lors de la génération du rapport ${label}.`)
        }
      } else {
        setError(err.response?.data?.error || `Erreur lors de la génération du rapport ${label}.`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-layout">
      <AdminNav />
      <div className="admin-content">
        <h1 style={{ fontSize: '22px', marginBottom: '8px' }}>Génération de rapports</h1>
        <p style={{ fontSize: '14px', color: '#666', marginBottom: '32px' }}>
          Générez des rapports Word (.docx) basés sur l'analyse IA de l'ensemble des réponses collectées.
          La génération peut prendre quelques secondes selon le volume de données.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* DSI Report */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{
              background: '#1A3C6B',
              color: 'white',
              padding: '16px 20px',
              margin: '-24px -24px 20px -24px',
              borderRadius: '8px 8px 0 0',
            }}>
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>Rapport Technique DSI</div>
              <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '2px' }}>Direction des Systèmes d'Information</div>
            </div>

            <p style={{ fontSize: '13px', color: '#555', marginBottom: '20px', flex: 1, lineHeight: '1.7' }}>
              Rapport détaillé à destination de la DSI : analyse complète des 6 axes d'évaluation,
              verbatims, matrice de risques, recommandations techniques et tableau statistique détaillé.
            </p>

            <ul style={{ fontSize: '13px', color: '#555', marginBottom: '20px', paddingLeft: '20px', lineHeight: '2' }}>
              <li>Analyse quantitative par axe A–F</li>
              <li>Tableau de bord statistique complet</li>
              <li>Verbatims sélectionnés</li>
              <li>Matrice des risques</li>
              <li>Recommandations techniques détaillées</li>
            </ul>

            {errorDSI && <div className="alert alert-error" style={{ marginBottom: '12px' }}>{errorDSI}</div>}

            <button
              className="btn-primary"
              onClick={() => generateReport('dsi')}
              disabled={loadingDSI || loadingDG}
              style={{ padding: '12px 20px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            >
              {loadingDSI ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', borderTopColor: 'white' }} />
                  Génération en cours...
                </>
              ) : (
                <>
                  <span style={{ fontSize: '16px' }}>⬇</span>
                  Générer le Rapport DSI
                </>
              )}
            </button>
          </div>

          {/* DG Report */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{
              background: '#F5A623',
              color: 'white',
              padding: '16px 20px',
              margin: '-24px -24px 20px -24px',
              borderRadius: '8px 8px 0 0',
            }}>
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>Note de Synthèse DG</div>
              <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>Direction Générale</div>
            </div>

            <p style={{ fontSize: '13px', color: '#555', marginBottom: '20px', flex: 1, lineHeight: '1.7' }}>
              Synthèse exécutive non-technique à destination de la Direction Générale : résultats clés,
              appréciation globale et recommandation de déploiement en 2-3 pages.
            </p>

            <ul style={{ fontSize: '13px', color: '#555', marginBottom: '20px', paddingLeft: '20px', lineHeight: '2' }}>
              <li>Synthèse en langage accessible</li>
              <li>Chiffres clés et indicateurs</li>
              <li>Bilan par grand axe</li>
              <li>Points de vigilance</li>
              <li>Recommandation claire + prochaines étapes</li>
            </ul>

            {errorDG && <div className="alert alert-error" style={{ marginBottom: '12px' }}>{errorDG}</div>}

            <button
              className="btn-primary"
              onClick={() => generateReport('dg')}
              disabled={loadingDSI || loadingDG}
              style={{
                padding: '12px 20px',
                fontSize: '14px',
                background: '#F5A623',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
              }}
            >
              {loadingDG ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', borderTopColor: 'white' }} />
                  Génération en cours...
                </>
              ) : (
                <>
                  <span style={{ fontSize: '16px' }}>⬇</span>
                  Générer la Note DG
                </>
              )}
            </button>
          </div>
        </div>

        <div style={{ marginTop: '28px', padding: '16px 20px', background: '#E8F0FA', borderRadius: '8px', fontSize: '13px', color: '#1A3C6B' }}>
          <strong>Note :</strong> Les rapports sont générés par IA (Claude claude-sonnet-4-20250514) à partir des données collectées.
          Ils constituent une aide à la décision et doivent être relus avant diffusion.
          La génération nécessite une connexion à l'API Anthropic et peut prendre 30 à 60 secondes.
        </div>
      </div>
    </div>
  )
}
