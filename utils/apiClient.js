import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials missing. Check .env.local');
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '');

export const weatherAPI = {
  createWeatherRecord: async (data) => {
    const { weather, dateRange, notes, currentLocation } = data;
    
    const record = {
      location: currentLocation || weather.name,
      latitude: weather.coord.lat,
      longitude: weather.coord.lon,
      temperature: weather.main.temp,
      feels_like: weather.main.feels_like,
      description: weather.weather[0]?.description,
      humidity: weather.main.humidity,
      wind_speed: weather.wind.speed,
      pressure: weather.main.pressure,
      visibility: weather.visibility,
      cloud_cover: weather.clouds.all,
      sunrise: weather.sys.sunrise,
      sunset: weather.sys.sunset,
      date_from: dateRange.startDate || null,
      date_to: dateRange.endDate || null,
      icon: weather.weather[0]?.icon,
      notes: notes || null
    };

    const { data: result, error } = await supabase
      .from('weather_records')
      .insert([record])
      .select();

    if (error) throw new Error(error.message);
    return result[0];
  },

  getAllRecords: async (params = {}) => {
    let query = supabase.from('weather_records').select('*').order('date_recorded', { ascending: false });
    
    if (params.location) {
      query = query.ilike('location', `%${params.location}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
  },

  getRecord: async (id) => {
    const { data, error } = await supabase
      .from('weather_records')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  },

  updateRecord: async (id, updates) => {
    const { data, error } = await supabase
      .from('weather_records')
      .update(updates)
      .eq('id', id)
      .select();
      
    if (error) throw new Error(error.message);
    return data[0];
  },

  deleteRecord: async (id) => {
    const { data, error } = await supabase
      .from('weather_records')
      .delete()
      .eq('id', id);
      
    if (error) throw new Error(error.message);
    return data;
  },

  deleteMultiple: async (ids) => {
    const { data, error } = await supabase
      .from('weather_records')
      .delete()
      .in('id', ids);
      
    if (error) throw new Error(error.message);
    return data;
  },

  getStatistics: async (location) => {
    const records = await weatherAPI.getAllRecords(location ? { location } : {});
    
    if (!records.length) return null;

    const stats = {
      totalRecords: records.length,
      temperature: {
        average: (records.reduce((acc, r) => acc + (r.temperature || 0), 0) / records.length).toFixed(1),
        min: Math.min(...records.map(r => r.temperature || 0)),
        max: Math.max(...records.map(r => r.temperature || 0))
      },
      humidity: {
        average: Math.round(records.reduce((acc, r) => acc + (r.humidity || 0), 0) / records.length),
        min: Math.min(...records.map(r => r.humidity || 0)),
        max: Math.max(...records.map(r => r.humidity || 0))
      },
      windSpeed: {
        average: (records.reduce((acc, r) => acc + (r.wind_speed || 0), 0) / records.length).toFixed(1),
        min: Math.min(...records.map(r => r.wind_speed || 0)).toFixed(1),
        max: Math.max(...records.map(r => r.wind_speed || 0)).toFixed(1)
      },
      locations: [...new Set(records.map(r => r.location))]
    };
    return stats;
  },

  exportData: async (format, location) => {
    const records = await weatherAPI.getAllRecords(location ? { location } : {});
    
    if (format === 'json') {
      return JSON.stringify(records, null, 2);
    } else if (format === 'csv') {
      const headers = ['id', 'location', 'temperature', 'description', 'humidity', 'wind_speed', 'date_recorded'];
      const rows = records.map(r => [
        r.id, 
        `"${r.location}"`, 
        r.temperature, 
        `"${r.description}"`, 
        r.humidity, 
        r.wind_speed, 
        r.date_recorded
      ].join(','));
      return [headers.join(','), ...rows].join('\n');
    }
    
    return JSON.stringify(records, null, 2);
  }
};

export default weatherAPI;
