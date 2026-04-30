import React from 'react'

const SECTION_LABELS = {
  a1_adequation: 'A1 — Adéquation',
  a2_richesse: 'A2 — Richesse',
  a3_valeur: 'A3 — Valeur ajoutée',
  b1_prise_en_main: 'B1 — Prise en main',
  b2_ergonomie: 'B2 — Ergonomie',
  b3_rapidite: 'B3 — Rapidité',
  c1_precision: 'C1 — Précision',
  c2_pertinence: 'C2 — Pertinence',
  c3_cas_limites: 'C3 — Cas limites',
  d1_integration_simple: 'D1 — Import fichiers',
  d2_integration_analyse: 'D2 — Analyse fichiers',
  d3_integration_limites: 'D3 — Limitations',
  d4_assistant_config: 'D4 — Config assistant',
  d5_assistant_partage: 'D5 — Partage assistant',
  d6_assistant_coherence: 'D6 — Cohérence',
  e1_confidentialite: 'E1 — Confidentialité',
  e2_rgpd: 'E2 — RGPD',
  f1_integration_outils: 'F1 — Intégration outils',
  f2_potentiel_adoption: 'F2 — Potentiel adoption',
  f3_formation: 'F3 — Formation',
}

const RATING_LABELS = { 1: 'Très insuffisant', 2: 'Insuffisant', 3: 'Acceptable', 4: 'Bon' }

function RatingBadge({ value }) {
  if (!value) return <span style={{ color: '#aaa', fontSize: '13px' }}>Non renseigné</span>
  const colors = { 1: '#C62828', 2: '#E65100', 3: '#F9A825', 4: '#2E7D32' }
  return (
    <span style={{
      background: colors[value] || '#ccc',
      color: 'white',
      padding: '2px 10px',
      borderRadius: '12px',
      fontSize: '13px',
      fontWeight: 'bold',
    }}>
      {value} — {RATING_LABELS[value]}
    </span>
  )
}

export default function Step8Recap({ formData, onSubmit, submitting, error }) {
  const ratingFields = Object.keys(SECTION_LABELS)

  return (
    <div>
      <h2 style={{ marginBottom: '6px', color: '#1A3C6B' }}>Récapitulatif</h2>
      <p style={{ marginBottom: '24px', fontSize: '13px', color: '#666' }}>
        Vérifiez vos réponses avant de soumettre. Une fois soumis, vous ne pourrez plus modifier vos réponses.
      </p>

      {/* Identification */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '15px' }}>Identification</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '14px' }}>
          <div><strong>Nom :</strong> {formData.nom}</div>
          <div><strong>Prénom :</strong> {formData.prenom}</div>
          <div><strong>Direction :</strong> ID {formData.directionId}</div>
        </div>
      </div>

      {/* Each cas usage */}
      {formData.casUsages.map((cu, index) => (
        <div key={index} className="card" style={{ marginBottom: '16px' }}>
          <h3 style={{ marginBottom: '12px', fontSize: '15px' }}>
            Cas d'usage {index + 1} : <span style={{ fontWeight: 'normal' }}>{cu.casUsage || '(non nommé)'}</span>
          </h3>

          <table style={{ fontSize: '13px', marginBottom: '12px' }}>
            <tbody>
              {ratingFields.map((field) => {
                const sectionLetter = field[0].toUpperCase()
                if (cu.nonTeste?.[sectionLetter]) return null
                if (cu[field] === null || cu[field] === undefined) return null
                return (
                  <tr key={field}>
                    <td style={{ padding: '4px 8px', color: '#555', width: '200px' }}>{SECTION_LABELS[field]}</td>
                    <td style={{ padding: '4px 8px' }}><RatingBadge value={cu[field]} /></td>
                  </tr>
                )
              })}
              {['D', 'E', 'F'].map((s) => cu.nonTeste?.[s] ? (
                <tr key={s}>
                  <td style={{ padding: '4px 8px', color: '#aaa' }}>Section {s}</td>
                  <td style={{ padding: '4px 8px', color: '#aaa', fontSize: '13px' }}>Non testé</td>
                </tr>
              ) : null)}
            </tbody>
          </table>

          {/* Commentaires */}
          {['a', 'b', 'c', 'd', 'e', 'f'].map((section) => {
            const val = cu[`${section}_commentaire`]
            if (!val) return null
            return (
              <div key={section} style={{ marginBottom: '8px', fontSize: '13px' }}>
                <strong>Commentaire {section.toUpperCase()} :</strong>{' '}
                <span style={{ color: '#555' }}>{val}</span>
              </div>
            )
          })}

          {/* G fields on first cas usage */}
          {index === 0 && (
            <>
              {cu.g1_points_positifs && <div style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Points positifs :</strong> {cu.g1_points_positifs}</div>}
              {cu.g2_freins && <div style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Freins :</strong> {cu.g2_freins}</div>}
              {cu.g3_hallucinations && <div style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Hallucinations :</strong> {cu.g3_hallucinations}</div>}
              {cu.g4_recommandation && <div style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Recommandation :</strong> {cu.g4_recommandation}</div>}
              {cu.g5_autres && <div style={{ fontSize: '13px', marginBottom: '6px' }}><strong>Autres remarques :</strong> {cu.g5_autres}</div>}
            </>
          )}
        </div>
      ))}

      {error && <div className="alert alert-error">{error}</div>}

      {/* RGPD notice */}
      <div style={{ background: '#f9f9f9', border: '1px solid #ddd', borderRadius: '6px', padding: '14px', marginBottom: '20px', fontSize: '12px', color: '#666' }}>
        <strong>Information RGPD :</strong> Les données collectées dans ce formulaire sont utilisées exclusivement dans le cadre du POC MIA Artemia du Conseil Départemental des Yvelines (CD78).
        Elles sont traitées conformément au RGPD et ne sont pas communiquées à des tiers. Vos données sont conservées pour la durée du projet d'évaluation.
        Vous disposez d'un droit d'accès, de rectification et de suppression.
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          type="button"
          className="btn-primary"
          onClick={onSubmit}
          disabled={submitting}
          style={{ padding: '14px 40px', fontSize: '16px' }}
        >
          {submitting ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
              Envoi en cours...
            </span>
          ) : (
            'Soumettre mes réponses'
          )}
        </button>
      </div>
    </div>
  )
}
