'use client'

import { useState } from 'react'
import Link from 'next/link'
import LocationSearch from '@/components/LocationSearch'
import CurrentWeather from '@/components/CurrentWeather'
import ForecastDisplay from '@/components/ForecastDisplay'
import ErrorMessage from '@/components/ErrorMessage'
import { fetchWeatherData, fetchForecastData } from '@/utils/weatherApi'
import { weatherAPI } from '@/utils/apiClient'

export default function Home() {
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentLocation, setCurrentLocation] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [dateRange, setDateRange] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [notes, setNotes] = useState('')

  const handleLocationSearch = async (location) => {
    setLoading(true)
    setError(null)
    setSaveSuccess(false)

    try {
      const weatherData = await fetchWeatherData(location)
      const forecastData = await fetchForecastData(weatherData.coord.lat, weatherData.coord.lon)
      setWeather(weatherData)
      setForecast(forecastData)
      setCurrentLocation(`${weatherData.name}, ${weatherData.sys.country}`)
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data. Please try again.')
      setWeather(null)
      setForecast(null)
    } finally {
      setLoading(false)
    }
  }

  const handleCurrentLocation = async () => {
    setLoading(true)
    setError(null)
    setSaveSuccess(false)

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject)
      })

      const { latitude, longitude } = position.coords
      const weatherData = await fetchWeatherData(`${latitude},${longitude}`)
      const forecastData = await fetchForecastData(latitude, longitude)

      setWeather(weatherData)
      setForecast(forecastData)
      setCurrentLocation(`${weatherData.name}, ${weatherData.sys.country}`)
    } catch (err) {
      if (err.code === 1) {
        setError('Location permission denied. Please enable location access in your browser.')
      } else if (err.code === 2) {
        setError('Unable to retrieve your location. Please try again.')
      } else {
        setError(err.message || 'Failed to fetch weather data. Please try again.')
      }
      setWeather(null)
      setForecast(null)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveToDatabase = async () => {
    if (!weather) {
      setError('Please fetch weather data first')
      return
    }

    setSaving(true)
    setError(null)

    try {
      await weatherAPI.createWeatherRecord({
        weather,
        dateRange,
        notes,
        currentLocation
      })
      setSaveSuccess(true)
      setNotes('')
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div className="header-brand">
          <h1>SkyTrack</h1>
          <p className="subtitle">Real-time weather data, forecasts & history — built by Mahi Joshi</p>
        </div>
        <nav className="nav-links">
          <Link href="/database" className="nav-link">
            <i className="fa-solid fa-database"></i> Weather Database
          </Link>
        </nav>
      </header>

      <main className="main">
        <LocationSearch onSearch={handleLocationSearch} onCurrentLocation={handleCurrentLocation} />

        {loading && (
          <div className="loading-state">
            <i className="fa-solid fa-spinner fa-spin"></i> Fetching weather data...
          </div>
        )}

        {error && <ErrorMessage message={error} />}

        {saveSuccess && (
          <div className="success-message">
            <i className="fa-solid fa-circle-check"></i> Weather record saved to database successfully!
          </div>
        )}

        {weather && !loading && (
          <>
            <CurrentWeather data={weather} location={currentLocation} />
            {forecast && <ForecastDisplay forecast={forecast} />}

            <div className="save-section">
              <h3><i className="fa-solid fa-floppy-disk"></i> Save to Database</h3>
              <p className="save-desc">Store this weather record with a date range and optional notes for future reference.</p>
              <div className="save-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="startDate">Start Date</label>
                    <input
                      type="date"
                      id="startDate"
                      value={dateRange.startDate}
                      onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="endDate">End Date</label>
                    <input
                      type="date"
                      id="endDate"
                      value={dateRange.endDate}
                      onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="notes">Notes (optional)</label>
                  <textarea
                    id="notes"
                    placeholder="e.g. Planning a trip to this location, checking conditions..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows="3"
                  />
                </div>
                <button
                  onClick={handleSaveToDatabase}
                  disabled={saving}
                  className="btn-save"
                >
                  {saving ? <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</> : <><i className="fa-solid fa-floppy-disk"></i> Save Record</>}
                </button>
              </div>
            </div>
          </>
        )}

        {!weather && !loading && !error && (
          <div className="empty-state">
            <div className="empty-icon"><i className="fa-solid fa-cloud-sun"></i></div>
            <h2>Where are you headed?</h2>
            <p>Search any city, zip code, landmark, or GPS coordinates to get live weather conditions and a 5-day forecast.</p>
            <div className="empty-tips">
              <div className="tip"><i className="fa-solid fa-map-pin"></i> Try "New York" or "10001"</div>
              <div className="tip"><i className="fa-solid fa-location-crosshairs"></i> Use your current location</div>
              <div className="tip"><i className="fa-solid fa-earth-americas"></i> Try coordinates like "40.71,-74.00"</div>
            </div>
          </div>
        )}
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
