'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { weatherAPI } from '@/utils/apiClient'

export default function DatabasePage() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editingNotes, setEditingNotes] = useState('')
  const [exportFormat, setExportFormat] = useState('json')
  const [statistics, setStatistics] = useState(null)
  const [filterLocation, setFilterLocation] = useState('')
  const [selectedRecords, setSelectedRecords] = useState([])
  const [successMsg, setSuccessMsg] = useState(null)

  useEffect(() => { loadRecords() }, [])

  const showSuccess = (msg) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  const loadRecords = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await weatherAPI.getAllRecords({ location: filterLocation })
      setRecords(Array.isArray(data) ? data : (data?.records || []))
    } catch (err) {
      setError(err.message)
      setRecords([])
    } finally {
      setLoading(false)
    }
  }

  const handleLoadStatistics = async () => {
    try {
      const stats = await weatherAPI.getStatistics(filterLocation)
      setStatistics(stats)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleExport = async () => {
    try {
      setLoading(true)
      const records = await weatherAPI.getAllRecords(filterLocation ? { location: filterLocation } : {})

      let content = ''
      let mimeType = 'text/plain'
      let ext = exportFormat

      if (exportFormat === 'json') {
        content = JSON.stringify(records, null, 2)
        mimeType = 'application/json'
      } else if (exportFormat === 'csv') {
        const headers = ['id', 'location', 'temperature', 'feels_like', 'description', 'humidity', 'wind_speed', 'pressure', 'visibility', 'date_from', 'date_to', 'notes', 'date_recorded']
        const rows = records.map(r =>
          headers.map(h => {
            const val = r[h] ?? ''
            return typeof val === 'string' && val.includes(',') ? `"${val}"` : val
          }).join(',')
        )
        content = [headers.join(','), ...rows].join('\n')
        mimeType = 'text/csv'
      } else if (exportFormat === 'xml') {
        content = `<?xml version="1.0" encoding="UTF-8"?>\n<weather_records>\n` +
          records.map(r => `  <record>\n` +
            Object.entries(r).map(([k, v]) => `    <${k}>${v ?? ''}</${k}>`).join('\n') +
            `\n  </record>`
          ).join('\n') +
          `\n</weather_records>`
        mimeType = 'application/xml'
      } else if (exportFormat === 'markdown') {
        ext = 'md'
        const headers = ['Location', 'Temp (°C)', 'Description', 'Humidity', 'Wind (km/h)', 'Date Recorded']
        const sep = headers.map(() => '---').join(' | ')
        const rows = records.map(r =>
          `${r.location} | ${r.temperature} | ${r.description} | ${r.humidity}% | ${r.wind_speed} | ${new Date(r.date_recorded).toLocaleDateString()}`
        )
        content = `# Weather Records Export\n\n${headers.join(' | ')}\n${sep}\n${rows.join('\n')}`
        mimeType = 'text/markdown'
      } else if (exportFormat === 'pdf') {
        const html = `<html><head><title>Weather Records</title><style>
          body{font-family:Arial,sans-serif;padding:20px}
          h1{color:#333}table{width:100%;border-collapse:collapse}
          th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#f0f0f0}
        </style></head><body>
          <h1>Weather Records — Exported by Mahi Joshi</h1>
          <p>Generated: ${new Date().toLocaleString()}</p>
          <table><thead><tr><th>Location</th><th>Temp</th><th>Description</th><th>Humidity</th><th>Wind</th><th>Date</th><th>Notes</th></tr></thead>
          <tbody>${records.map(r => `<tr><td>${r.location}</td><td>${r.temperature}°C</td><td>${r.description}</td><td>${r.humidity}%</td><td>${r.wind_speed} km/h</td><td>${new Date(r.date_recorded).toLocaleDateString()}</td><td>${r.notes || ''}</td></tr>`).join('')}</tbody>
          </table></body></html>`
        const win = window.open('', '_blank')
        win.document.write(html)
        win.document.close()
        win.print()
        setLoading(false)
        return
      }

      const blob = new Blob([content], { type: mimeType })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `weather-records-${new Date().toISOString().split('T')[0]}.${ext}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      showSuccess(`Exported ${records.length} records as ${exportFormat.toUpperCase()}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRecord = async (id, notes) => {
    try {
      await weatherAPI.updateRecord(id, { notes })
      setEditingId(null)
      setEditingNotes('')
      loadRecords()
      showSuccess('Record updated successfully')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteRecord = async (id) => {
    if (confirm('Are you sure you want to delete this record?')) {
      try {
        await weatherAPI.deleteRecord(id)
        loadRecords()
        showSuccess('Record deleted')
      } catch (err) {
        setError(err.message)
      }
    }
  }

  const handleDeleteMultiple = async () => {
    if (!selectedRecords || selectedRecords.length === 0) {
      setError('Please select records to delete')
      return
    }
    if (confirm(`Delete ${selectedRecords.length} selected records? This cannot be undone.`)) {
      try {
        await weatherAPI.deleteMultiple(selectedRecords)
        setSelectedRecords([])
        loadRecords()
        showSuccess(`Deleted ${selectedRecords.length} records`)
      } catch (err) {
        setError(err.message)
      }
    }
  }

  const toggleRecordSelection = (id) => {
    setSelectedRecords(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    )
  }

  return (
    <div className="database-container">
      <header className="db-header">
        <div className="db-header-top">
          <Link href="/" className="nav-link back-link">
            <i className="fa-solid fa-arrow-left"></i> Back to Weather
          </Link>
        </div>
        <h1><i className="fa-solid fa-database"></i> Weather Database</h1>
        <p>All weather records stored by users — read, update, delete and export anytime</p>
      </header>

      <main className="db-main">
        {error && (
          <div className="error-message">
            <span><i className="fa-solid fa-triangle-exclamation"></i> {error}</span>
            <button onClick={() => setError(null)}><i className="fa-solid fa-xmark"></i></button>
          </div>
        )}
        {successMsg && (
          <div className="success-message">
            <i className="fa-solid fa-circle-check"></i> {successMsg}
          </div>
        )}

        <section className="controls-section">
          <div className="controls-row">
            <div className="filter-group">
              <input
                type="text"
                placeholder="Filter by location..."
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadRecords()}
                className="filter-input"
              />
              <button onClick={loadRecords} className="btn-primary">
                <i className="fa-solid fa-filter"></i> Filter
              </button>
              <button onClick={handleLoadStatistics} className="btn-secondary">
                <i className="fa-solid fa-chart-simple"></i> Statistics
              </button>
            </div>

            <div className="export-group">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                className="export-select"
              >
                <option value="json">JSON</option>
                <option value="csv">CSV</option>
                <option value="xml">XML</option>
                <option value="markdown">Markdown</option>
                <option value="pdf">PDF</option>
              </select>
              <button onClick={handleExport} className="btn-export">
                <i className="fa-solid fa-file-export"></i> Export
              </button>
            </div>
          </div>
        </section>

        {statistics && (
          <section className="statistics-section">
            <h2><i className="fa-solid fa-chart-line"></i> Statistics {filterLocation && `— ${filterLocation}`}</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Records</h3>
                <p className="stat-value">{statistics.totalRecords}</p>
              </div>
              <div className="stat-card">
                <h3>Avg Temperature</h3>
                <p className="stat-value">{statistics.temperature.average}°C</p>
                <p className="stat-sub">Min {statistics.temperature.min}° — Max {statistics.temperature.max}°</p>
              </div>
              <div className="stat-card">
                <h3>Avg Humidity</h3>
                <p className="stat-value">{statistics.humidity.average}%</p>
                <p className="stat-sub">Min {statistics.humidity.min}% — Max {statistics.humidity.max}%</p>
              </div>
              <div className="stat-card">
                <h3>Avg Wind Speed</h3>
                <p className="stat-value">{statistics.windSpeed.average} km/h</p>
                <p className="stat-sub">Min {statistics.windSpeed.min} — Max {statistics.windSpeed.max}</p>
              </div>
            </div>
            {statistics.locations?.length > 0 && (
              <div className="locations-list">
                <i className="fa-solid fa-map-pin"></i> <strong>Locations:</strong> {statistics.locations.join(', ')}
              </div>
            )}
          </section>
        )}

        <section className="records-section">
          <div className="records-header">
            <h2><i className="fa-solid fa-folder-open"></i> Weather Records
              <span className="record-count">{records.length} total</span>
            </h2>
            {selectedRecords.length > 0 && (
              <button onClick={handleDeleteMultiple} className="btn-danger">
                <i className="fa-solid fa-trash"></i> Delete {selectedRecords.length} Selected
              </button>
            )}
          </div>

          {loading && <div className="loading-state"><i className="fa-solid fa-spinner fa-spin"></i> Loading records...</div>}

          {!loading && records.length === 0 && (
            <div className="no-records">
              <i className="fa-solid fa-inbox"></i>
              <p>No records found. Search a location on the home page and save it to see it here.</p>
            </div>
          )}

          {!loading && records.length > 0 && (
            <div className="records-table">
              <table>
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        checked={selectedRecords.length === records.length}
                        onChange={(e) => setSelectedRecords(e.target.checked ? records.map(r => r.id) : [])}
                      />
                    </th>
                    <th>Location</th>
                    <th>Temp</th>
                    <th>Condition</th>
                    <th>Humidity</th>
                    <th>Wind</th>
                    <th>Date Saved</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(record => (
                    <tr key={record.id} className={selectedRecords.includes(record.id) ? 'row-selected' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedRecords.includes(record.id)}
                          onChange={() => toggleRecordSelection(record.id)}
                        />
                      </td>
                      <td><strong>{record.location}</strong></td>
                      <td>{record.temperature != null ? `${Math.round(record.temperature)}°C` : '—'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{record.description || '—'}</td>
                      <td>{record.humidity != null ? `${record.humidity}%` : '—'}</td>
                      <td>{record.wind_speed != null ? `${Number(record.wind_speed).toFixed(1)} km/h` : '—'}</td>
                      <td>{new Date(record.date_recorded || record.created_at).toLocaleDateString()}</td>
                      <td>
                        {editingId === record.id ? (
                          <input
                            type="text"
                            value={editingNotes}
                            onChange={(e) => setEditingNotes(e.target.value)}
                            className="edit-input"
                            autoFocus
                          />
                        ) : (
                          <span className="notes-text">{record.notes || <em style={{ opacity: 0.4 }}>No notes</em>}</span>
                        )}
                      </td>
                      <td className="actions">
                        {editingId === record.id ? (
                          <>
                            <button onClick={() => handleUpdateRecord(record.id, editingNotes)} className="btn-small btn-success" title="Save">
                              <i className="fa-solid fa-check"></i>
                            </button>
                            <button onClick={() => setEditingId(null)} className="btn-small btn-cancel" title="Cancel">
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => { setEditingId(record.id); setEditingNotes(record.notes || '') }} className="btn-small btn-edit" title="Edit notes">
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button onClick={() => handleDeleteRecord(record.id)} className="btn-small btn-delete" title="Delete">
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-dev">
            <strong>Built by Mahi Joshi</strong>
            <span>Full-Stack Technical Assessment — PM Accelerator</span>
          </div>
          <div className="footer-about">
            <strong>About PM Accelerator</strong>
            <p>
              Product Manager Accelerator is the #1 PM career launch platform helping aspiring and experienced
              product managers break into top tech companies. Through structured mentorship, real-world projects,
              and a global community, PMA accelerates careers across all stages — from first PM role to Director level.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
