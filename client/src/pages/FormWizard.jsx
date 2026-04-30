import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import ProgressBar from '../components/ProgressBar.jsx'
import Step0Identification from './steps/Step0Identification.jsx'
import Step1A from './steps/Step1A.jsx'
import Step2B from './steps/Step2B.jsx'
import Step3C from './steps/Step3C.jsx'
import Step4D from './steps/Step4D.jsx'
import Step5E from './steps/Step5E.jsx'
import Step6F from './steps/Step6F.jsx'
import Step7G from './steps/Step7G.jsx'
import Step8Recap from './steps/Step8Recap.jsx'

function createEmptyCasUsage() {
  return {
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
  }
}

const TOTAL_STEPS = 9 // 0..8

// Sections A-F per cas usage (steps 1-6), then G (step 7), then recap (step 8)
// The "logical" step sequence for N cas usages:
//   Step 0: identification
//   For each cas usage i (0..N-1): steps 1..6 (sections A..F)
//   Step 7: section G (global)
//   Step 8: recap

export default function FormWizard() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    directionId: '',
    casUsages: [createEmptyCasUsage()],
  })

  // flat step index = 0 (identification) | 1-6 per casUsage[0] | 7-12 per casUsage[1] | ... | G | Recap
  // We track a "logical cursor": { phase: 'identification' | 'abc' | 'g' | 'recap', casUsageIndex, sectionIndex (1-6) }
  const [phase, setPhase] = useState('identification') // 'identification' | 'sections' | 'g' | 'recap'
  const [casUsageIndex, setCasUsageIndex] = useState(0)
  const [sectionIndex, setSectionIndex] = useState(1) // 1=A, 2=B, 3=C, 4=D, 5=E, 6=F

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [validationError, setValidationError] = useState('')

  const nCasUsages = formData.casUsages.length

  // Compute display step (0-8) for ProgressBar
  function getDisplayStep() {
    if (phase === 'identification') return 0
    if (phase === 'sections') return sectionIndex
    if (phase === 'g') return 7
    if (phase === 'recap') return 8
    return 0
  }

  function updateCasUsageField(cuIndex, field, value) {
    setFormData((prev) => {
      const updated = [...prev.casUsages]
      updated[cuIndex] = { ...updated[cuIndex], [field]: value }
      return { ...prev, casUsages: updated }
    })
  }

  function validateCurrentStep() {
    setValidationError('')
    if (phase === 'identification') {
      if (!formData.nom.trim()) return 'Veuillez saisir votre nom.'
      if (!formData.prenom.trim()) return 'Veuillez saisir votre prénom.'
      if (!formData.directionId) return 'Veuillez sélectionner votre direction.'
      for (let i = 0; i < formData.casUsages.length; i++) {
        if (!formData.casUsages[i].casUsage.trim()) return `Veuillez nommer le cas d'usage ${i + 1}.`
      }
      return ''
    }
    if (phase === 'sections') {
      const cu = formData.casUsages[casUsageIndex]
      if (sectionIndex === 1) {
        if (!cu.a1_adequation || !cu.a2_richesse || !cu.a3_valeur)
          return 'Veuillez noter tous les critères de la section A (obligatoire).'
      }
      if (sectionIndex === 2) {
        if (!cu.b1_prise_en_main || !cu.b2_ergonomie || !cu.b3_rapidite)
          return 'Veuillez noter tous les critères de la section B (obligatoire).'
      }
      if (sectionIndex === 3) {
        if (!cu.c1_precision || !cu.c2_pertinence || !cu.c3_cas_limites)
          return 'Veuillez noter tous les critères de la section C (obligatoire).'
      }
    }
    return ''
  }

  function goNext() {
    const err = validateCurrentStep()
    if (err) {
      setValidationError(err)
      return
    }
    setValidationError('')

    if (phase === 'identification') {
      setPhase('sections')
      setCasUsageIndex(0)
      setSectionIndex(1)
      return
    }

    if (phase === 'sections') {
      if (sectionIndex < 6) {
        setSectionIndex(sectionIndex + 1)
        return
      }
      // Finished sections for this cas usage
      if (casUsageIndex < nCasUsages - 1) {
        setCasUsageIndex(casUsageIndex + 1)
        setSectionIndex(1)
        return
      }
      // All cas usages done
      setPhase('g')
      return
    }

    if (phase === 'g') {
      setPhase('recap')
      return
    }
  }

  function goPrev() {
    setValidationError('')
    if (phase === 'recap') {
      setPhase('g')
      return
    }
    if (phase === 'g') {
      setPhase('sections')
      setCasUsageIndex(nCasUsages - 1)
      setSectionIndex(6)
      return
    }
    if (phase === 'sections') {
      if (sectionIndex > 1) {
        setSectionIndex(sectionIndex - 1)
        return
      }
      if (casUsageIndex > 0) {
        setCasUsageIndex(casUsageIndex - 1)
        setSectionIndex(6)
        return
      }
      setPhase('identification')
      return
    }
  }

  async function handleSubmit() {
    setSubmitError('')
    setSubmitting(true)
    try {
      const payload = {
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        directionId: Number(formData.directionId),
        casUsages: formData.casUsages.map((cu) => {
          const clean = { ...cu }
          delete clean.nonTeste
          // Null out non-tested sections
          if (cu.nonTeste?.D) {
            clean.d1_integration_simple = null
            clean.d2_integration_analyse = null
            clean.d3_integration_limites = null
            clean.d4_assistant_config = null
            clean.d5_assistant_partage = null
            clean.d6_assistant_coherence = null
            clean.d_commentaire = null
          }
          if (cu.nonTeste?.E) {
            clean.e1_confidentialite = null
            clean.e2_rgpd = null
            clean.e_commentaire = null
          }
          if (cu.nonTeste?.F) {
            clean.f1_integration_outils = null
            clean.f2_potentiel_adoption = null
            clean.f3_formation = null
            clean.f_commentaire = null
          }
          return clean
        }),
      }
      await axios.post('/api/reponses', payload)
      navigate('/confirmation')
    } catch (err) {
      setSubmitError(
        err.response?.data?.error || 'Une erreur est survenue lors de l\'envoi. Veuillez réessayer.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const displayStep = getDisplayStep()
  const cu = formData.casUsages[casUsageIndex] || formData.casUsages[0]

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Header */}
      <div style={{ background: '#1A3C6B', color: 'white', padding: '16px 24px', marginBottom: '32px' }}>
        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.7 }}>
            Conseil Départemental des Yvelines — DSI
          </div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '4px' }}>
            REX POC MIA Artemia
          </div>
        </div>
      </div>

      <div className="page-container">
        <div className="card">
          <ProgressBar currentStep={displayStep} totalSteps={TOTAL_STEPS} />

          {validationError && (
            <div className="alert alert-error" style={{ marginBottom: '16px' }}>
              {validationError}
            </div>
          )}

          {/* Render current step */}
          {phase === 'identification' && (
            <Step0Identification formData={formData} setFormData={setFormData} />
          )}

          {phase === 'sections' && sectionIndex === 1 && (
            <Step1A casUsage={cu} casUsageIndex={casUsageIndex} onChange={updateCasUsageField} />
          )}
          {phase === 'sections' && sectionIndex === 2 && (
            <Step2B casUsage={cu} casUsageIndex={casUsageIndex} onChange={updateCasUsageField} />
          )}
          {phase === 'sections' && sectionIndex === 3 && (
            <Step3C casUsage={cu} casUsageIndex={casUsageIndex} onChange={updateCasUsageField} />
          )}
          {phase === 'sections' && sectionIndex === 4 && (
            <Step4D casUsage={cu} casUsageIndex={casUsageIndex} onChange={updateCasUsageField} />
          )}
          {phase === 'sections' && sectionIndex === 5 && (
            <Step5E casUsage={cu} casUsageIndex={casUsageIndex} onChange={updateCasUsageField} />
          )}
          {phase === 'sections' && sectionIndex === 6 && (
            <Step6F casUsage={cu} casUsageIndex={casUsageIndex} onChange={updateCasUsageField} />
          )}

          {phase === 'g' && (
            <Step7G formData={formData} setFormData={setFormData} />
          )}

          {phase === 'recap' && (
            <Step8Recap
              formData={formData}
              onSubmit={handleSubmit}
              submitting={submitting}
              error={submitError}
            />
          )}

          {/* Navigation */}
          {phase !== 'recap' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={goPrev}
                disabled={phase === 'identification'}
              >
                Précédent
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={goNext}
              >
                {phase === 'g' ? 'Voir le récapitulatif' : 'Suivant'}
              </button>
            </div>
          )}

          {phase === 'recap' && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #eee' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={goPrev}
                disabled={submitting}
              >
                Précédent
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
