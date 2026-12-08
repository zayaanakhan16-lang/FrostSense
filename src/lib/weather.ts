import type { WeatherSnapshot } from './types';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

interface OpenMeteoResponse {
  current?: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    dew_point_2m: number;
    precipitation: number;
    snowfall: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
  };
}

export async function fetchWeather(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lng.toFixed(4),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    timezone: 'GMT',
  });

  const res = await fetch(`${WEATHER_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Weather service returned ${res.status}`);
  const data = (await res.json()) as OpenMeteoResponse;
  const c = data.current;
  if (!c) throw new Error('Weather service returned no current conditions');

  return {
    temperature: c.temperature_2m,
    apparent: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    dewPoint: c.dew_point_2m,
    precipitation: c.precipitation,
    snowfall: c.snowfall,
    weatherCode: c.weather_code,
    wind: c.wind_speed_10m,
    gusts: c.wind_gusts_10m,
    time: `${c.time}Z`,
  };
}

export const WEATHER_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Freezing fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Heavy freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light snow showers',
  81: 'Snow showers',
  82: 'Violent snow showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Severe thunderstorm with hail',
};

export function weatherLabel(code: number): string {
  return WEATHER_CODES[code] ?? 'Mixed conditions';
}

export const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86, 80, 81, 82]);
export const RAIN_CODES = new Set([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99]);
export const ICE_CODES = new Set([56, 57, 66, 67, 48]);

export function weatherTone(code: number): 'snow' | 'ice' | 'rain' | 'clear' | 'cloud' | 'storm' {
  if (SNOW_CODES.has(code)) return 'snow';
  if (ICE_CODES.has(code)) return 'ice';
  if (RAIN_CODES.has(code)) return 'rain';
  if (code === 95 || code === 96 || code === 99) return 'storm';
  if (code === 0 || code === 1) return 'clear';
  return 'cloud';
}

export function formatTemp(celsius: number): string {
  return `${Math.round(celsius)}°C`;
}

export interface FrostbiteRisk {
  minutes: number | null;
  label: string;
  detail: string;
  tone: 'critical' | 'warning' | 'safe';
}

export function frostbiteRisk(apparent: number): FrostbiteRisk {
  const feels = Math.round(apparent);
  if (apparent <= -50) {
    return {
      minutes: 2,
      label: 'Frostbite possible in about 2 min',
      detail: `Exposed skin can freeze almost immediately at ${feels}°C apparent. Cover every inch of skin.`,
      tone: 'critical',
    };
  }
  if (apparent <= -40) {
    return {
      minutes: 5,
      label: 'Frostbite possible in about 5 min',
      detail: `At ${feels}°C apparent, exposed skin can freeze in minutes. Limit time outdoors.`,
      tone: 'critical',
    };
  }
  if (apparent <= -30) {
    return {
      minutes: 10,
      label: 'Frostbite possible in about 10 min',
      detail: `At ${feels}°C apparent, frostbite can set in within 10 minutes on exposed skin.`,
      tone: 'critical',
    };
  }
  if (apparent <= -25) {
    return {
      minutes: 15,
      label: 'Frostbite possible in about 15 min',
      detail: `At ${feels}°C apparent, exposed skin can freeze in about 15 minutes.`,
      tone: 'critical',
    };
  }
  if (apparent <= -20) {
    return {
      minutes: 30,
      label: 'Frostbite possible in about 30 min',
      detail: `At ${feels}°C apparent, frostbite is possible within 30 minutes with prolonged exposure.`,
      tone: 'warning',
    };
  }
  return {
    minutes: null,
    label: 'Low frostbite risk',
    detail: `At ${feels}°C apparent, frostbite is not expected for most people during normal exposure.`,
    tone: 'safe',
  };
}
