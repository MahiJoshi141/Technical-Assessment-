const WeatherRecord = require('../models/WeatherRecord');
const { fetchWeatherDataServer, fetchForecastDataServer } = require('../utils/apiIntegration');
const { exportToJSON, exportToCSV, exportToXML, exportToPDF, exportToMarkdown } = require('../utils/exportData');

// CREATE - Store weather query with date range
exports.createWeatherRecord = async (req, res) => {
  try {
    const { location, latitude, longitude, startDate, endDate, notes } = req.body;

    // Validate input
    if (!location || !latitude || !longitude || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Fetch current weather data
    const weatherData = await fetchWeatherDataServer(`${latitude},${longitude}`);
    const forecastData = await fetchForecastDataServer(latitude, longitude);

    // Create record
    const weatherRecord = new WeatherRecord({
      location,
      latitude,
      longitude,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      temperature: {
        current: weatherData.main.temp,
        feelsLike: weatherData.main.feels_like,
        min: weatherData.main.temp_min,
        max: weatherData.main.temp_max,
        unit: 'Celsius'
      },
      weatherDescription: weatherData.weather[0].description,
      humidity: weatherData.main.humidity,
      windSpeed: weatherData.wind.speed * 3.6, // Convert m/s to km/h
      pressure: weatherData.main.pressure,
      visibility: weatherData.visibility / 1000, // Convert to km
      cloudCover: weatherData.clouds.all,
      sunrise: new Date(weatherData.sys.sunrise * 1000),
      sunset: new Date(weatherData.sys.sunset * 1000),
      weatherIcon: weatherData.weather[0].icon,
      forecastData: forecastData.list.slice(0, 40).map(item => ({
        date: new Date(item.dt * 1000),
        temp: item.main.temp,
        description: item.weather[0].description,
        humidity: item.main.humidity,
        windSpeed: item.wind.speed * 3.6,
        icon: item.weather[0].icon
      })),
      notes
    });

    await weatherRecord.save();

    res.status(201).json({
      message: 'Weather record created successfully',
      record: weatherRecord
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ - Get all weather records
exports.getAllWeatherRecords = async (req, res) => {
  try {
    const { location, sortBy = '-createdAt', limit = 50, skip = 0 } = req.query;

    let query = {};
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const records = await WeatherRecord.find(query)
      .sort(sortBy)
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await WeatherRecord.countDocuments(query);

    res.json({
      total,
      records,
      pagination: {
        skip: parseInt(skip),
        limit: parseInt(limit),
        hasMore: parseInt(skip) + parseInt(limit) < total
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ - Get single weather record by ID
exports.getWeatherRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await WeatherRecord.findById(id);

    if (!record) {
      return res.status(404).json({ error: 'Weather record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE - Update weather record
exports.updateWeatherRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, temperature, weatherDescription, humidity, windSpeed, pressure } = req.body;

    const updateData = {};
    if (notes !== undefined) updateData.notes = notes;
    if (temperature !== undefined) updateData.temperature = temperature;
    if (weatherDescription !== undefined) updateData.weatherDescription = weatherDescription;
    if (humidity !== undefined) updateData.humidity = humidity;
    if (windSpeed !== undefined) updateData.windSpeed = windSpeed;
    if (pressure !== undefined) updateData.pressure = pressure;

    const record = await WeatherRecord.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({ error: 'Weather record not found' });
    }

    res.json({
      message: 'Weather record updated successfully',
      record
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE - Delete weather record
exports.deleteWeatherRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await WeatherRecord.findByIdAndDelete(id);

    if (!record) {
      return res.status(404).json({ error: 'Weather record not found' });
    }

    res.json({
      message: 'Weather record deleted successfully',
      deletedRecord: record
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE - Delete multiple records
exports.deleteMultipleRecords = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Invalid ids array' });
    }

    const result = await WeatherRecord.deleteMany({ _id: { $in: ids } });

    res.json({
      message: 'Records deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// EXPORT - Export data in multiple formats
exports.exportWeatherData = async (req, res) => {
  try {
    const { format = 'json', location } = req.query;

    let query = {};
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const records = await WeatherRecord.find(query);

    if (records.length === 0) {
      return res.status(404).json({ error: 'No records found to export' });
    }

    let data;
    let contentType;
    let filename;

    switch (format.toLowerCase()) {
      case 'json':
        data = JSON.stringify(records, null, 2);
        contentType = 'application/json';
        filename = 'weather-data.json';
        break;

      case 'csv':
        data = exportToCSV(records);
        contentType = 'text/csv';
        filename = 'weather-data.csv';
        break;

      case 'xml':
        data = await exportToXML(records);
        contentType = 'application/xml';
        filename = 'weather-data.xml';
        break;

      case 'pdf':
        data = await exportToPDF(records);
        contentType = 'application/pdf';
        filename = 'weather-data.pdf';
        break;

      case 'markdown':
        data = exportToMarkdown(records);
        contentType = 'text/markdown';
        filename = 'weather-data.md';
        break;

      default:
        return res.status(400).json({ error: 'Unsupported format. Use: json, csv, xml, pdf, markdown' });
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// STATISTICS - Get weather statistics
exports.getWeatherStatistics = async (req, res) => {
  try {
    const { location } = req.query;

    let query = {};
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const records = await WeatherRecord.find(query);

    if (records.length === 0) {
      return res.status(404).json({ error: 'No records found' });
    }

    const temps = records.map(r => r.temperature.current).filter(t => t);
    const humidity = records.map(r => r.humidity).filter(h => h);
    const windSpeeds = records.map(r => r.windSpeed).filter(w => w);

    const stats = {
      totalRecords: records.length,
      temperature: {
        average: (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(2),
        min: Math.min(...temps),
        max: Math.max(...temps)
      },
      humidity: {
        average: (humidity.reduce((a, b) => a + b, 0) / humidity.length).toFixed(2),
        min: Math.min(...humidity),
        max: Math.max(...humidity)
      },
      windSpeed: {
        average: (windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length).toFixed(2),
        min: Math.min(...windSpeeds),
        max: Math.max(...windSpeeds)
      },
      locations: [...new Set(records.map(r => r.location))]
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
