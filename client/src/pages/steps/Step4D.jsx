import React from 'react'
import RatingButton from '../../components/RatingButton.jsx'

const QUESTIONS = [
  { field: 'd1_integration_simple', label: 'La prise en main de l\'import de fichiers vous a-t-elle semblé simple et intuitive ?' },
  { field: 'd2_integration_analyse', label: 'La solution a-t-elle correctement analysé et exploité le contenu de vos fichiers ?' },
  { field: 'd3_integration_limites', label: 'Avez-vous rencontré des limitations (taille, format, fidélité d\'interprétation) ?' },
  { field: 'd4_assistant_config', label: 'La configuration d\'un assistant (instructions, ton, périmètre) vous a-t-elle semblé accessible sans compétences techniques ?' },
  { field: 'd5_assistant_partage', label: 'Avez-vous pu partager un assistant avec vos collègues facilement ?' },
  { field: 'd6_assistant_coherence', label: 'Les assistants créés ont-ils produit des résultats cohérents avec les instructions données ?' },
]

export default function Step4D({ casUsage, casUsageIndex, onChange }) {
  const nonTeste = casUsage.nonTeste?.D || false

  function toggleNonTeste() {
    onChange(casUsageIndex, 'nonTeste', { ...casUsage.nonTeste, D: !nonTeste })
  }

  function handleRating(field, value) {
    onChange(casUsageIndex, field, value)
  }

  return (
    <div>
      <div style={{ background: '#E8F0FA', borderRadius: '6px', padding: '10px 16px', marginBottom: '20px', fontSize: '14px', color: '#1A3C6B', fontWeight: 'bold' }}>
        Cas d'usage évalué : {casUsage.casUsage || `Cas d'usage ${casUsageIndex + 1}`}
      </div>

      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>D — Fonctionnalités avancées</h2>
      <p style={{ marginBottom: '16px', fontSize: '13px', color: '#666' }}>
        Évaluez les fonctionnalités avancées : import de fichiers, configuration d'assistants, partage.
      </p>

      <div style={{ marginBottom: '20px', padding: '12px 16px', background: '#fff8e1', borderRadius: '6px', border: '1px solid #ffe082' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px' }}>
          <input
            type="checkbox"
            checked={nonTeste}
            onChange={toggleNonTeste}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <span><strong>Non testé dans ce cas d'usage</strong> — Je n'ai pas utilisé les fonctionnalités avancées pour ce cas</span>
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
          value={casUsage.d_commentaire || ''}
          onChange={(e) => onChange(casUsageIndex, 'd_commentaire', e.target.value)}
          placeholder="Vos remarques sur les fonctionnalités avancées..."
          rows={3}
          disabled={nonTeste}
        />
      </div>
    </div>
  )
}
