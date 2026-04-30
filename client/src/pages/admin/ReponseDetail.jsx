import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { AdminNav } from './Dashboard.jsx'

const SECTIONS = {
  A: {
    label: 'A — Pertinence et adéquation fonctionnelle',
    fields: [
      { key: 'a1_adequation', label: 'A1 — Adéquation au besoin' },
      { key: 'a2_richesse', label: 'A2 — Richesse fonctionnelle' },
      { key: 'a3_valeur', label: 'A3 — Valeur ajoutée' },
    ],
    commentaire: 'a_commentaire',
  },
  B: {
    label: 'B — Expérience utilisateur',
    fields: [
      { key: 'b1_prise_en_main', label: 'B1 — Prise en main' },
      { key: 'b2_ergonomie', label: 'B2 — Ergonomie' },
      { key: 'b3_rapidite', label: 'B3 — Rapidité' },
    ],
    commentaire: 'b_commentaire',
  },
  C: {
    label: 'C — Qualité des réponses IA',
    fields: [
      { key: 'c1_precision', label: 'C1 — Précision' },
      { key: 'c2_pertinence', label: 'C2 — Pertinence contextuelle' },
      { key: 'c3_cas_limites', label: 'C3 — Cas limites' },
    ],
    commentaire: 'c_commentaire',
  },
  D: {
    label: 'D — Fonctionnalités avancées',
    fields: [
      { key: 'd1_integration_simple', label: 'D1 — Import fichiers' },
      { key: 'd2_integration_analyse', label: 'D2 — Analyse fichiers' },
      { key: 'd3_integration_limites', label: 'D3 — Limitations fichiers' },
      { key: 'd4_assistant_config', label: 'D4 — Config assistant' },
      { key: 'd5_assistant_partage', label: 'D5 — Partage assistant' },
      { key: 'd6_assistant_coherence', label: 'D6 — Cohérence assistant' },
    ],
    commentaire: 'd_commentaire',
  },
  E: {
    label: 'E — Sécurité et RGPD',
    fields: [
      { key: 'e1_confidentialite', label: 'E1 — Confidentialité' },
      { key: 'e2_rgpd', label: 'E2 — Conformité RGPD' },
    ],
    commentaire: 'e_commentaire',
  },
  F: {
    label: 'F — Intégration et déploiement',
    fields: [
      { key: 'f1_integration_outils', label: 'F1 — Intégration outils' },
      { key: 'f2_potentiel_adoption', label: 'F2 — Potentiel adoption' },
      { key: 'f3_formation', label: 'F3 — Formation acceptée' },
    ],
    commentaire: 'f_commentaire',
  },
}

const RATING_LABELS = { 1: 'Très insuffisant', 2: 'Insuffisant', 3: 'Acceptable', 4: 'Bon' }
const RATING_COLORS = { 1: '#C62828', 2: '#E65100', 3: '#F9A825', 4: '#2E7D32' }

function RatingDisplay({ value }) {
  if (value === null || value === undefined) {
    return <span style={{ color: '#aaa', fontSize: '13px' }}>Non renseigné</span>
  }
  return (
    <span style={{
      background: RATING_COLORS[value] || '#ccc',
      color: 'white',
      padding: '2px 12px',
      borderRadius: '12px',
      fontSize: '13px',
      fontWeight: 'bold',
    }}>
      {value}/4 — {RATING_LABELS[value]}
    </span>
  )
}

export default function ReponseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [reponse, setReponse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
  }

  useEffect(() => {
    axios.get(`/api/admin/reponses/${id}`, { headers: getHeaders() })
      .then((res) => setReponse(res.data))
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('admin_token')
          navigate('/admin/login')
        } else if (err.response?.status === 404) {
          setError('Réponse introuvable.')
        } else {
          setError('Erreur lors du chargement.')
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  function formatDate(d) {
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  const gFields = [
    { key: 'g1_points_positifs', label: 'Points positifs' },
    { key: 'g2_freins', label: 'Freins et obstacles' },
    { key: 'g3_hallucinations', label: 'Hallucinations / erreurs' },
    { key: 'g4_recommandation', label: 'Recommandation' },
    { key: 'g5_autres', label: 'Autres remarques' },
  ]

  return (
    <div className="admin-layout">
      <AdminNav />
      <div className="admin-content">
        <div style={{ marginBottom: '20px' }}>
          <Link to="/admin/reponses" style={{ fontSize: '13px', color: '#1A3C6B' }}>
            ← Retour à la liste
          </Link>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {reponse && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h1 style={{ fontSize: '20px', marginBottom: '4px' }}>
                  Réponse #{reponse.id}
                </h1>
                <p style={{ fontSize: '13px', color: '#888' }}>
                  Soumis le {formatDate(reponse.soumisLe)}
                </p>
              </div>
              <span className="badge badge-primary" style={{ fontSize: '14px', padding: '6px 14px' }}>
                {reponse.direction.nom}
              </span>
            </div>

            {/* Identity */}
            <div className="card" style={{ marginBottom: '16px' }}>
              <h2 style={{ fontSize: '15px', marginBottom: '12px' }}>Identification</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', fontSize: '14px' }}>
                <div><strong>Nom :</strong> {reponse.repondant.nom}</div>
                <div><strong>Prénom :</strong> {reponse.repondant.prenom}</div>
                <div><strong>Direction :</strong> {reponse.direction.nom}</div>
                <div style={{ gridColumn: '1 / -1' }}><strong>Cas d'usage :</strong> {reponse.casUsage}</div>
              </div>
            </div>

            {/* Sections A-F */}
            {Object.entries(SECTIONS).map(([letter, section]) => {
              const hasData = section.fields.some((f) => reponse[f.key] !== null && reponse[f.key] !== undefined)
              return (
                <div key={letter} className="card" style={{ marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '15px', marginBottom: '12px' }}>{section.label}</h2>
                  {!hasData ? (
                    <p style={{ color: '#aaa', fontSize: '13px' }}>Non testé</p>
                  ) : (
                    <>
                      <table style={{ marginBottom: reponse[section.commentaire] ? '12px' : '0' }}>
                        <tbody>
                          {section.fields.map((f) => (
                            <tr key={f.key}>
                              <td style={{ width: '280px', color: '#555', fontSize: '13px', padding: '6px 8px' }}>{f.label}</td>
                              <td style={{ padding: '6px 8px' }}><RatingDisplay value={reponse[f.key]} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {reponse[section.commentaire] && (
                        <div style={{
                          background: '#f9f9f9',
                          borderRadius: '4px',
                          padding: '10px 14px',
                          fontSize: '13px',
                          color: '#555',
                          borderLeft: '3px solid #1A3C6B',
                        }}>
                          <strong>Commentaire :</strong> {reponse[section.commentaire]}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )
            })}

            {/* Section G */}
            <div className="card" style={{ marginBottom: '16px' }}>
              <h2 style={{ fontSize: '15px', marginBottom: '12px' }}>G — Impressions générales</h2>
              {gFields.map(({ key, label }) => (
                reponse[key] ? (
                  <div key={key} style={{ marginBottom: '12px' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#444', marginBottom: '4px' }}>{label}</div>
                    <div style={{
                      background: '#f9f9f9',
                      borderRadius: '4px',
                      padding: '10px 14px',
                      fontSize: '13px',
                      color: '#555',
                      borderLeft: '3px solid #E8F0FA',
                    }}>
                      {reponse[key]}
                    </div>
                  </div>
                ) : null
              ))}
              {!gFields.some(({ key }) => reponse[key]) && (
                <p style={{ color: '#aaa', fontSize: '13px' }}>Aucun commentaire général.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
