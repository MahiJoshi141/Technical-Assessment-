'use client'

import { useState, useEffect } from 'react'
import { getWeatherRecords, deleteWeatherRecord, updateWeatherRecord } from '@/utils/databaseOperations'

export default function DatabaseManager() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({})

  useEffect(() => {
    loadRecords()
  }, [])

  const loadRecords = async () => {
    try {
      setLoading(true)
      const data = await getWeatherRecords()
      setRecords(data || [])
      setError(null)
    } catch (err) {
      setError(err.message)
      setRecords([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return

    try {
      await deleteWeatherRecord(id)
      setRecords(records.filter((r) => r.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    setEditData({ ...record })
  }

  const handleSaveEdit = async (id) => {
    try {
      const updatedRecord = await updateWeatherRecord(id, editData)
      setRecords(records.map((r) => (r.id === id ? updatedRecord[0] : r)))
      setEditingId(null)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditData({})
  }

  if (loading) return <div className="loading">Loading records from database...</div>
  if (error) return <div className="error-message">⚠️ Error: {error}</div>

  return (
    <div className="database-manager">
      <h3>📊 Database Records ({records.length})</h3>

      {records.length === 0 ? (
        <div className="info-message">No records found in database. Search for weather to create records.</div>
      ) : (
        <div className="records-table">
          <div className="table-header">
            <div className="cell">Location</div>
            <div className="cell">Temperature</div>
            <div className="cell">Description</div>
            <div className="cell">Date Recorded</div>
            <div className="cell">Actions</div>
          </div>

          {records.map((record) => (
            <div key={record.id} className="table-row">
              {editingId === record.id ? (
                <>
                  <input
                    className="cell-input"
                    value={editData.location}
                    onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                  />
                  <input
                    className="cell-input"
                    type="number"
                    value={editData.temperature}
                    onChange={(e) => setEditData({ ...editData, temperature: parseFloat(e.target.value) })}
                  />
                  <input
                    className="cell-input"
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  />
                  <div className="cell">{new Date(record.date_recorded).toLocaleString()}</div>
                  <div className="cell actions">
                    <button className="btn-save" onClick={() => handleSaveEdit(record.id)}>
                      Save
                    </button>
                    <button className="btn-cancel" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="cell">{record.location}</div>
                  <div className="cell">{record.temperature}°C</div>
                  <div className="cell">{record.description}</div>
                  <div className="cell">{new Date(record.date_recorded).toLocaleString()}</div>
                  <div className="cell actions">
                    <button className="btn-edit" onClick={() => handleEdit(record)}>
                      ✏️ Edit
                    </button>
                    <button className="btn-delete" onClick={() => handleDelete(record.id)}>
                      🗑️ Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
