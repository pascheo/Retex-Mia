import React from 'react'
import RatingButton from '../../components/RatingButton.jsx'

const QUESTIONS = [
  { field: 'c1_precision', label: 'Les réponses produites sont-elles exactes et fiables ?' },
  { field: 'c2_pertinence', label: 'Les propositions faites par l\'IA sont-elles adaptées à votre contexte ?' },
  { field: 'c3_cas_limites', label: 'Comment la solution se comporte-t-elle sur des sujets complexes ou sensibles ?' },
]

export default function Step3C({ casUsage, casUsageIndex, onChange }) {
  function handleRating(field, value) {
    onChange(casUsageIndex, field, value)
  }

  return (
    <div>
      <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '14px', color: '#1A3C6B', fontWeight: 'bold' }}>
        Cas d'usage évalué : {casUsage.casUsage || `Cas d'usage ${casUsageIndex + 1}`}
      </div>

      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>C — Qualité des réponses IA</h2>
      <p style={{ marginBottom: '24px', fontSize: '13px', color: '#666' }}>
        Évaluez la précision et la pertinence des réponses générées. <strong>Toutes les notes sont obligatoires.</strong>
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
          value={casUsage.c_commentaire || ''}
          onChange={(e) => onChange(casUsageIndex, 'c_commentaire', e.target.value)}
          placeholder="Vos remarques sur la qualité des réponses..."
          rows={3}
        />
      </div>
    </div>
  )
}
