import React from 'react';
import {
  Wind,
  Droplets,
  Gauge,
  Sun,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown,
  Clock,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { UnitSystem, WeatherData } from '../types';
import { getWeatherInfo } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  weather: WeatherData;
  unitSystem: UnitSystem;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weather,
  unitSystem,
}) => {
  const current = weather.current;
  const info = getWeatherInfo(current.weather_code);
  const tempUnit = unitSystem === 'celsius' ? '°C' : '°F';
  const speedUnit = unitSystem === 'celsius' ? 'km/h' : 'mph';

  const todayMax = weather.daily.temperature_2m_max?.[0] ?? current.temperature_2m;
  const todayMin = weather.daily.temperature_2m_min?.[0] ?? current.temperature_2m;
  const todayUv = weather.daily.uv_index_max?.[0] ?? 0;
  const todayRainProb = weather.daily.precipitation_probability_max?.[0] ?? 0;

  const formatTime = (isoString?: string) => {
    if (!isoString) return '--:--';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return '--:--';
    }
  };

  const sunrise = formatTime(weather.daily.sunrise?.[0]);
  const sunset = formatTime(weather.daily.sunset?.[0]);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${info.bgGradient} bg-slate-900/90 border border-slate-700/80 p-6 sm:p-8 shadow-2xl transition-all duration-300`}
    >
      {/* Background Decorative Glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-sky-400 font-semibold text-sm">
            <MapPin className="w-4 h-4" />
            <span>
              {weather.locationName}
              {weather.country ? `, ${weather.country}` : ''}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
            {info.label}
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-md">{info.description}</p>
        </div>

        {/* Severe Alert Badge if applicable */}
        <div className="flex flex-col sm:items-end gap-2">
          {info.isSevere && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Severe Weather Alert</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/60 w-fit">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>Updated {weather.lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Main Temperature & Weather Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-4 my-2 border-y border-slate-800/80">
        {/* Left: Giant Temp Display */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="flex items-baseline">
            <span className="text-6xl sm:text-7xl font-black text-white tracking-tighter">
              {Math.round(current.temperature_2m)}
            </span>
            <span className="text-3xl sm:text-4xl font-bold text-sky-400 ml-1">{tempUnit}</span>
          </div>

          <div className="space-y-1.5 border-l-0 sm:border-l border-slate-700/60 sm:pl-6">
            <div className="text-sm text-slate-300 font-medium">
              Feels like{' '}
              <span className="font-bold text-white">
                {Math.round(current.apparent_temperature)}
                {tempUnit}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center text-emerald-400">
                <ArrowUp className="w-3.5 h-3.5 mr-0.5" />
                Max: {Math.round(todayMax)}
                {tempUnit}
              </span>
              <span className="flex items-center text-cyan-400">
                <ArrowDown className="w-3.5 h-3.5 mr-0.5" />
                Min: {Math.round(todayMin)}
                {tempUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Weather Icon Illustration */}
        <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
          <div className="relative p-6 rounded-3xl bg-slate-800/40 border border-slate-700/40 backdrop-blur-md flex items-center justify-center shadow-xl group">
            <WeatherIcon
              name={info.iconName}
              className="w-20 h-20 sm:w-24 sm:h-24 text-sky-400 drop-shadow-[0_10px_10px_rgba(56,189,248,0.3)] transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        </div>
      </div>

      {/* Grid Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mt-6">
        {/* Wind */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Wind</span>
            <Wind className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-2">
            <div className="text-lg font-bold text-white">
              {Math.round(current.wind_speed_10m)}{' '}
              <span className="text-xs font-normal text-slate-400">{speedUnit}</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Dir: {Math.round(current.wind_direction_10m)}°
            </div>
          </div>
        </div>

        {/* Humidity */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Humidity</span>
            <Droplets className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-2">
            <div className="text-lg font-bold text-white">
              {current.relative_humidity_2m}%
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {current.relative_humidity_2m > 70
                ? 'High humidity'
                : current.relative_humidity_2m < 30
                ? 'Dry air'
                : 'Comfortable'}
            </div>
          </div>
        </div>

        {/* Pressure */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pressure</span>
            <Gauge className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2">
            <div className="text-lg font-bold text-white">
              {Math.round(current.surface_pressure)}{' '}
              <span className="text-xs font-normal text-slate-400">hPa</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Barometric</div>
          </div>
        </div>

        {/* UV Index */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>UV Index</span>
            <Sun className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-lg font-bold text-white">
              {todayUv.toFixed(1)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {todayUv >= 8 ? 'Very High' : todayUv >= 6 ? 'High' : todayUv >= 3 ? 'Moderate' : 'Low'}
            </div>
          </div>
        </div>

        {/* Rain Probability */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Precipitation</span>
            <Droplets className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2">
            <div className="text-lg font-bold text-white">{todayRainProb}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Max today</div>
          </div>
        </div>

        {/* Sunrise & Sunset */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Sun Hours</span>
            <Sunrise className="w-4 h-4 text-amber-300" />
          </div>
          <div className="mt-1 space-y-0.5 text-xs text-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Sunrise className="w-3 h-3 text-amber-400" /> Rise:
              </span>
              <span className="font-semibold">{sunrise}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Sunset className="w-3 h-3 text-orange-400" /> Set:
              </span>
              <span className="font-semibold">{sunset}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
