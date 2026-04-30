import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Step0Identification({ formData, setFormData }) {
  const [directions, setDirections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    axios.get('/api/directions')
      .then((res) => setDirections(res.data))
      .catch(() => setError('Impossible de charger les directions.'))
      .finally(() => setLoading(false))
  }, [])

  function updateField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  function updateCasUsageLabel(index, value) {
    setFormData((prev) => {
      const updated = [...prev.casUsages]
      updated[index] = { ...updated[index], casUsage: value }
      return { ...prev, casUsages: updated }
    })
  }

  function addCasUsage() {
    if (formData.casUsages.length >= 5) return
    setFormData((prev) => ({
      ...prev,
      casUsages: [
        ...prev.casUsages,
        {
          casUsage: '',
          a1_adequation: null, a2_richesse: null, a3_valeur: null, a_commentaire: '',
          b1_prise_en_main: null, b2_ergonomie: null, b3_rapidite: null, b_commentaire: '',
          c1_precision: null, c2_pertinence: null, c3_cas_limites: null, c_commentaire: '',
          d1_integration_simple: null, d2_integration_analyse: null, d3_integration_limites: null,
          d4_assistant_config: null, d5_assistant_partage: null, d6_assistant_coherence: null, d_commentaire: '',
          e1_confidentialite: null, e2_rgpd: null, e_commentaire: '',
          f1_integration_outils: null, f2_potentiel_adoption: null, f3_formation: null, f_commentaire: '',
          g1_points_positifs: '', g2_freins: '', g3_hallucinations: '', g4_recommandation: '', g5_autres: '',
          nonTeste: { D: false, E: false, F: false },
        },
      ],
    }))
  }

  function removeCasUsage(index) {
    if (formData.casUsages.length <= 1) return
    setFormData((prev) => ({
      ...prev,
      casUsages: prev.casUsages.filter((_, i) => i !== index),
    }))
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px', color: '#1A3C6B' }}>Identification</h2>
      <p style={{ marginBottom: '20px', color: '#555', fontSize: '14px' }}>
        Veuillez renseigner vos informations et indiquer les cas d'usage que vous souhaitez évaluer.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label>Direction <span className="required">*</span></label>
        {loading ? (
          <p style={{ fontSize: '14px', color: '#888' }}>Chargement...</p>
        ) : (
          <select
            value={formData.directionId || ''}
            onChange={(e) => updateField('directionId', Number(e.target.value))}
          >
            <option value="">-- Sélectionnez votre direction --</option>
            {directions.map((d) => (
              <option key={d.id} value={d.id}>{d.nom}</option>
            ))}
          </select>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="form-group">
          <label>Nom <span className="required">*</span></label>
          <input
            type="text"
            value={formData.nom}
            onChange={(e) => updateField('nom', e.target.value)}
            placeholder="Votre nom"
          />
        </div>
        <div className="form-group">
          <label>Prénom <span className="required">*</span></label>
          <input
            type="text"
            value={formData.prenom}
            onChange={(e) => updateField('prenom', e.target.value)}
            placeholder="Votre prénom"
          />
        </div>
      </div>

      <div style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <label style={{ fontWeight: 'bold', fontSize: '14px', color: '#444' }}>
            Cas d'usage à évaluer <span className="required">*</span>
          </label>
          <button
            type="button"
            className="btn-secondary"
            onClick={addCasUsage}
            disabled={formData.casUsages.length >= 5}
            style={{ fontSize: '13px', padding: '6px 14px' }}
          >
            + Ajouter un cas d'usage
          </button>
        </div>

        <p style={{ fontSize: '13px', color: '#888', marginBottom: '12px' }}>
          Décrivez brièvement chaque cas d'usage testé (ex: "Rédaction de courriers", "Analyse de documents"). Maximum 5.
        </p>

        {formData.casUsages.map((cu, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1A3C6B', minWidth: '24px' }}>
              {index + 1}.
            </span>
            <input
              type="text"
              value={cu.casUsage}
              onChange={(e) => updateCasUsageLabel(index, e.target.value)}
              placeholder={`Cas d'usage ${index + 1}`}
              style={{ flex: 1 }}
            />
            {formData.casUsages.length > 1 && (
              <button
                type="button"
                className="btn-danger"
                onClick={() => removeCasUsage(index)}
                style={{ padding: '6px 12px', fontSize: '13px' }}
                aria-label={`Supprimer le cas d'usage ${index + 1}`}
              >
                Supprimer
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
