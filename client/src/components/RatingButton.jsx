import React from 'react'

const LABELS = {
  1: 'Très insuffisant',
  2: 'Insuffisant',
  3: 'Acceptable',
  4: 'Bon',
}

export default function RatingButton({ value, onChange, disabled }) {
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {[1, 2, 3, 4].map((rating) => {
        const selected = value === rating
        return (
          <button
            key={rating}
            type="button"
            aria-label={`Note ${rating} — ${LABELS[rating]}`}
            disabled={disabled}
            onClick={() => onChange(rating)}
            style={{
              padding: '8px 18px',
              borderRadius: '6px',
              border: selected ? '2px solid #1A3C6B' : '2px solid #ccc',
              background: selected ? '#1A3C6B' : 'white',
              color: selected ? 'white' : '#444',
              fontWeight: selected ? 'bold' : 'normal',
              fontSize: '13px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
              opacity: disabled ? 0.5 : 1,
            }}
          >
            <span style={{ fontWeight: 'bold', marginRight: '4px' }}>{rating}</span>
            <span style={{ fontSize: '11px' }}>{LABELS[rating]}</span>
          </button>
        )
      })}
    </div>
  )
}
