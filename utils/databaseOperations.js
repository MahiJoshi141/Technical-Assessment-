'use client'

import { supabase } from './supabaseClient'

// CREATE - Store weather data with date range
export async function storeWeatherRecord(data) {
  try {
    const { data: result, error } = await supabase
      .from('weather_records')
      .insert([
        {
          location: data.location,
          latitude: data.latitude,
          longitude: data.longitude,
          temperature: data.temperature,
          feels_like: data.feels_like,
          description: data.description,
          humidity: data.humidity,
          wind_speed: data.wind_speed,
          pressure: data.pressure,
          visibility: data.visibility,
          cloud_cover: data.cloud_cover,
          sunrise: data.sunrise,
          sunset: data.sunset,
          date_from: data.date_from,
          date_to: data.date_to,
          date_recorded: new Date().toISOString(),
          icon: data.icon,
        },
      ])
      .select()

    if (error) {
      throw new Error(`Failed to store weather record: ${error.message}`)
    }

    return result
  } catch (error) {
    console.error('Error storing weather record:', error)
    throw error
  }
}

// READ - Get all weather records
export async function getWeatherRecords() {
  try {
    const { data, error } = await supabase
      .from('weather_records')
      .select('*')
      .order('date_recorded', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch weather records: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('Error fetching weather records:', error)
    throw error
  }
}

// READ - Get weather records by location
export async function getWeatherRecordsByLocation(location) {
  try {
    const { data, error } = await supabase
      .from('weather_records')
      .select('*')
      .ilike('location', `%${location}%`)
      .order('date_recorded', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch weather records: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('Error fetching weather records:', error)
    throw error
  }
}

// READ - Get weather records by date range
export async function getWeatherRecordsByDateRange(startDate, endDate) {
  try {
    const { data, error } = await supabase
      .from('weather_records')
      .select('*')
      .gte('date_recorded', startDate)
      .lte('date_recorded', endDate)
      .order('date_recorded', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch weather records: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('Error fetching weather records:', error)
    throw error
  }
}

// UPDATE - Update weather record
export async function updateWeatherRecord(id, updates) {
  try {
    const { data, error } = await supabase
      .from('weather_records')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      throw new Error(`Failed to update weather record: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('Error updating weather record:', error)
    throw error
  }
}

// DELETE - Delete weather record
export async function deleteWeatherRecord(id) {
  try {
    const { error } = await supabase
      .from('weather_records')
      .delete()
      .eq('id', id)

    if (error) {
      throw new Error(`Failed to delete weather record: ${error.message}`)
    }

    return true
  } catch (error) {
    console.error('Error deleting weather record:', error)
    throw error
  }
}

// GET single record by ID
export async function getWeatherRecordById(id) {
  try {
    const { data, error } = await supabase
      .from('weather_records')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      throw new Error(`Failed to fetch weather record: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('Error fetching weather record:', error)
    throw error
  }
}
