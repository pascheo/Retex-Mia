import React from 'react'
import RatingButton from '../../components/RatingButton.jsx'

const QUESTIONS = [
  { field: 'f1_integration_outils', label: 'La solution s\'intègre-t-elle bien avec vos outils actuels (M365, métier...) ?' },
  { field: 'f2_potentiel_adoption', label: 'Vos collègues seraient-ils prêts à utiliser cette solution au quotidien ?' },
  { field: 'f3_formation', label: 'Quel niveau de formation seriez-vous prêt à accepter pour déployer cette solution ?' },
]

export default function Step6F({ casUsage, casUsageIndex, onChange }) {
  const nonTeste = casUsage.nonTeste?.F || false

  function toggleNonTeste() {
    onChange(casUsageIndex, 'nonTeste', { ...casUsage.nonTeste, F: !nonTeste })
  }

  function handleRating(field, value) {
    onChange(casUsageIndex, field, value)
  }

  return (
    <div>
      <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '14px', color: '#1A3C6B', fontWeight: 'bold' }}>
        Cas d'usage évalué : {casUsage.casUsage || `Cas d'usage ${casUsageIndex + 1}`}
      </div>

      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>F — Intégration et potentiel de déploiement</h2>
      <p style={{ marginBottom: '16px', fontSize: '13px', color: '#666' }}>
        Évaluez le potentiel d'intégration dans votre environnement de travail.
      </p>

      <div style={{ marginBottom: '20px', padding: '12px 16px', background: '#fff8e1', borderRadius: '6px', border: '1px solid #ffe082' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px' }}>
          <input
            type="checkbox"
            checked={nonTeste}
            onChange={toggleNonTeste}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <span><strong>Non testé dans ce cas d'usage</strong> — Je n'ai pas évalué les aspects intégration pour ce cas</span>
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
          value={casUsage.f_commentaire || ''}
          onChange={(e) => onChange(casUsageIndex, 'f_commentaire', e.target.value)}
          placeholder="Vos remarques sur l'intégration et le déploiement..."
          rows={3}
          disabled={nonTeste}
        />
      </div>
    </div>
  )
}
