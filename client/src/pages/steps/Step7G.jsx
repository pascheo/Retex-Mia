import React from 'react'

const QUESTIONS = [
  { field: 'g1_points_positifs', label: 'Qu\'est-ce qui vous a le plus convaincu dans cette solution ?' },
  { field: 'g2_freins', label: 'Quels sont les principaux obstacles ou freins à son adoption selon vous ?' },
  { field: 'g3_hallucinations', label: 'Avez-vous rencontré des erreurs, hallucinations ou résultats inappropriés ?' },
  { field: 'g4_recommandation', label: 'Recommanderiez-vous le déploiement de cette solution ? Pourquoi ?' },
  { field: 'g5_autres', label: 'Autres remarques, suggestions d\'amélioration ou besoins complémentaires :' },
]

export default function Step7G({ formData, setFormData }) {
  // G fields are global (shared across cas usages, stored on the first cas usage)
  const firstCasUsage = formData.casUsages[0] || {}

  function handleChange(field, value) {
    setFormData((prev) => {
      const updated = [...prev.casUsages]
      updated[0] = { ...updated[0], [field]: value }
      return { ...prev, casUsages: updated }
    })
  }

  return (
    <div>
      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>G — Impressions générales</h2>
      <p style={{ marginBottom: '24px', fontSize: '13px', color: '#666' }}>
        Ces questions portent sur votre expérience globale avec la solution MIA Artemia, tous cas d'usage confondus.
      </p>

      {formData.casUsages.length > 1 && (
        <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '13px', color: '#1A3C6B' }}>
          Cas d'usage évalués : {formData.casUsages.map((cu, i) => cu.casUsage || `Cas ${i + 1}`).join(', ')}
        </div>
      )}

      {QUESTIONS.map(({ field, label }) => (
        <div key={field} className="form-group">
          <label>{label}</label>
          <textarea
            value={firstCasUsage[field] || ''}
            onChange={(e) => handleChange(field, e.target.value)}
            placeholder="Votre réponse..."
            rows={3}
          />
        </div>
      ))}
    </div>
  )
}
