const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org'

// Map common country names to their capitals so "India" → "New Delhi,IN" etc.
const COUNTRY_TO_CAPITAL = {
  'india': 'New Delhi,IN',
  'usa': 'New York,US',
  'united states': 'New York,US',
  'america': 'New York,US',
  'uk': 'London,GB',
  'united kingdom': 'London,GB',
  'england': 'London,GB',
  'britain': 'London,GB',
  'australia': 'Canberra,AU',
  'canada': 'Ottawa,CA',
  'china': 'Beijing,CN',
  'japan': 'Tokyo,JP',
  'germany': 'Berlin,DE',
  'france': 'Paris,FR',
  'italy': 'Rome,IT',
  'spain': 'Madrid,ES',
  'russia': 'Moscow,RU',
  'brazil': 'Brasilia,BR',
  'mexico': 'Mexico City,MX',
  'pakistan': 'Islamabad,PK',
  'bangladesh': 'Dhaka,BD',
  'indonesia': 'Jakarta,ID',
  'nigeria': 'Abuja,NG',
  'egypt': 'Cairo,EG',
  'south africa': 'Johannesburg,ZA',
  'argentina': 'Buenos Aires,AR',
  'saudi arabia': 'Riyadh,SA',
  'uae': 'Dubai,AE',
  'united arab emirates': 'Dubai,AE',
  'turkey': 'Ankara,TR',
  'netherlands': 'Amsterdam,NL',
  'sweden': 'Stockholm,SE',
  'norway': 'Oslo,NO',
  'denmark': 'Copenhagen,DK',
  'finland': 'Helsinki,FI',
  'switzerland': 'Bern,CH',
  'austria': 'Vienna,AT',
  'poland': 'Warsaw,PL',
  'portugal': 'Lisbon,PT',
  'greece': 'Athens,GR',
  'new zealand': 'Auckland,NZ',
  'south korea': 'Seoul,KR',
  'korea': 'Seoul,KR',
  'thailand': 'Bangkok,TH',
  'vietnam': 'Hanoi,VN',
  'malaysia': 'Kuala Lumpur,MY',
  'singapore': 'Singapore,SG',
  'philippines': 'Manila,PH',
  'kenya': 'Nairobi,KE',
  'ghana': 'Accra,GH',
  'ethiopia': 'Addis Ababa,ET',
  'iran': 'Tehran,IR',
  'iraq': 'Baghdad,IQ',
  'israel': 'Jerusalem,IL',
  'ukraine': 'Kyiv,UA',
  'belgium': 'Brussels,BE',
  'colombia': 'Bogota,CO',
  'chile': 'Santiago,CL',
  'peru': 'Lima,PE',
}

function resolveLocation(input) {
  const lower = input.trim().toLowerCase()
  return COUNTRY_TO_CAPITAL[lower] || input.trim()
}

export async function fetchWeatherData(location) {
  if (!API_KEY) {
    throw new Error(
      'API key not configured. Please set NEXT_PUBLIC_WEATHER_API_KEY in .env.local with your OpenWeatherMap API key.'
    )
  }

  const isCountry = !!COUNTRY_TO_CAPITAL[location.trim().toLowerCase()]
  const resolved = resolveLocation(location)

  try {
    let url

    if (!isCountry && resolved.includes(',')) {
      // Could be coordinates like "40.71,-74.00"
      const parts = resolved.split(',').map(c => c.trim())
      if (!isNaN(parts[0]) && !isNaN(parts[1])) {
        url = `${BASE_URL}/data/2.5/weather?lat=${parts[0]}&lon=${parts[1]}&appid=${API_KEY}&units=metric`
      } else {
        url = `${BASE_URL}/data/2.5/weather?q=${encodeURIComponent(resolved)}&appid=${API_KEY}&units=metric`
      }
    } else {
      url = `${BASE_URL}/data/2.5/weather?q=${encodeURIComponent(resolved)}&appid=${API_KEY}&units=metric`
    }

    const response = await fetch(url)

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Location not found. Please check the city name or zip code.')
      } else if (response.status === 401) {
        throw new Error('Invalid API key. Please check your OpenWeatherMap API key.')
      } else {
        throw new Error(`Failed to fetch weather data (${response.status})`)
      }
    }

    return await response.json()
  } catch (error) {
    if (error.message.includes('Location not found') || error.message.includes('Invalid API')) {
      throw error
    }
    throw new Error(`Unable to connect to weather service. Please try again later.`)
  }
}

export async function fetchForecastData(latitude, longitude) {
  if (!API_KEY) {
    throw new Error('API key not configured.')
  }

  try {
    const response = await fetch(
      `${BASE_URL}/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch forecast data (${response.status})`)
    }

    return await response.json()
  } catch (error) {
    throw new Error(`Unable to fetch forecast data. Please try again later.`)
  }
}
