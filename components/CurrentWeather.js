'use client'

import { getWeatherIcon } from '@/utils/weatherIcons'

export default function CurrentWeather({ data, location }) {
  if (!data) return null

  const temp = Math.round(data.main.temp)
  const feelsLike = Math.round(data.main.feels_like)

  return (
    <div className="weather-card">
      <div className="weather-header">
        <h2 className="location-name">{location || `${data.name}, ${data.sys.country}`}</h2>
      </div>

      <div className="weather-main">
        <div className="weather-icon">{getWeatherIcon(data.weather[0].main, data.weather[0].icon)}</div>
        <div className="temperature-section">
          <div className="current-temp">{temp}°C</div>
          <div className="weather-description">{data.weather[0].description}</div>
          <div className="feels-like">Feels like {feelsLike}°C</div>
        </div>
      </div>

      <div className="weather-details">
        <div className="detail-item">
          <div className="detail-label">Humidity</div>
          <div className="detail-value">{data.main.humidity}%</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">Wind Speed</div>
          <div className="detail-value">{(data.wind.speed * 3.6).toFixed(1)} km/h</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">Pressure</div>
          <div className="detail-value">{data.main.pressure} mb</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">Visibility</div>
          <div className="detail-value">{(data.visibility / 1000).toFixed(1)} km</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">UV Index</div>
          <div className="detail-value">{data.clouds?.all || 0}%</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">Sunrise</div>
          <div className="detail-value">{new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">Sunset</div>
          <div className="detail-value">{new Date(data.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <div className="detail-item">
          <div className="detail-label">Cloud Cover</div>
          <div className="detail-value">{data.clouds.all}%</div>
        </div>
      </div>
    </div>
  )
}
