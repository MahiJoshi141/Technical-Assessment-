const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');

// CREATE - Store weather query
router.post('/create', weatherController.createWeatherRecord);

// READ - Get all weather records
router.get('/', weatherController.getAllWeatherRecords);

// READ - Get single weather record
router.get('/:id', weatherController.getWeatherRecord);

// UPDATE - Update weather record
router.put('/:id', weatherController.updateWeatherRecord);

// DELETE - Delete single record
router.delete('/:id', weatherController.deleteWeatherRecord);

// DELETE - Delete multiple records
router.post('/delete-multiple', weatherController.deleteMultipleRecords);

// EXPORT - Export data in multiple formats
router.get('/export/data', weatherController.exportWeatherData);

// STATISTICS - Get weather statistics
router.get('/stats/summary', weatherController.getWeatherStatistics);

module.exports = router;
