'use client'

import { useState } from 'react'
import { getYouTubeVideos, getGoogleMapsData } from '@/utils/apiIntegrations'

export default function APIIntegrations({ location, latitude, longitude }) {
  const [youtubeUrl, setYoutubeUrl] = useState(null)
  const [mapsData, setMapsData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState(null)

  if (!location) {
    return <div className="api-integrations">Search for a location to see integrations</div>
  }

  const handleYouTube = async () => {
    try {
      setLoading(true)
      const data = await getYouTubeVideos(location)
      setYoutubeUrl(data)
      setActiveTab('youtube')
    } catch (err) {
      console.error('Error fetching YouTube:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleMaps = async () => {
    try {
      setLoading(true)
      const data = await getGoogleMapsData(latitude, longitude, location)
      setMapsData(data)
      setActiveTab('maps')
    } catch (err) {
      console.error('Error fetching Google Maps:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="api-integrations">
      <h3>🔗 API Integrations</h3>

      <div className="integration-buttons">
        <button className="integration-btn youtube-btn" onClick={handleYouTube}>
          ▶️ YouTube Videos
        </button>
        <button className="integration-btn maps-btn" onClick={handleGoogleMaps}>
          🗺️ Google Maps
        </button>
      </div>

      {loading && <div className="loading">Loading...</div>}

      {activeTab === 'youtube' && youtubeUrl && (
        <div className="integration-content">
          <h4>YouTube Videos for {location}</h4>
          <div className="youtube-info">
            <p>
              Find travel guides and weather-related videos about <strong>{location}</strong>
            </p>
            <a href={youtubeUrl.searchUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              🔍 Search YouTube
            </a>
            <p className="integration-note">{youtubeUrl.note}</p>
          </div>
        </div>
      )}

      {activeTab === 'maps' && mapsData && (
        <div className="integration-content">
          <h4>Google Maps for {mapsData.locationName}</h4>
          <div className="maps-info">
            <p>
              Coordinates: <strong>{mapsData.latitude.toFixed(4)}, {mapsData.longitude.toFixed(4)}</strong>
            </p>
            <div className="maps-links">
              <a href={mapsData.embedUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                📍 View on Maps
              </a>
              <a href={mapsData.searchUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                🔍 Search on Google Maps
              </a>
            </div>
            <p className="integration-note">{mapsData.note}</p>
          </div>
        </div>
      )}
    </div>
  )
}
