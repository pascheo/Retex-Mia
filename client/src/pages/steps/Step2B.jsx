import React from 'react'
import RatingButton from '../../components/RatingButton.jsx'

const QUESTIONS = [
  { field: 'b1_prise_en_main', label: 'Avez-vous pu utiliser la solution sans formation préalable approfondie ?' },
  { field: 'b2_ergonomie', label: 'L\'interface est-elle intuitive et agréable à utiliser ?' },
  { field: 'b3_rapidite', label: 'Les délais de traitement sont-ils acceptables pour votre usage ?' },
]

export default function Step2B({ casUsage, casUsageIndex, onChange }) {
  function handleRating(field, value) {
    onChange(casUsageIndex, field, value)
  }

  return (
    <div>
      <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '14px', color: '#1A3C6B', fontWeight: 'bold' }}>
        Cas d'usage évalué : {casUsage.casUsage || `Cas d'usage ${casUsageIndex + 1}`}
      </div>

      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>B — Expérience utilisateur</h2>
      <p style={{ marginBottom: '24px', fontSize: '13px', color: '#666' }}>
        Évaluez la facilité d'utilisation et l'ergonomie de la solution. <strong>Toutes les notes sont obligatoires.</strong>
      </p>

      {QUESTIONS.map(({ field, label }) => (
        <div key={field} className="form-group">
          <label>
            {label} <span className="required">*</span>
          </label>
          <RatingButton
            value={casUsage[field]}
            onChange={(val) => handleRating(field, val)}
          />
        </div>
      ))}

      <div className="form-group" style={{ marginTop: '8px' }}>
        <label>Commentaire libre (optionnel)</label>
        <textarea
          value={casUsage.b_commentaire || ''}
          onChange={(e) => onChange(casUsageIndex, 'b_commentaire', e.target.value)}
          placeholder="Vos remarques sur l'expérience utilisateur..."
          rows={3}
        />
      </div>
    </div>
  )
}
