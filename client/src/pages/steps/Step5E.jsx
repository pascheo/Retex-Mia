import React from 'react'
import RatingButton from '../../components/RatingButton.jsx'

const QUESTIONS = [
  { field: 'e1_confidentialite', label: 'Comment évaluez-vous la gestion de vos données par la solution ?' },
  { field: 'e2_rgpd', label: 'La solution vous semble-t-elle respecter les exigences RGPD de votre direction ?' },
]

export default function Step5E({ casUsage, casUsageIndex, onChange }) {
  const nonTeste = casUsage.nonTeste?.E || false

  function toggleNonTeste() {
    onChange(casUsageIndex, 'nonTeste', { ...casUsage.nonTeste, E: !nonTeste })
  }

  function handleRating(field, value) {
    onChange(casUsageIndex, field, value)
  }

  return (
    <div>
      <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '14px', color: '#1A3C6B', fontWeight: 'bold' }}>
        Cas d'usage évalué : {casUsage.casUsage || `Cas d'usage ${casUsageIndex + 1}`}
      </div>

      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>E — Sécurité et conformité RGPD</h2>
      <p style={{ marginBottom: '16px', fontSize: '13px', color: '#666' }}>
        Évaluez votre perception de la sécurité des données et de la conformité réglementaire.
      </p>

      <div style={{ marginBottom: '20px', padding: '12px 16px', background: '#fff8e1', borderRadius: '6px', border: '1px solid #ffe082' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px' }}>
          <input
            type="checkbox"
            checked={nonTeste}
            onChange={toggleNonTeste}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <span><strong>Non testé dans ce cas d'usage</strong> — Je n'ai pas évalué les aspects sécurité/RGPD pour ce cas</span>
        </label>
      </div>

      {QUESTIONS.map(({ field, label }) => (
        <div key={field} className="form-group">
          <label style={{ color: nonTeste ? '#aaa' : '#444' }}>{label}</label>
          <RatingButton
            value={casUsage[field]}
            onChange={(val) => handleRating(field, val)}
            disabled={nonTeste}
          />
        </div>
      ))}

      <div className="form-group" style={{ marginTop: '8px' }}>
        <label style={{ color: nonTeste ? '#aaa' : '#444' }}>Commentaire libre (optionnel)</label>
        <textarea
          value={casUsage.e_commentaire || ''}
          onChange={(e) => onChange(casUsageIndex, 'e_commentaire', e.target.value)}
          placeholder="Vos remarques sur la sécurité et la conformité RGPD..."
          rows={3}
          disabled={nonTeste}
        />
      </div>
    </div>
  )
}
