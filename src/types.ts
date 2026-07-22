export type UnitSystem = 'celsius' | 'fahrenheit';

export interface GeoLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeather {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  surface_pressure: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
}

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  precipitation_probability: number[];
  weather_code: number[];
  wind_speed_10m: number[];
  uv_index: number[];
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  sunrise: string[];
  sunset: string[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
  uv_index_max: number[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
  locationName: string;
  country?: string;
  admin1?: string;
  lastUpdated: string;
}

export interface WeatherConditionInfo {
  code: number;
  label: string;
  description: string;
  iconName: string; // Lucide icon name
  bgGradient: string;
  cardTheme: string;
  isSevere?: boolean;
}

export type RecommendationCategory = 'outdoor' | 'attire' | 'health' | 'commute' | 'general';

export interface PlanningRecommendation {
  id: string;
  category: RecommendationCategory;
  title: string;
  description: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  icon: string;
  tag: string;
}
