'use client'

import { useState } from 'react'

export default function DateRangeSelector({ onApply }) {
  const [dateFrom, setDateFrom] = useState(new Date().toISOString().split('T')[0])
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0])

  const handleApply = () => {
    if (onApply) {
      onApply({
        dateFrom,
        dateTo,
      })
    }
  }

  return (
    <div className="date-range-selector">
      <h4>📅 Date Range</h4>
      <div className="date-inputs">
        <div className="date-field">
          <label>From Date:</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="date-field">
          <label>To Date:</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
        <button className="btn-apply" onClick={handleApply}>
          ✓ Apply
        </button>
      </div>
      <p className="date-info">
        Selected Range: <strong>{dateFrom}</strong> to <strong>{dateTo}</strong>
      </p>
    </div>
  )
}
