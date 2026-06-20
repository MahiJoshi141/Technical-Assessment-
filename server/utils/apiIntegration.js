const axios = require('axios');

const WEATHER_API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const BASE_WEATHER_URL = 'https://api.openweathermap.org';

// Fetch weather data for server-side calls
exports.fetchWeatherDataServer = async (location) => {
  try {
    if (!WEATHER_API_KEY) {
      throw new Error('Weather API key not configured');
    }

    let url;
    if (location.includes(',')) {
      const [lat, lon] = location.split(',').map(c => c.trim());
      url = `${BASE_WEATHER_URL}/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`;
    } else {
      url = `${BASE_WEATHER_URL}/data/2.5/weather?q=${location}&appid=${WEATHER_API_KEY}&units=metric`;
    }

    const response = await axios.get(url, { timeout: 10000 });
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Location not found');
    } else if (error.response?.status === 401) {
      throw new Error('Invalid API key');
    }
    throw new Error(`Weather API error: ${error.message}`);
  }
};

// Fetch forecast data for server-side calls
exports.fetchForecastDataServer = async (latitude, longitude) => {
  try {
    if (!WEATHER_API_KEY) {
      throw new Error('Weather API key not configured');
    }

    const url = `${BASE_WEATHER_URL}/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${WEATHER_API_KEY}&units=metric`;
    const response = await axios.get(url, { timeout: 10000 });
    return response.data;
  } catch (error) {
    throw new Error(`Forecast API error: ${error.message}`);
  }
};

// Fetch YouTube videos for a location
exports.fetchYouTubeVideos = async (location, maxResults = 5) => {
  try {
    if (!YOUTUBE_API_KEY) {
      console.warn('YouTube API key not configured - skipping video fetch');
      return [];
    }

    const url = 'https://www.googleapis.com/youtube/v3/search';
    
    const response = await axios.get(url, {
      params: {
        part: 'snippet',
        q: `${location} weather travel vlog`,
        type: 'video',
        maxResults,
        key: YOUTUBE_API_KEY,
        regionCode: 'US'
      },
      timeout: 10000
    });

    return response.data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium.url,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      channel: item.snippet.channelTitle
    }));
  } catch (error) {
    console.warn(`YouTube API error: ${error.message}`);
    return [];
  }
};

// Fetch Google Maps data for a location
exports.fetchGoogleMapsData = async (latitude, longitude, location) => {
  try {
    if (!GOOGLE_MAPS_API_KEY) {
      return {
        mapsEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(location)}&output=embed`,
        mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(location)}`,
        staticMapUrl: `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=10&size=600x400&markers=${latitude},${longitude}`
      };
    }

    // Reverse geocoding to get address information
    const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json`;
    const geoResponse = await axios.get(geoUrl, {
      params: {
        latlng: `${latitude},${longitude}`,
        key: GOOGLE_MAPS_API_KEY
      },
      timeout: 10000
    });

    const address = geoResponse.data.results[0]?.formatted_address || location;

    return {
      address,
      latitude,
      longitude,
      mapsEmbedUrl: `https://maps.google.com/maps?q=${latitude},${longitude}&output=embed`,
      mapsUrl: `https://maps.google.com/?q=${latitude},${longitude}`,
      staticMapUrl: `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=10&size=600x400&markers=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`,
      placeUrl: `https://www.google.com/maps/place/${latitude},${longitude}`
    };
  } catch (error) {
    console.warn(`Google Maps API error: ${error.message}`);
    return {
      mapsEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(location)}&output=embed`,
      mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(location)}`,
      staticMapUrl: `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=10&size=600x400&markers=${latitude},${longitude}`
    };
  }
};

// Enhanced location search with additional data
exports.getLocationEnrichedData = async (location, latitude, longitude) => {
  try {
    const [videos, mapsData] = await Promise.all([
      exports.fetchYouTubeVideos(location),
      exports.fetchGoogleMapsData(latitude, longitude, location)
    ]);

    return {
      location,
      latitude,
      longitude,
      videos,
      mapsData
    };
  } catch (error) {
    console.error(`Error enriching location data: ${error.message}`);
    return {
      location,
      latitude,
      longitude,
      videos: [],
      mapsData: {}
    };
  }
};
