import React from 'react'
import RatingButton from '../../components/RatingButton.jsx'

const QUESTIONS = [
  { field: 'a1_adequation', label: 'La solution répond-elle au besoin identifié dans votre cas d\'usage ?' },
  { field: 'a2_richesse', label: 'Les fonctionnalités disponibles couvrent-elles l\'ensemble du périmètre attendu ?' },
  { field: 'a3_valeur', label: 'Estimez-vous que cette IA apporte un gain réel par rapport à votre façon de travailler actuelle ?' },
]

export default function Step1A({ casUsage, casUsageIndex, onChange }) {
  function handleRating(field, value) {
    onChange(casUsageIndex, field, value)
  }

  return (
    <div>
      <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '14px', color: '#1A3C6B', fontWeight: 'bold' }}>
        Cas d'usage évalué : {casUsage.casUsage || `Cas d'usage ${casUsageIndex + 1}`}
      </div>

      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>A — Pertinence et adéquation fonctionnelle</h2>
      <p style={{ marginBottom: '24px', fontSize: '13px', color: '#666' }}>
        Évaluez dans quelle mesure la solution répond à vos besoins. <strong>Toutes les notes sont obligatoires.</strong>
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
          value={casUsage.a_commentaire || ''}
          onChange={(e) => onChange(casUsageIndex, 'a_commentaire', e.target.value)}
          placeholder="Vos remarques sur la pertinence de la solution..."
          rows={3}
        />
      </div>
    </div>
  )
}
