import React, { useState } from 'react';
import { TrendingUp, Calendar, Clock, Umbrella, Wind, Info } from 'lucide-react';
import { UnitSystem, WeatherData } from '../types';
import { getWeatherInfo } from '../utils/weatherCodes';

interface WeatherChartProps {
  weather: WeatherData;
  unitSystem: UnitSystem;
}

export const WeatherChart: React.FC<WeatherChartProps> = ({ weather, unitSystem }) => {
  const [viewMode, setViewMode] = useState<'7day' | 'hourly'>('7day');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const daily = weather.daily;
  const hourly = weather.hourly;
  const tempUnit = unitSystem === 'celsius' ? '°C' : '°F';

  if (!daily || !daily.time || daily.time.length === 0) return null;

  // Prepare datasets
  let points: Array<{
    label: string;
    subLabel: string;
    highTemp: number;
    lowTemp?: number;
    rainProb: number;
    windSpeed: number;
    code: number;
  }> = [];

  if (viewMode === '7day') {
    points = daily.time.slice(0, 7).map((timeStr, idx) => {
      const dateObj = new Date(timeStr + 'T00:00:00');
      const dayName = idx === 0 ? 'Today' : dateObj.toLocaleDateString([], { weekday: 'short' });
      const dateLabel = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });

      return {
        label: dayName,
        subLabel: dateLabel,
        highTemp: Math.round(daily.temperature_2m_max[idx] ?? 0),
        lowTemp: Math.round(daily.temperature_2m_min[idx] ?? 0),
        rainProb: daily.precipitation_probability_max?.[idx] ?? 0,
        windSpeed: Math.round(daily.wind_speed_10m_max?.[idx] ?? 0),
        code: daily.weather_code[idx] ?? 0,
      };
    });
  } else {
    // 24h hourly points sampled every 2 hours for clean chart layout
    const now = new Date();
    let startIdx = 0;
    for (let i = 0; i < (hourly?.time?.length || 0); i++) {
      if (new Date(hourly.time[i]) >= now) {
        startIdx = Math.max(0, i - 1);
        break;
      }
    }

    const hourlySlice = (hourly?.time || []).slice(startIdx, startIdx + 24);
    points = hourlySlice
      .filter((_, idx) => idx % 2 === 0) // sample every 2 hours (12 data points)
      .map((timeStr, idx) => {
        const dateObj = new Date(timeStr);
        const realIdx = startIdx + idx * 2;
        const hourLabel = dateObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });

        return {
          label: hourLabel,
          subLabel: dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' }),
          highTemp: Math.round(hourly?.temperature_2m[realIdx] ?? 0),
          rainProb: hourly?.precipitation_probability[realIdx] ?? 0,
          windSpeed: Math.round(hourly?.wind_speed_10m[realIdx] ?? 0),
          code: hourly?.weather_code[realIdx] ?? 0,
        };
      });
  }

  // Calculate SVG Dimensions & Scales
  const width = 700;
  const height = 240;
  const paddingX = 50;
  const paddingTop = 45;
  const paddingBottom = 45;

  const allHighs = points.map((p) => p.highTemp);
  const allLows = points.map((p) => (p.lowTemp !== undefined ? p.lowTemp : p.highTemp));
  const minVal = Math.min(...allLows) - 3;
  const maxVal = Math.max(...allHighs) + 4;
  const valRange = Math.max(maxVal - minVal, 1);

  const getX = (index: number) => {
    if (points.length <= 1) return width / 2;
    return paddingX + (index / (points.length - 1)) * (width - 2 * paddingX);
  };

  const getY = (val: number) => {
    const usableHeight = height - paddingTop - paddingBottom;
    return height - paddingBottom - ((val - minVal) / valRange) * usableHeight;
  };

  // Build SVG path strings
  const highCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.highTemp) }));
  const lowCoords = points.map((p, i) => ({
    x: getX(i),
    y: getY(p.lowTemp !== undefined ? p.lowTemp : p.highTemp),
  }));

  // Cubic Bezier curve generator
  const createSmoothPath = (coords: Array<{ x: number; y: number }>) => {
    if (coords.length === 0) return '';
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i === 0 ? i : i - 1];
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const highPathD = createSmoothPath(highCoords);
  const lowPathD = createSmoothPath(lowCoords);

  // Gradient area path
  const highAreaD = `${highPathD} L ${highCoords[highCoords.length - 1].x} ${
    height - paddingBottom
  } L ${highCoords[0].x} ${height - paddingBottom} Z`;

  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;
  const hoveredInfo = hoveredPoint ? getWeatherInfo(hoveredPoint.code) : null;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sky-400" />
            <h3 className="text-xl font-bold text-white tracking-tight">Temperature Trend</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Interactive trajectory visualization over time
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-slate-800 p-1 rounded-2xl border border-slate-700/80">
          <button
            onClick={() => {
              setViewMode('7day');
              setHoveredIndex(null);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              viewMode === '7day'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>7-Day Trend</span>
          </button>
          <button
            onClick={() => {
              setViewMode('hourly');
              setHoveredIndex(null);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              viewMode === 'hourly'
                ? 'bg-sky-500 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>24-Hour Trend</span>
          </button>
        </div>
      </div>

      {/* SVG Chart Container */}
      <div className="relative w-full overflow-x-auto no-scrollbar">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[550px] overflow-visible select-none"
        >
          <defs>
            {/* Area Gradient */}
            <linearGradient id="tempHighGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="tempLowGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio, idx) => {
            const y = paddingTop + ratio * (height - paddingTop - paddingBottom);
            return (
              <line
                key={idx}
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#334155"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.5"
              />
            );
          })}

          {/* Area Fill */}
          <path d={highAreaD} fill="url(#tempHighGradient)" />

          {/* High Curve */}
          <path
            d={highPathD}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Low Curve (7-day mode only) */}
          {viewMode === '7day' && (
            <path
              d={lowPathD}
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
          )}

          {/* Vertical Guides & Interaction Areas */}
          {points.map((p, i) => {
            const cx = getX(i);
            const cyHigh = getY(p.highTemp);
            const cyLow = getY(p.lowTemp !== undefined ? p.lowTemp : p.highTemp);
            const isHovered = hoveredIndex === i;

            return (
              <g
                key={i}
                className="cursor-pointer group"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Vertical hover line */}
                {isHovered && (
                  <line
                    x1={cx}
                    y1={paddingTop - 10}
                    x2={cx}
                    y2={height - paddingBottom + 10}
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Transparent hit area */}
                <rect
                  x={cx - (width / points.length) / 2}
                  y={0}
                  width={width / points.length}
                  height={height}
                  fill="transparent"
                />

                {/* High point node */}
                <circle
                  cx={cx}
                  cy={cyHigh}
                  r={isHovered ? 6 : 4.5}
                  fill={isHovered ? '#0284c7' : '#38bdf8'}
                  stroke="#0f172a"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />

                {/* High Temp Value Tag */}
                <text
                  x={cx}
                  y={cyHigh - 12}
                  textAnchor="middle"
                  className={`text-xs font-bold fill-white transition-opacity ${
                    isHovered ? 'opacity-100 font-extrabold' : 'opacity-90'
                  }`}
                  style={{ fontSize: '11px' }}
                >
                  {p.highTemp}
                  {tempUnit}
                </text>

                {/* Low point node & value (7-day mode) */}
                {viewMode === '7day' && p.lowTemp !== undefined && (
                  <>
                    <circle
                      cx={cx}
                      cy={cyLow}
                      r={isHovered ? 5 : 3.5}
                      fill={isHovered ? '#0f766e' : '#2dd4bf'}
                      stroke="#0f172a"
                      strokeWidth="2"
                      className="transition-all duration-150"
                    />
                    <text
                      x={cx}
                      y={cyLow + 18}
                      textAnchor="middle"
                      className="text-[10px] font-semibold fill-teal-300 opacity-80"
                    >
                      {p.lowTemp}
                      {tempUnit}
                    </text>
                  </>
                )}

                {/* Bottom X-Axis Labels */}
                <text
                  x={cx}
                  y={height - paddingBottom + 22}
                  textAnchor="middle"
                  className={`text-xs font-medium ${
                    isHovered ? 'fill-sky-400 font-bold' : 'fill-slate-300'
                  }`}
                  style={{ fontSize: '11px' }}
                >
                  {p.label}
                </text>

                <text
                  x={cx}
                  y={height - paddingBottom + 35}
                  textAnchor="middle"
                  className="text-[10px] fill-slate-500 font-normal"
                >
                  {p.subLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Hover Detail Box */}
      {hoveredPoint && hoveredInfo ? (
        <div className="mt-4 p-3.5 rounded-2xl bg-slate-800/80 border border-sky-500/30 flex flex-wrap items-center justify-between gap-3 text-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white text-sm">
              {hoveredPoint.label} ({hoveredPoint.subLabel}):
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-semibold">
              {hoveredInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-300 font-medium">
            <span>
              High: <strong className="text-white">{hoveredPoint.highTemp}{tempUnit}</strong>
            </span>
            {hoveredPoint.lowTemp !== undefined && (
              <span>
                Low: <strong className="text-teal-300">{hoveredPoint.lowTemp}{tempUnit}</strong>
              </span>
            )}
            <span className="flex items-center gap-1 text-sky-400">
              <Umbrella className="w-3.5 h-3.5" />
              {hoveredPoint.rainProb}% rain
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <Wind className="w-3.5 h-3.5" />
              {hoveredPoint.windSpeed} {unitSystem === 'celsius' ? 'km/h' : 'mph'}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4 p-2.5 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>Hover or tap on any point on the chart to inspect weather details.</span>
        </div>
      )}
    </div>
  );
};
