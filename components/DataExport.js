'use client'

import { useState, useEffect } from 'react'
import { getWeatherRecords } from '@/utils/databaseOperations'
import {
  exportToJSON,
  exportToCSV,
  exportToXML,
  exportToMarkdown,
  exportToPDF,
} from '@/utils/dataExport'

export default function DataExport() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadRecords()
  }, [])

  const loadRecords = async () => {
    try {
      const data = await getWeatherRecords()
      setRecords(data || [])
    } catch (err) {
      console.error('Error loading records:', err)
    }
  }

  const handleExport = (format) => {
    if (records.length === 0) {
      alert('No records to export')
      return
    }

    const timestamp = new Date().toISOString().split('T')[0]

    switch (format) {
      case 'json':
        exportToJSON(records, `weather_data_${timestamp}.json`)
        break
      case 'csv':
        exportToCSV(records, `weather_data_${timestamp}.csv`)
        break
      case 'xml':
        exportToXML(records, `weather_data_${timestamp}.xml`)
        break
      case 'markdown':
        exportToMarkdown(records, `weather_data_${timestamp}.md`)
        break
      case 'pdf':
        exportToPDF(records, `weather_data_${timestamp}.pdf`)
        break
      default:
        break
    }
  }

  return (
    <div className="data-export">
      <h3>📥 Export Data</h3>
      <p className="export-info">Export {records.length} records in your preferred format</p>

      <div className="export-buttons">
        <button className="export-btn json-btn" onClick={() => handleExport('json')}>
          📄 JSON
        </button>
        <button className="export-btn csv-btn" onClick={() => handleExport('csv')}>
          📊 CSV
        </button>
        <button className="export-btn xml-btn" onClick={() => handleExport('xml')}>
          🏷️ XML
        </button>
        <button className="export-btn markdown-btn" onClick={() => handleExport('markdown')}>
          📝 Markdown
        </button>
        <button className="export-btn pdf-btn" onClick={() => handleExport('pdf')}>
          📕 PDF
        </button>
      </div>

      <div className="export-formats">
        <h4>Supported Formats:</h4>
        <ul>
          <li>
            <strong>JSON</strong> - Standard JSON format for data interchange
          </li>
          <li>
            <strong>CSV</strong> - Comma-separated values, compatible with Excel/Sheets
          </li>
          <li>
            <strong>XML</strong> - Extensible Markup Language format
          </li>
          <li>
            <strong>Markdown</strong> - Formatted text file with readable structure
          </li>
          <li>
            <strong>PDF</strong> - Portable Document Format for printing/sharing
          </li>
        </ul>
      </div>
    </div>
  )
}
