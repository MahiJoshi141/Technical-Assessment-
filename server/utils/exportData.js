const { Parser } = require('json2csv');
const xml2js = require('xml2js');
const PDFDocument = require('pdfkit');
const { Readable } = require('stream');

// Export to JSON
exports.exportToJSON = (records) => {
  return JSON.stringify(records, null, 2);
};

// Export to CSV
exports.exportToCSV = (records) => {
  try {
    const fields = [
      'location',
      'latitude',
      'longitude',
      'temperature.current',
      'temperature.feelsLike',
      'humidity',
      'windSpeed',
      'pressure',
      'weatherDescription',
      'cloudCover',
      'createdAt',
      'notes'
    ];

    const parser = new Parser({ fields });
    return parser.parse(records);
  } catch (error) {
    throw new Error(`CSV export error: ${error.message}`);
  }
};

// Export to XML
exports.exportToXML = async (records) => {
  try {
    const builder = new xml2js.Builder({
      rootName: 'weatherRecords',
      xmldec: { version: '1.0', encoding: 'UTF-8' }
    });

    const obj = {
      weatherRecords: {
        record: records.map(r => ({
          location: r.location,
          latitude: r.latitude,
          longitude: r.longitude,
          temperature: r.temperature.current,
          feelsLike: r.temperature.feelsLike,
          humidity: r.humidity,
          windSpeed: r.windSpeed,
          pressure: r.pressure,
          description: r.weatherDescription,
          cloudCover: r.cloudCover,
          createdAt: r.createdAt,
          notes: r.notes
        }))
      }
    };

    return builder.buildObject(obj);
  } catch (error) {
    throw new Error(`XML export error: ${error.message}`);
  }
};

// Export to PDF
exports.exportToPDF = async (records) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50
      });

      let buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        resolve(Buffer.concat(buffers));
      });

      // Title
      doc.fontSize(20).font('Helvetica-Bold').text('Weather Records Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).font('Helvetica').text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // Records
      records.forEach((record, index) => {
        doc.fontSize(12).font('Helvetica-Bold').text(`Record ${index + 1}`);
        doc.fontSize(10).font('Helvetica');
        
        doc.text(`Location: ${record.location}`);
        doc.text(`Coordinates: ${record.latitude}, ${record.longitude}`);
        doc.text(`Temperature: ${record.temperature.current}°C (Feels like ${record.temperature.feelsLike}°C)`);
        doc.text(`Humidity: ${record.humidity}%`);
        doc.text(`Wind Speed: ${record.windSpeed.toFixed(1)} km/h`);
        doc.text(`Pressure: ${record.pressure} mb`);
        doc.text(`Description: ${record.weatherDescription}`);
        doc.text(`Date Range: ${new Date(record.startDate).toLocaleDateString()} - ${new Date(record.endDate).toLocaleDateString()}`);
        
        if (record.notes) {
          doc.text(`Notes: ${record.notes}`);
        }
        
        doc.moveDown();
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // Add page break if not last record
        if (index < records.length - 1 && doc.y > 700) {
          doc.addPage();
        }
      });

      doc.end();
    } catch (error) {
      reject(new Error(`PDF export error: ${error.message}`));
    }
  });
};

// Export to Markdown
exports.exportToMarkdown = (records) => {
  try {
    let markdown = '# Weather Records Report\n\n';
    markdown += `Generated on: ${new Date().toLocaleString()}\n\n`;
    markdown += `Total Records: ${records.length}\n\n`;
    markdown += '---\n\n';

    records.forEach((record, index) => {
      markdown += `## Record ${index + 1}\n\n`;
      markdown += `**Location:** ${record.location}\n`;
      markdown += `**Coordinates:** ${record.latitude}, ${record.longitude}\n`;
      markdown += `**Temperature:** ${record.temperature.current}°C (Feels like ${record.temperature.feelsLike}°C)\n`;
      markdown += `**Humidity:** ${record.humidity}%\n`;
      markdown += `**Wind Speed:** ${record.windSpeed.toFixed(1)} km/h\n`;
      markdown += `**Pressure:** ${record.pressure} mb\n`;
      markdown += `**Visibility:** ${record.visibility} km\n`;
      markdown += `**Cloud Cover:** ${record.cloudCover}%\n`;
      markdown += `**Weather:** ${record.weatherDescription}\n`;
      markdown += `**Date Range:** ${new Date(record.startDate).toLocaleDateString()} - ${new Date(record.endDate).toLocaleDateString()}\n`;
      
      if (record.notes) {
        markdown += `**Notes:** ${record.notes}\n`;
      }

      if (record.forecastData && record.forecastData.length > 0) {
        markdown += '\n### 5-Day Forecast\n\n';
        markdown += '| Date | Temperature | Description | Humidity | Wind Speed |\n';
        markdown += '|------|-------------|-------------|----------|------------|\n';
        
        record.forecastData.slice(0, 5).forEach(forecast => {
          markdown += `| ${new Date(forecast.date).toLocaleDateString()} | ${forecast.temp}°C | ${forecast.description} | ${forecast.humidity}% | ${forecast.windSpeed.toFixed(1)} km/h |\n`;
        });
      }

      markdown += '\n---\n\n';
    });

    return markdown;
  } catch (error) {
    throw new Error(`Markdown export error: ${error.message}`);
  }
};
