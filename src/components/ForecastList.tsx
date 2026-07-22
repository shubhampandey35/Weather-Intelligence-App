import React from 'react';
import { Calendar, Umbrella, SunMedium, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { UnitSystem, WeatherData } from '../types';
import { getWeatherInfo } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastListProps {
  weather: WeatherData;
  unitSystem: UnitSystem;
}

export const ForecastList: React.FC<ForecastListProps> = ({ weather, unitSystem }) => {
  const daily = weather.daily;
  if (!daily || !daily.time || daily.time.length === 0) return null;

  const tempUnit = unitSystem === 'celsius' ? '°C' : '°F';

  // Overall min and max across 7 days for range calculation
  const allMaxs = daily.temperature_2m_max || [];
  const allMins = daily.temperature_2m_min || [];
  const globalMax = Math.max(...allMaxs, 1);
  const globalMin = Math.min(...allMins, 0);
  const rangeSpan = Math.max(globalMax - globalMin, 1);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-sky-400" />
          <h3 className="text-xl font-bold text-white tracking-tight">7-Day Weather Forecast</h3>
        </div>
        <span className="text-xs text-slate-400 font-medium bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
          Weekly Outlook
        </span>
      </div>

      <div className="space-y-3">
        {daily.time.slice(0, 7).map((timeStr, idx) => {
          const dateObj = new Date(timeStr + 'T00:00:00');
          const isToday = idx === 0;

          const dayName = isToday
            ? 'Today'
            : dateObj.toLocaleDateString([], { weekday: 'short' });

          const formattedDate = dateObj.toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
          });

          const code = daily.weather_code[idx] ?? 0;
          const maxTemp = daily.temperature_2m_max[idx] ?? 0;
          const minTemp = daily.temperature_2m_min[idx] ?? 0;
          const rainProb = daily.precipitation_probability_max?.[idx] ?? 0;
          const uvMax = daily.uv_index_max?.[idx] ?? 0;
          const info = getWeatherInfo(code);

          // Bar calculation relative position %
          const leftPercent = Math.max(
            0,
            Math.min(100, ((minTemp - globalMin) / rangeSpan) * 100)
          );
          const rightPercent = Math.max(
            0,
            Math.min(100, ((globalMax - maxTemp) / rangeSpan) * 100)
          );
          const barWidthPercent = Math.max(5, 100 - leftPercent - rightPercent);

          return (
            <div
              key={timeStr}
              className={`group p-4 rounded-2xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isToday
                  ? 'bg-gradient-to-r from-sky-950/40 via-slate-900 to-slate-900 border-sky-500/40 shadow-lg shadow-sky-900/10'
                  : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              {/* Day & Date info */}
              <div className="flex items-center gap-4 min-w-[150px]">
                <div className="w-12 text-left">
                  <span
                    className={`block font-bold text-base ${
                      isToday ? 'text-sky-400' : 'text-slate-100'
                    }`}
                  >
                    {dayName}
                  </span>
                  <span className="text-xs text-slate-400">{formattedDate}</span>
                </div>

                <div className="p-2 rounded-xl bg-slate-800 border border-slate-700/60 text-sky-400 group-hover:scale-105 transition-transform">
                  <WeatherIcon name={info.iconName} className="w-6 h-6" />
                </div>
              </div>

              {/* Condition Label & Rain Badge */}
              <div className="flex items-center justify-between md:justify-start gap-4 flex-1">
                <div className="flex-1 min-w-[130px]">
                  <span className="text-sm font-semibold text-slate-200 block truncate">
                    {info.label}
                  </span>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                    {rainProb > 0 && (
                      <span className="flex items-center gap-1 text-sky-400 font-medium">
                        <Umbrella className="w-3 h-3" />
                        {rainProb}% rain
                      </span>
                    )}
                    {uvMax >= 3 && (
                      <span className="flex items-center gap-1 text-amber-400 font-medium">
                        <SunMedium className="w-3 h-3" />
                        UV {uvMax.toFixed(0)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Temperature Range Bar & Values */}
              <div className="flex items-center gap-3 min-w-[200px] sm:min-w-[240px]">
                <span className="text-sm font-bold text-slate-300 w-10 text-right">
                  {Math.round(minTemp)}{tempUnit}
                </span>

                {/* Progress bar representing range */}
                <div className="flex-1 h-2 rounded-full bg-slate-800 relative overflow-hidden border border-slate-700/50">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-teal-400 via-sky-400 to-amber-400"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${barWidthPercent}%`,
                    }}
                  />
                </div>

                <span className="text-sm font-bold text-white w-10">
                  {Math.round(maxTemp)}{tempUnit}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
