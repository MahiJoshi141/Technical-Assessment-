'use client'

import { useState } from 'react'

export default function LocationSearch({ onSearch, onCurrentLocation }) {
  const [searchInput, setSearchInput] = useState('')
  const [searchType, setSearchType] = useState('city')

  const placeholders = {
    city: 'Enter city name (e.g., New York, London)',
    zip: 'Enter zip / postal code (e.g., 10001, SW1A 1AA)',
    coordinates: 'Enter coordinates (e.g., 40.7128, -74.0060)',
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchInput.trim()) {
      onSearch(searchInput.trim())
      setSearchInput('')
    }
  }

  return (
    <div className="search-container">
      <div className="search-type-tabs">
        {['city', 'zip', 'coordinates'].map((type) => (
          <button
            key={type}
            type="button"
            className={`tab-btn ${searchType === type ? 'tab-active' : ''}`}
            onClick={() => { setSearchType(type); setSearchInput('') }}
          >
            {type === 'city' && <><i className="fa-solid fa-city"></i> City</>}
            {type === 'zip' && <><i className="fa-solid fa-envelope"></i> Zip Code</>}
            {type === 'coordinates' && <><i className="fa-solid fa-crosshairs"></i> Coordinates</>}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <div className="input-group">
          <input
            type="text"
            placeholder={placeholders[searchType]}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            autoComplete="off"
          />
          <button type="submit" className="btn-search">
            <i className="fa-solid fa-magnifying-glass"></i> Search
          </button>
        </div>
      </form>

      <div className="location-divider"><span>or</span></div>

      <button type="button" onClick={onCurrentLocation} className="btn-geolocate">
        <i className="fa-solid fa-location-dot"></i> Use My Current Location
      </button>
    </div>
  )
}
