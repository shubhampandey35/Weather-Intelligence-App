import React from 'react';
import { Clock, Umbrella } from 'lucide-react';
import { UnitSystem, WeatherData } from '../types';
import { getWeatherInfo } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastCardProps {
  weather: WeatherData;
  unitSystem: UnitSystem;
}

export const HourlyForecastCard: React.FC<HourlyForecastCardProps> = ({
  weather,
  unitSystem,
}) => {
  const hourly = weather.hourly;
  if (!hourly || !hourly.time || hourly.time.length === 0) return null;

  const tempUnit = unitSystem === 'celsius' ? '°C' : '°F';
  const now = new Date();

  // Find index closest to now
  let startIndex = 0;
  for (let i = 0; i < hourly.time.length; i++) {
    const itemTime = new Date(hourly.time[i]);
    if (itemTime >= now) {
      startIndex = Math.max(0, i - 1);
      break;
    }
  }

  // Display next 24 hours
  const hourlySlice = hourly.time.slice(startIndex, startIndex + 24).map((timeStr, idx) => {
    const realIdx = startIndex + idx;
    const dateObj = new Date(timeStr);
    const isNow = idx === 0 || Math.abs(dateObj.getTime() - now.getTime()) < 30 * 60 * 1000;
    const timeLabel = isNow
      ? 'Now'
      : dateObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });

    const code = hourly.weather_code[realIdx] ?? 0;
    const temp = hourly.temperature_2m[realIdx] ?? 0;
    const rainProb = hourly.precipitation_probability[realIdx] ?? 0;
    const info = getWeatherInfo(code);

    return {
      timeLabel,
      temp,
      rainProb,
      info,
      isNow,
      rawTime: dateObj,
    };
  });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-sky-400" />
          <h3 className="text-lg font-bold text-white tracking-tight">Hourly Forecast</h3>
        </div>
        <span className="text-xs text-slate-400">Next 24 Hours</span>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth">
        {hourlySlice.map((hour, idx) => (
          <div
            key={idx}
            className={`shrink-0 w-24 p-3 rounded-2xl flex flex-col items-center justify-between border transition-all duration-200 ${
              hour.isNow
                ? 'bg-sky-500/15 border-sky-500/50 shadow-lg shadow-sky-500/10'
                : 'bg-slate-800/60 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
            }`}
          >
            <span
              className={`text-xs font-semibold ${
                hour.isNow ? 'text-sky-300' : 'text-slate-400'
              }`}
            >
              {hour.timeLabel}
            </span>

            <div className="my-2 text-sky-400">
              <WeatherIcon name={hour.info.iconName} className="w-7 h-7" />
            </div>

            <span className="text-base font-bold text-white">
              {Math.round(hour.temp)}
              {tempUnit}
            </span>

            {/* Rain Probability Badge */}
            <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold">
              {hour.rainProb > 10 ? (
                <span className="text-sky-400 flex items-center gap-0.5">
                  <Umbrella className="w-3 h-3" />
                  {hour.rainProb}%
                </span>
              ) : (
                <span className="text-slate-500 opacity-60">0%</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
