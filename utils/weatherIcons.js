export function getWeatherIcon(description, iconCode) {
  const desc = description.toLowerCase()

  if (desc.includes('clear') || desc.includes('sunny')) return '☀️'
  if (desc.includes('cloud')) return '☁️'
  if (desc.includes('overcast')) return '🌥️'
  if (desc.includes('rain') || desc.includes('drizzle')) return '🌧️'
  if (desc.includes('thunderstorm')) return '⛈️'
  if (desc.includes('snow')) return '❄️'
  if (desc.includes('mist') || desc.includes('fog')) return '🌫️'

  // Fallback based on icon code
  if (iconCode.includes('01')) return '☀️'
  if (iconCode.includes('02')) return '🌤️'
  if (iconCode.includes('03') || iconCode.includes('04')) return '☁️'
  if (iconCode.includes('09') || iconCode.includes('10')) return '🌧️'
  if (iconCode.includes('11')) return '⛈️'
  if (iconCode.includes('13')) return '❄️'
  if (iconCode.includes('50')) return '🌫️'

  return '🌤️'
}
