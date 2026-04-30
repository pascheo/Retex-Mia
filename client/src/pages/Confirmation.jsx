import React from 'react'
import { Link } from 'react-router-dom'

export default function Confirmation() {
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
        <div className="card" style={{ textAlign: 'center', padding: '48px 32px' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>
            <span role="img" aria-label="succès" style={{ fontSize: '64px' }}>✓</span>
          </div>
          <div style={{
            width: '72px',
            height: '72px',
            background: '#2E7D32',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            color: 'white',
            fontSize: '36px',
            fontWeight: 'bold',
          }}>
          </div>

          <div style={{
            width: '80px',
            height: '80px',
            background: '#e8f5e9',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            border: '3px solid #2E7D32',
          }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M8 20 L16 28 L32 12" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>

          <h1 style={{ color: '#1A3C6B', marginBottom: '12px', fontSize: '24px' }}>
            Merci pour votre participation !
          </h1>

          <p style={{ color: '#555', fontSize: '15px', maxWidth: '480px', margin: '0 auto 24px', lineHeight: '1.7' }}>
            Vos réponses ont bien été enregistrées. Elles contribueront à l'analyse du POC MIA Artemia
            et aideront la DSI du CD78 à prendre une décision éclairée sur le déploiement de la solution.
          </p>

          <div style={{ background: '#E8F0FA', borderRadius: '8px', padding: '16px 24px', marginBottom: '28px', fontSize: '13px', color: '#1A3C6B', display: 'inline-block' }}>
            Vos données sont traitées de manière confidentielle, conformément au RGPD.
          </div>

          <div>
            <Link to="/">
              <button className="btn-primary" style={{ padding: '12px 32px', fontSize: '15px' }}>
                Revenir à l'accueil
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
