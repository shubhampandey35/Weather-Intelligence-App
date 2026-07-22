import React, { useState, useEffect, useCallback } from 'react';
import { GeoLocation, UnitSystem, WeatherData } from './types';
import { fetchWeatherData, reverseGeocode, WeatherApiError } from './services/weatherApi';
import { generateRecommendations } from './utils/recommendations';
import { Header } from './components/Header';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { HourlyForecastCard } from './components/HourlyForecastCard';
import { ForecastList } from './components/ForecastList';
import { WeatherChart } from './components/WeatherChart';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { ErrorDisplay } from './components/ErrorDisplay';
import { CloudSun, Loader2, Sparkles, MapPin, ExternalLink } from 'lucide-react';

const DEFAULT_CITY: GeoLocation = {
  id: 1850147,
  name: 'Tokyo',
  latitude: 35.6895,
  longitude: 139.6917,
  country: 'Japan',
};

export default function App() {
  const [currentLocation, setCurrentLocation] = useState<GeoLocation>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('celsius');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load weather for a given location
  const loadWeather = useCallback(async (location: GeoLocation, units: UnitSystem) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(location, units);
      setWeatherData(data);
    } catch (err: any) {
      if (err instanceof WeatherApiError) {
        setError(err.message);
      } else {
        setError('Failed to fetch weather forecast. Please check your network connection.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load & when location or units change
  useEffect(() => {
    loadWeather(currentLocation, unitSystem);
  }, [currentLocation, unitSystem, loadWeather]);

  // Geolocation handling
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const loc = await reverseGeocode(latitude, longitude);
          setCurrentLocation(loc);
        } catch {
          setCurrentLocation({
            id: Date.now(),
            name: 'Current Location',
            latitude,
            longitude,
          });
        } finally {
          setIsLocating(false);
        }
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('Location access was denied. You can search for any city in the search bar.');
        } else {
          setError('Unable to retrieve your current location. Please search for a city manually.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleSelectCity = (location: GeoLocation) => {
    setCurrentLocation(location);
  };

  const handleRefresh = () => {
    loadWeather(currentLocation, unitSystem);
  };

  const recommendations = weatherData
    ? generateRecommendations(weatherData, unitSystem)
    : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-sky-500 selection:text-white flex flex-col justify-between">
      <div>
        {/* Header Navigation */}
        <Header
          onSelectCity={handleSelectCity}
          onUseLocation={handleUseLocation}
          onRefresh={handleRefresh}
          unitSystem={unitSystem}
          onToggleUnitSystem={(unit) => setUnitSystem(unit)}
          isLocating={isLocating}
          isLoading={isLoading}
          currentCityName={currentLocation.name}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
          {/* Error Banner */}
          {error && (
            <ErrorDisplay
              message={error}
              onRetry={handleRefresh}
              onResetSearch={() => handleSelectCity(DEFAULT_CITY)}
            />
          )}

          {/* Loading Skeleton / State */}
          {isLoading && !weatherData && (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-slate-900/50 border border-slate-800 rounded-3xl">
              <Loader2 className="w-12 h-12 text-sky-400 animate-spin mb-4" />
              <h2 className="text-xl font-bold text-white">Fetching Weather Intelligence...</h2>
              <p className="text-sm text-slate-400 mt-1 max-w-sm">
                Retrieving live atmospheric metrics & 7-day forecast for {currentLocation.name}...
              </p>
            </div>
          )}

          {/* Active Weather Dashboard */}
          {weatherData && (
            <div className="space-y-8 animate-fadeIn">
              {/* Current Weather Highlights Card */}
              <CurrentWeatherCard weather={weatherData} unitSystem={unitSystem} />

              {/* Hourly Forecast Carousel */}
              <HourlyForecastCard weather={weatherData} unitSystem={unitSystem} />

              {/* 7-Day Forecast & Weather Trend Chart Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: 7-Day Forecast */}
                <div className="lg:col-span-6 space-y-8">
                  <ForecastList weather={weatherData} unitSystem={unitSystem} />
                </div>

                {/* Right: Weather Chart */}
                <div className="lg:col-span-6 space-y-8">
                  <WeatherChart weather={weatherData} unitSystem={unitSystem} />
                </div>
              </div>

              {/* Planning Recommendations */}
              <PlanningRecommendations recommendations={recommendations} />
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-4 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-sky-400" />
            <span className="font-semibold text-slate-400">Weather Intelligence App</span>
          </div>

          <p className="flex items-center gap-1">
            <span>Powered by free open-source data from</span>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 hover:underline font-medium inline-flex items-center gap-0.5"
            >
              Open-Meteo <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
