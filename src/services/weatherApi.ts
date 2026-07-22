import { GeoLocation, UnitSystem, WeatherData } from '../types';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export class WeatherApiError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

export async function searchCities(query: string): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) {
    return [];
  }

  try {
    const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=8&language=en&format=json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new WeatherApiError(`Geocoding server responded with status ${response.status}`);
    }

    const data = await response.json();

    if (!data.results || !Array.isArray(data.results) || data.results.length === 0) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country,
      country_code: item.country_code,
      admin1: item.admin1,
      elevation: item.elevation,
      timezone: item.timezone,
      population: item.population,
    }));
  } catch (error: any) {
    if (error instanceof WeatherApiError) {
      throw error;
    }
    throw new WeatherApiError(
      'Unable to connect to city search service. Please check your network connection.',
      'NETWORK_ERROR'
    );
  }
}

export async function fetchWeatherData(
  location: GeoLocation,
  unitSystem: UnitSystem = 'celsius'
): Promise<WeatherData> {
  try {
    const tempUnitParam = unitSystem === 'fahrenheit' ? '&temperature_unit=fahrenheit' : '';
    const windSpeedUnitParam = unitSystem === 'fahrenheit' ? '&wind_speed_unit=mph' : '&wind_speed_unit=kmh';

    const url = `${FORECAST_BASE_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max&timezone=auto${tempUnitParam}${windSpeedUnitParam}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new WeatherApiError(`Weather data server returned error status ${response.status}`);
    }

    const data = await response.json();

    if (!data || !data.current || !data.daily) {
      throw new WeatherApiError('Incomplete weather data returned from server');
    }

    const now = new Date();
    const formattedTimestamp = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    return {
      latitude: data.latitude,
      longitude: data.longitude,
      timezone: data.timezone,
      elevation: data.elevation,
      current: data.current,
      hourly: data.hourly,
      daily: data.daily,
      locationName: location.name,
      country: location.country,
      admin1: location.admin1,
      lastUpdated: formattedTimestamp,
    };
  } catch (error: any) {
    if (error instanceof WeatherApiError) {
      throw error;
    }
    throw new WeatherApiError(
      'Failed to load weather forecast. Please retry or pick a different location.',
      'NETWORK_ERROR'
    );
  }
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<GeoLocation> {
  try {
    // Reverse lookup using BigDataCloud free API or Open-Meteo nearest city if available
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      const city = data.city || data.locality || data.principalSubdivision || 'Current Location';
      const country = data.countryName || '';
      const admin1 = data.principalSubdivision || '';

      return {
        id: Math.floor(Math.random() * 1000000),
        name: city,
        latitude,
        longitude,
        country,
        admin1,
      };
    }
  } catch (e) {
    // Fallback if reverse geocode fails
  }

  return {
    id: 999999,
    name: 'Current Location',
    latitude,
    longitude,
  };
}
