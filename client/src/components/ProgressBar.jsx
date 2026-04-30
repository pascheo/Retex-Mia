import React from 'react'

const STEP_LABELS = [
  'Identification',
  'Pertinence (A)',
  'Expérience (B)',
  'Qualité (C)',
  'Fonctionnalités (D)',
  'Sécurité (E)',
  'Intégration (F)',
  'Impressions (G)',
  'Récapitulatif',
]

export default function ProgressBar({ currentStep, totalSteps }) {
  const pct = Math.round((currentStep / (totalSteps - 1)) * 100)
  const label = STEP_LABELS[currentStep] || `Étape ${currentStep + 1}`

  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px', color: '#666' }}>
        <span style={{ fontWeight: 'bold', color: '#1A3C6B' }}>{label}</span>
        <span>Étape {currentStep + 1} / {totalSteps}</span>
      </div>
      <div
        style={{
          height: '8px',
          background: '#E8F0FA',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: '#1A3C6B',
            borderRadius: '4px',
            transition: 'width 0.3s ease',
          }}
        />
      </div>
    </div>
  )
}
