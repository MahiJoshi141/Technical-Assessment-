'use client'

import { getWeatherIcon } from '@/utils/weatherIcons'

export default function ForecastDisplay({ forecast }) {
  if (!forecast || !forecast.list) return null

  // Group forecast data by day (daily forecast)
  const dailyForecasts = {}

  forecast.list.forEach((item) => {
    const date = new Date(item.dt * 1000)
    const dateKey = date.toLocaleDateString()

    if (!dailyForecasts[dateKey]) {
      dailyForecasts[dateKey] = {
        date: date,
        temps: [],
        icon: item.weather[0].icon,
        description: item.weather[0].description,
        humidity: [],
        windSpeed: [],
      }
    }

    dailyForecasts[dateKey].temps.push(item.main.temp)
    dailyForecasts[dateKey].humidity.push(item.main.humidity)
    dailyForecasts[dateKey].windSpeed.push(item.wind.speed)
  })

  // Get first 5 days
  const forecastDays = Object.values(dailyForecasts).slice(0, 5)

  return (
    <div className="forecast-container">
      <h3 className="forecast-title">5-Day Forecast</h3>
      <div className="forecast-grid">
        {forecastDays.map((day, index) => {
          const maxTemp = Math.round(Math.max(...day.temps))
          const minTemp = Math.round(Math.min(...day.temps))
          const avgHumidity = Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length)
          const avgWindSpeed = (
            (day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length) * 3.6
          ).toFixed(1)

          return (
            <div key={index} className="forecast-item">
              <div className="forecast-date">
                {day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
              <div className="forecast-icon">
                {getWeatherIcon(day.description.charAt(0).toUpperCase() + day.description.slice(1), day.icon)}
              </div>
              <div className="forecast-temp">
                <div className="temp-max">{maxTemp}°C</div>
                <div className="temp-min">{minTemp}°C</div>
              </div>
              <div className="forecast-description">{day.description}</div>
              <div className="forecast-details">
                <div>💧 {avgHumidity}%</div>
                <div>💨 {avgWindSpeed} km/h</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
