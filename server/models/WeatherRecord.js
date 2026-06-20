const mongoose = require('mongoose');

const weatherRecordSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
    index: true
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  temperature: {
    current: Number,
    feelsLike: Number,
    min: Number,
    max: Number,
    unit: {
      type: String,
      default: 'Celsius'
    }
  },
  weatherDescription: String,
  humidity: Number,
  windSpeed: Number,
  pressure: Number,
  visibility: Number,
  cloudCover: Number,
  sunrise: Date,
  sunset: Date,
  weatherIcon: String,
  forecastData: [
    {
      date: Date,
      temp: Number,
      description: String,
      humidity: Number,
      windSpeed: Number,
      icon: String
    }
  ],
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware to update the updatedAt field before saving
weatherRecordSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Index for efficient querying
weatherRecordSchema.index({ location: 1, createdAt: -1 });

module.exports = mongoose.model('WeatherRecord', weatherRecordSchema);
