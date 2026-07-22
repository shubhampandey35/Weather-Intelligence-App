import { PlanningRecommendation, UnitSystem, WeatherData } from '../types';

export function generateRecommendations(
  weather: WeatherData,
  unitSystem: UnitSystem
): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];
  const current = weather.current;
  const todayDaily = weather.daily;

  const tempC =
    unitSystem === 'fahrenheit'
      ? ((current.temperature_2m - 32) * 5) / 9
      : current.temperature_2m;

  const windKmh =
    unitSystem === 'fahrenheit'
      ? current.wind_speed_10m * 1.60934
      : current.wind_speed_10m;

  const maxRainProb = todayDaily.precipitation_probability_max?.[0] ?? 0;
  const maxUv = todayDaily.uv_index_max?.[0] ?? 0;
  const code = current.weather_code;

  // 1. Rain & Umbrella Recommendation
  if (maxRainProb > 60 || current.precipitation > 0 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
    recommendations.push({
      id: 'rain-umbrella',
      category: 'attire',
      title: 'Carry an Umbrella & Waterproof Wear',
      description: `High chance of rain today (${maxRainProb}% max probability). Keep an umbrella handy and wear water-resistant shoes.`,
      type: 'warning',
      icon: 'Umbrella',
      tag: 'Precipitation Alert',
    });
  } else if (maxRainProb > 30) {
    recommendations.push({
      id: 'rain-light',
      category: 'attire',
      title: 'Scattered Showers Possible',
      description: `${maxRainProb}% precipitation chance. Packing a compact umbrella or lightweight rain jacket is advised.`,
      type: 'info',
      icon: 'CloudRain',
      tag: 'Weather Tip',
    });
  } else {
    recommendations.push({
      id: 'dry-day',
      category: 'attire',
      title: 'Clear & Dry Conditions',
      description: 'Low likelihood of precipitation today. No rain gear needed for outdoor plans.',
      type: 'success',
      icon: 'Sun',
      tag: 'Ideal Conditions',
    });
  }

  // 2. Outdoor Activity Recommendation
  if ([0, 1, 2].includes(code) && tempC >= 15 && tempC <= 26 && windKmh < 20) {
    recommendations.push({
      id: 'outdoor-prime',
      category: 'outdoor',
      title: 'Excellent Day for Outdoor Activities',
      description: 'Ideal temperatures and mild winds make today perfect for running, hiking, cycling, or picnics in the park.',
      type: 'success',
      icon: 'Bike',
      tag: 'Outdoor Prime',
    });
  } else if (tempC > 32) {
    recommendations.push({
      id: 'outdoor-heat',
      category: 'outdoor',
      title: 'Limit Prolonged Outdoor Exertion',
      description: 'High heat today. If exercising outside, schedule workouts for early morning or evening hours.',
      type: 'warning',
      icon: 'Flame',
      tag: 'Heat Warning',
    });
  } else if (tempC < 5) {
    recommendations.push({
      id: 'outdoor-cold',
      category: 'outdoor',
      title: 'Chilly Outdoor Conditions',
      description: 'Cold temperatures outside. Shorten outdoor sessions or bundle up with windproof gear.',
      type: 'info',
      icon: 'ThermometerSnowflake',
      tag: 'Cold Snap',
    });
  } else if ([65, 82, 95, 96, 99].includes(code)) {
    recommendations.push({
      id: 'outdoor-severe',
      category: 'outdoor',
      title: 'Postpone Outdoor Activities',
      description: 'Severe weather detected. Stay indoors and avoid open fields, tall trees, or water bodies.',
      type: 'danger',
      icon: 'AlertTriangle',
      tag: 'Safety Alert',
    });
  }

  // 3. Sun & UV Protection
  if (maxUv >= 6) {
    recommendations.push({
      id: 'uv-high',
      category: 'health',
      title: 'High UV Index — Sun Protection Required',
      description: `Peak UV Index will reach ${maxUv.toFixed(1)}. Apply SPF 30+ sunscreen, wear UV sunglasses and a hat if out between 10 AM – 4 PM.`,
      type: 'warning',
      icon: 'Sun',
      tag: 'UV Warning',
    });
  } else if (maxUv >= 3) {
    recommendations.push({
      id: 'uv-moderate',
      category: 'health',
      title: 'Moderate UV Exposure',
      description: `UV index around ${maxUv.toFixed(1)}. Sunglasses and mild sun protection are recommended during peak midday hours.`,
      type: 'info',
      icon: 'Glasses',
      tag: 'UV Advisory',
    });
  }

  // 4. Wind & Commute
  if (windKmh > 35) {
    recommendations.push({
      id: 'wind-gale',
      category: 'commute',
      title: 'Strong Gusty Winds Alert',
      description: `Wind gusts up to ${Math.round(current.wind_speed_10m)} ${unitSystem === 'fahrenheit' ? 'mph' : 'km/h'}. Exercise caution driving high-profile vehicles or cycling.`,
      type: 'warning',
      icon: 'Wind',
      tag: 'Wind Advisory',
    });
  } else if (windKmh < 15 && maxRainProb < 40 && tempC > 10) {
    recommendations.push({
      id: 'commute-smooth',
      category: 'commute',
      title: 'Smooth Driving & Transit Day',
      description: 'Gentle winds and clear roads expected across daytime hours. Great conditions for commuting.',
      type: 'success',
      icon: 'Car',
      tag: 'Easy Travel',
    });
  }

  // 5. Clothing / Layering Advice
  if (tempC < 0) {
    recommendations.push({
      id: 'attire-freeze',
      category: 'attire',
      title: 'Heavy Winter Apparel Essential',
      description: 'Sub-zero temperatures! Wear thermal base layers, heavy down coat, gloves, beanie, and insulated boots.',
      type: 'danger',
      icon: 'Shirt',
      tag: 'Freezing',
    });
  } else if (tempC < 12) {
    recommendations.push({
      id: 'attire-layers',
      category: 'attire',
      title: 'Layered Clothing Recommended',
      description: 'Brisk conditions. Pair a sweater or fleece with a windbreaker jacket and long pants.',
      type: 'info',
      icon: 'Shirt',
      tag: 'Dress Warm',
    });
  } else if (tempC > 28) {
    recommendations.push({
      id: 'attire-summer',
      category: 'attire',
      title: 'Lightweight Breathable Fabrics',
      description: 'Warm conditions ahead. Wear breathable cotton/linen, short sleeves, and stay well hydrated.',
      type: 'info',
      icon: 'Sparkles',
      tag: 'Summer Wear',
    });
  }

  // 6. Humidity / Wellness
  if (current.relative_humidity_2m > 85 && tempC > 20) {
    recommendations.push({
      id: 'health-humidity',
      category: 'health',
      title: 'Muggy & Humid Atmosphere',
      description: `High humidity (${current.relative_humidity_2m}%). Drink extra electrolytes and stay in well-ventilated or air-conditioned areas.`,
      type: 'info',
      icon: 'Droplets',
      tag: 'Hydration Tip',
    });
  }

  return recommendations;
}
