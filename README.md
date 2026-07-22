# Weather Intelligence App 🌤️

An interactive, responsive Weather Intelligence application built with **React**, **TypeScript**, **Tailwind CSS**, and **Vite**. Powered by the free, open-source **Open-Meteo Geocoding & Weather Forecast APIs**.

---

## 🌟 Features

1. **City Search & Autocomplete**:
   - Real-time city search powered by Open-Meteo Geocoding API (`https://geocoding-api.open-meteo.com/v1/search`).
   - GPS location detection using browser Geolocation and reverse geocoding.
   - Quick-select pills for popular world capitals (Tokyo, London, New York, Paris, Sydney, Dubai).

2. **Current Weather Dashboard**:
   - Temperature (°C / °F toggleable).
   - Feels-like temperature, daily High / Low bounds.
   - Weather condition description and WMO status icon.
   - Wind speed and direction, relative humidity %, surface pressure (hPa), UV index max, and sunrise/sunset times.
   - Last updated timestamp and severe weather alerts.

3. **24-Hour & 7-Day Forecast**:
   - **24-Hour Hourly Carousel**: Scrollable hourly temperature and precipitation probability forecast.
   - **7-Day Daily Outlook**: Daily high/min temperature range visualization bar, weather condition icon, rain probability %, and peak UV index.

4. **Interactive Temperature Trend Chart**:
   - SVG smoothed Bézier curve line chart for temperature trajectory.
   - Dual modes: **7-Day Trend** (High/Low curves) and **24-Hour Trend**.
   - Hover inspection cards revealing point-in-time metrics.

5. **Intelligent Planning Recommendations**:
   - Automated context-aware recommendations categorized into:
     - 🚴 **Outdoor Activities** (picnic/running feasibility, heat/cold warnings)
     - ☔ **Outfit & Rain Gear** (umbrella alerts, layering advice)
     - ☀️ **Health & UV** (SPF 30+ sun protection warnings)
     - 🚗 **Commute & Travel** (gusty wind advisories)
   - Filterable categories with status tags.

6. **Robust Error Handling**:
   - Friendly handling of invalid city queries.
   - Network failure retries.
   - Location permission refusal gracefully managed.

---

## 📂 Project Structure

```text
├── src/
│   ├── components/
│   │   ├── CurrentWeatherCard.tsx       # Live metrics & atmospheric conditions
│   │   ├── ErrorDisplay.tsx             # Network / City-not-found error handler
│   │   ├── ForecastList.tsx             # 7-day weather forecast breakdown
│   │   ├── Header.tsx                   # Search bar, unit toggles, popular city shortcuts
│   │   ├── HourlyForecastCard.tsx       # 24-hour carousel forecast
│   │   ├── PlanningRecommendations.tsx  # Context-aware activity suggestions
│   │   ├── WeatherChart.tsx             # SVG Temperature curve visualization
│   │   └── WeatherIcon.tsx              # Lucide icon mapper for WMO codes
│   ├── services/
│   │   └── weatherApi.ts                # Open-Meteo Geocoding & Forecast API integrations
│   ├── utils/
│   │   ├── recommendations.ts           # Rule engine for activity planning
│   │   └── weatherCodes.ts              # WMO weather code definitions & theme mapping
│   ├── types.ts                         # Global TypeScript interfaces
│   ├── App.tsx                          # Core App container & state
│   ├── main.tsx                         # Entry point
│   └── index.css                        # Tailwind CSS configuration
├── Dockerfile                           # Production multi-stage Docker build config
├── .dockerignore                        # Docker ignore patterns
├── metadata.json                        # Applet metadata
├── package.json                         # Dependencies & build scripts
├── tsconfig.json                        # TypeScript configuration
└── vite.config.ts                       # Vite build setup
```

---

## 🚀 Local Run Instructions

### Prerequisites
- Node.js `v18.x` or higher
- `npm` or `yarn`

### 1. Installation
```bash
npm install
```

### 2. Development Server
Run the local Vite development server:
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### 3. Production Build
Compile static assets:
```bash
npm run build
```
Preview the production build:
```bash
npm run start
```

---

## 🐳 Dockerization & Container Deployment

A multi-stage `Dockerfile` is provided for containerized deployment with `nginx` serving static build assets on port 3000.

### 1. Build the Docker Image
```bash
docker build -t weather-intel-app .
```

### 2. Run the Docker Container
```bash
docker run -d -p 3000:3000 --name weather-app weather-intel-app
```
Access the application at `http://localhost:3000`.

---

## 🧪 Open-Meteo API Validation

### Valid City Tests
- **Search Query**: `"Tokyo"` or `"London"`
- **Response**: Returns valid geolocation coordinates (`latitude`, `longitude`), triggering Open-Meteo forecast payload with current conditions, 24h hourly stats, and 7-day daily bounds.

### Invalid City / Edge Case Tests
- **Search Query**: `"Xyzabc123"` or non-existent city
- **Behavior**: Displays an empty dropdown notification (`No cities found matching "Xyzabc123"`).
- **Network Failure**: Displays custom `ErrorDisplay` card with retry options and quick-select fallback buttons.

---

## 📄 License
Apache-2.0
