import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Compass, RefreshCw, Sparkles } from 'lucide-react';
import { GeoLocation, UnitSystem } from '../types';
import { searchCities } from '../services/weatherApi';

interface HeaderProps {
  onSelectCity: (location: GeoLocation) => void;
  onUseLocation: () => void;
  onRefresh: () => void;
  unitSystem: UnitSystem;
  onToggleUnitSystem: (unit: UnitSystem) => void;
  isLocating: boolean;
  isLoading: boolean;
  currentCityName?: string;
}

const POPULAR_CITIES: GeoLocation[] = [
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan' },
  { id: 2643743, name: 'London', latitude: 51.5085, longitude: -0.1257, country: 'United Kingdom' },
  { id: 5128581, name: 'New York', latitude: 40.7143, longitude: -74.006, country: 'United States' },
  { id: 2988507, name: 'Paris', latitude: 48.8534, longitude: 2.3488, country: 'France' },
  { id: 2147714, name: 'Sydney', latitude: -33.8678, longitude: 151.2073, country: 'Australia' },
  { id: 292223, name: 'Dubai', latitude: 25.2582, longitude: 55.3047, country: 'United Arab Emirates' },
];

export const Header: React.FC<HeaderProps> = ({
  onSelectCity,
  onUseLocation,
  onRefresh,
  unitSystem,
  onToggleUnitSystem,
  isLocating,
  isLoading,
  currentCityName,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced city search
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchCities(query);
        setSuggestions(results);
        setIsOpen(true);
      } catch (err) {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: GeoLocation) => {
    onSelectCity(loc);
    setQuery('');
    setIsOpen(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelect(suggestions[0]);
    } else if (query.trim().length >= 2) {
      // Direct search fallback
      searchCities(query).then((results) => {
        if (results.length > 0) {
          handleSelect(results[0]);
        }
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 sm:px-6 transition-all duration-200">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand & Current Location Tag */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white via-sky-100 to-sky-300 bg-clip-text text-transparent tracking-tight">
                Weather Intel
              </h1>
              <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                {currentCityName ? `Viewing ${currentCityName}` : 'Global Forecast & Intelligence'}
              </p>
            </div>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => onToggleUnitSystem(unitSystem === 'celsius' ? 'fahrenheit' : 'celsius')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 border border-slate-700 text-sky-300 hover:bg-slate-700 transition"
              title="Toggle units"
            >
              °{unitSystem === 'celsius' ? 'C' : 'F'}
            </button>
            <button
              onClick={onUseLocation}
              disabled={isLocating}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-50 transition"
              title="Use current location"
            >
              <Compass className={`w-4 h-4 ${isLocating ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Bar & Autocomplete */}
        <div className="relative flex-1 max-w-xl" ref={dropdownRef}>
          <form onSubmit={handleFormSubmit} className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
              placeholder="Search city (e.g. Tokyo, Berlin, San Francisco)..."
              className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/80 transition-all shadow-inner"
            />

            <div className="absolute right-2 flex items-center gap-1">
              {isSearching && (
                <RefreshCw className="w-4 h-4 text-sky-400 animate-spin mr-1" />
              )}
              <button
                type="button"
                onClick={onUseLocation}
                disabled={isLocating}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-700/60 hover:bg-slate-700 rounded-lg border border-slate-600/50 hover:text-white transition disabled:opacity-50"
                title="Detect my location"
              >
                <Compass className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin text-sky-400' : ''}`} />
                <span>GPS</span>
              </button>
            </div>
          </form>

          {/* Autocomplete Dropdown */}
          {isOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-700/50 max-h-80 overflow-y-auto">
              {suggestions.length > 0 ? (
                suggestions.map((item) => (
                  <button
                    key={`${item.id}-${item.latitude}-${item.longitude}`}
                    onClick={() => handleSelect(item)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-700/70 transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                      <div>
                        <span className="font-semibold text-slate-100 text-sm group-hover:text-sky-300">
                          {item.name}
                        </span>
                        {(item.admin1 || item.country) && (
                          <span className="text-xs text-slate-400 ml-2">
                            {[item.admin1, item.country].filter(Boolean).join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                    {item.elevation !== undefined && (
                      <span className="text-xs text-slate-500">
                        {Math.round(item.elevation)}m elev
                      </span>
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-4 text-center text-sm text-slate-400">
                  No cities found matching &quot;{query}&quot;. Try checking spelling.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Popular Shortcuts & Controls Desktop */}
        <div className="hidden md:flex items-center gap-3">
          {/* Unit Switcher */}
          <div className="bg-slate-800 p-0.5 rounded-xl border border-slate-700/80 flex items-center">
            <button
              onClick={() => onToggleUnitSystem('celsius')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                unitSystem === 'celsius'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => onToggleUnitSystem('fahrenheit')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                unitSystem === 'fahrenheit'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °F
            </button>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-50 transition"
            title="Refresh weather data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Popular City Quick Pills */}
      <div className="max-w-7xl mx-auto mt-2.5 pt-2 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
        <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-sky-400" />
          Popular:
        </span>
        {POPULAR_CITIES.map((city) => (
          <button
            key={city.id}
            onClick={() => onSelectCity(city)}
            className={`px-2.5 py-1 rounded-lg border transition whitespace-nowrap ${
              currentCityName === city.name
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/50 font-semibold'
                : 'bg-slate-800/60 text-slate-300 border-slate-700/60 hover:border-slate-600 hover:bg-slate-700/60'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>
    </header>
  );
};
