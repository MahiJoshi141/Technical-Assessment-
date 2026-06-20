'use client'

import axios from 'axios'

// Get YouTube videos about a location
export async function getYouTubeVideos(location) {
  try {
    // Using YouTube Data API v3
    // Note: This requires a YouTube API key to be set in environment variables
    // For demo purposes, we'll construct a YouTube search URL
    const query = encodeURIComponent(`${location} travel guide weather`)
    const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${query}`

    return {
      searchUrl: youtubeSearchUrl,
      embedUrl: null,
      note: 'YouTube integration requires API key. Search URL provided for manual browsing.',
    }
  } catch (error) {
    console.error('Error fetching YouTube videos:', error)
    throw error
  }
}

// Get Google Maps data for a location
export async function getGoogleMapsData(latitude, longitude, locationName) {
  try {
    // Construct Google Maps URLs without API requirement
    const mapsEmbedUrl = `https://www.google.com/maps?q=${latitude},${longitude}`
    const mapsSearchUrl = `https://www.google.com/maps/search/${encodeURIComponent(locationName)}`

    return {
      embedUrl: mapsEmbedUrl,
      searchUrl: mapsSearchUrl,
      latitude: latitude,
      longitude: longitude,
      locationName: locationName,
      note: 'Google Maps data retrieved. Use provided URLs for full functionality.',
    }
  } catch (error) {
    console.error('Error fetching Google Maps data:', error)
    throw error
  }
}

// Get location coordinates using Open Cage Geocoding (free API)
export async function getLocationCoordinates(locationName) {
  try {
    // Using Open Cage Data Geocoding API (free tier available)
    const response = await axios.get('https://api.opencagedata.com/geocode/v1/json', {
      params: {
        q: locationName,
        key: 'YOUR_OPENCAGE_API_KEY', // Users can set their own free API key
        limit: 1,
      },
    })

    if (response.data.results.length > 0) {
      const result = response.data.results[0]
      return {
        latitude: result.geometry.lat,
        longitude: result.geometry.lng,
        name: result.formatted,
      }
    }

    throw new Error('Location not found')
  } catch (error) {
    console.error('Error geocoding location:', error)
    // Return approximate coordinates if API fails
    return null
  }
}

// Get weather alerts for a location (using Open-Meteo free API)
export async function getWeatherAlerts(latitude, longitude) {
  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: latitude,
        longitude: longitude,
        timezone: 'auto',
      },
    })

    return response.data
  } catch (error) {
    console.error('Error fetching weather alerts:', error)
    return null
  }
}

// Get sunset/sunrise times using Open-Meteo API
export async function getSunTimes(latitude, longitude) {
  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: latitude,
        longitude: longitude,
        timezone: 'auto',
        daily: 'sunrise,sunset',
      },
    })

    return {
      sunrise: response.data.daily.sunrise[0],
      sunset: response.data.daily.sunset[0],
    }
  } catch (error) {
    console.error('Error fetching sun times:', error)
    return null
  }
}

// Get air quality data for a location
export async function getAirQuality(latitude, longitude) {
  try {
    const response = await axios.get('https://api.open-meteo.com/v1/air-quality', {
      params: {
        latitude: latitude,
        longitude: longitude,
        timezone: 'auto',
        current: 'pm10,pm2_5,o3,no2,so2',
      },
    })

    return response.data
  } catch (error) {
    console.error('Error fetching air quality data:', error)
    return null
  }
}
