'use client'

import Papa from 'papaparse'

// EXPORT to JSON
export function exportToJSON(data, filename = 'weather_data.json') {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  downloadFile(blob, filename)
}

// EXPORT to CSV
export function exportToCSV(data, filename = 'weather_data.csv') {
  if (!data || data.length === 0) {
    alert('No data to export')
    return
  }

  const csv = Papa.unparse(data)
  const blob = new Blob([csv], { type: 'text/csv' })
  downloadFile(blob, filename)
}

// EXPORT to XML
export function exportToXML(data, filename = 'weather_data.xml') {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  xml += '<weather_records>\n'

  data.forEach((record) => {
    xml += '  <record>\n'
    Object.entries(record).forEach(([key, value]) => {
      const sanitizedValue = String(value).replace(/[<>&"']/g, (char) => {
        const entities = {
          '<': '&lt;',
          '>': '&gt;',
          '&': '&amp;',
          '"': '&quot;',
          "'": '&apos;',
        }
        return entities[char] || char
      })
      xml += `    <${key}>${sanitizedValue}</${key}>\n`
    })
    xml += '  </record>\n'
  })

  xml += '</weather_records>'

  const blob = new Blob([xml], { type: 'application/xml' })
  downloadFile(blob, filename)
}

// EXPORT to Markdown
export function exportToMarkdown(data, filename = 'weather_data.md') {
  let markdown = '# Weather Records\n\n'
  markdown += `Generated: ${new Date().toLocaleString()}\n\n`

  if (!data || data.length === 0) {
    markdown += 'No records found.'
  } else {
    markdown += `## Summary\n- Total Records: ${data.length}\n\n`

    markdown += '## Records\n\n'
    data.forEach((record, index) => {
      markdown += `### Record ${index + 1}\n`
      markdown += `**Location:** ${record.location}\n\n`
      markdown += `**Date Recorded:** ${new Date(record.date_recorded).toLocaleString()}\n\n`
      markdown += `**Temperature:** ${record.temperature}°C (Feels like ${record.feels_like}°C)\n\n`
      markdown += `**Condition:** ${record.description}\n\n`
      markdown += `**Details:**\n`
      markdown += `- Humidity: ${record.humidity}%\n`
      markdown += `- Wind Speed: ${record.wind_speed} km/h\n`
      markdown += `- Pressure: ${record.pressure} mb\n`
      markdown += `- Visibility: ${record.visibility} km\n`
      markdown += `- Cloud Cover: ${record.cloud_cover}%\n`
      markdown += `- Sunrise: ${new Date(record.sunrise * 1000).toLocaleTimeString()}\n`
      markdown += `- Sunset: ${new Date(record.sunset * 1000).toLocaleTimeString()}\n`
      markdown += `\n---\n\n`
    })
  }

  const blob = new Blob([markdown], { type: 'text/markdown' })
  downloadFile(blob, filename)
}

// EXPORT to PDF (using HTML Canvas)
export function exportToPDF(data, filename = 'weather_data.pdf') {
  if (typeof window === 'undefined') return

  // Dynamically import jsPDF on client side
  import('jspdf').then(({ jsPDF }) => {
    const pdf = new jsPDF()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const pageWidth = pdf.internal.pageSize.getWidth()
    let yPosition = 10

    // Title
    pdf.setFontSize(16)
    pdf.text('Weather Records Report', 10, yPosition)
    yPosition += 10

    // Date
    pdf.setFontSize(10)
    pdf.text(`Generated: ${new Date().toLocaleString()}`, 10, yPosition)
    yPosition += 10

    // Records
    pdf.setFontSize(12)
    data.forEach((record, index) => {
      if (yPosition > pageHeight - 20) {
        pdf.addPage()
        yPosition = 10
      }

      pdf.setFont(undefined, 'bold')
      pdf.text(`Record ${index + 1}: ${record.location}`, 10, yPosition)
      yPosition += 7

      pdf.setFont(undefined, 'normal')
      pdf.setFontSize(10)

      const lines = [
        `Date: ${new Date(record.date_recorded).toLocaleString()}`,
        `Temperature: ${record.temperature}°C (Feels like ${record.feels_like}°C)`,
        `Condition: ${record.description}`,
        `Humidity: ${record.humidity}%`,
        `Wind Speed: ${record.wind_speed} km/h`,
        `Pressure: ${record.pressure} mb`,
        `Visibility: ${record.visibility} km`,
        `Cloud Cover: ${record.cloud_cover}%`,
      ]

      lines.forEach((line) => {
        if (yPosition > pageHeight - 20) {
          pdf.addPage()
          yPosition = 10
        }
        pdf.text(line, 10, yPosition)
        yPosition += 6
      })

      yPosition += 5
    })

    pdf.save(filename)
  })
}

// Helper function to download file
function downloadFile(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
