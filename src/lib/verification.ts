import type { AiVerdict, AiVerification, ReportType, WeatherSnapshot } from './types';
import { fetchWeather, SNOW_CODES, ICE_CODES, RAIN_CODES, weatherLabel } from './weather';

const TYPE_KEYWORDS: Record<ReportType, RegExp> = {
  extreme_cold:
    /cold|freez|temperature|wind chill|bitter|hypotherm|dangerous cold|below zero/i,
  frostbite: /frostbite|frost bite|numb|skin|fingers|toes|exposed|white skin|tingl/i,
  car_snowed: /snowed|buried|stuck|plow|drift|car|vehicle|truck|stranded|snow bank/i,
  car_accident:
    /crash|accident|collision|slide|skid|spun|ditch|rollover|black ice|fender|wreck/i,
  ice_breaking:
    /ice break|breaking|frozen lake|frozen river|thin ice|crack|fell through|open water/i,
  downed_line: /line|wire|power|electric|outage|pole|transformer|spark/i,
  roof_collapse: /roof|collapse|sag|structural|building|snow load|ceiling|awning/i,
  flood: /flood|water|standing|overflow|puddle|drain|stream|creek|river/i,
  black_ice: /ice|icy|slick|slip|glare|freez|frozen|black ice/i,
  snow: /snow|drift|accumul|flake|powder|plow/i,
  freezing_rain: /freezing rain|ice glaze|glaze|sleet|ice pellet|icy rain/i,
  whiteout: /whiteout|visibility|blowing|blizzard|zero visibility|can't see/i,
  stranded: /stuck|strand|stall|trapped|car|vehicle|bus|slide off|ditch/i,
  other: /hazard|danger|unsafe|warning|closed|blocked|hazardous/i,
};

const URL_PATTERN = /(https?:\/\/|www\.)/i;

function plausibilityCheck(
  type: ReportType,
  description: string,
  lat: number,
  lng: number,
): AiVerdict {
  const text = description.trim();
  let score = 0.45;
  const notes: string[] = [];

  if (text.length >= 15) {
    score += 0.15;
  } else {
    notes.push('description is very short');
  }
  if (text.length >= 45) score += 0.1;
  if (TYPE_KEYWORDS[type].test(text)) {
    score += 0.2;
    notes.push('wording matches the selected hazard');
  } else {
    notes.push('wording does not clearly reference the selected hazard');
  }
  if (URL_PATTERN.test(text)) {
    score -= 0.25;
    notes.push('contains a link, a common spam signal');
  }
  if (/(.)\1{5,}/.test(text)) {
    score -= 0.2;
    notes.push('repeated characters look automated');
  }
  if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    score += 0.1;
  } else {
    notes.push('location is outside valid coordinates');
  }
  if (lat === 0 && lng === 0) {
    score -= 0.3;
    notes.push('location is at null island');
  }

  const ok = score >= 0.6;
  return {
    ok,
    label: ok ? 'Plausible' : 'Not plausible',
    reason: ok
      ? `Coherent ${type.replace('_', ' ')} report with a usable location. ${notes[0] ?? ''}`.trim()
      : `Flagged: ${notes.join('; ')}.`,
    score: Math.round(Math.max(0, Math.min(1, score)) * 100) / 100,
  };
}

function weatherCheck(type: ReportType, w: WeatherSnapshot): AiVerdict {
  const temp = w.temperature;
  const wet =
    w.precipitation > 0 ||
    w.snowfall > 0 ||
    SNOW_CODES.has(w.weatherCode) ||
    RAIN_CODES.has(w.weatherCode) ||
    ICE_CODES.has(w.weatherCode);
  const iceSignal = ICE_CODES.has(w.weatherCode) || (temp <= 1 && wet);
  const snowSignal = w.snowfall > 0 || SNOW_CODES.has(w.weatherCode);
  const windSignal = w.gusts >= 40 || w.wind >= 30;

  let ok = false;
  let detail = '';
  const tempText = `${Math.round(temp)}°C`;
  const humidityText = `${Math.round(w.humidity)}%`;
  const dewText = `${Math.round(w.dewPoint)}°C`;

  switch (type) {
    case 'black_ice': {
      const humid = w.humidity >= 85 || temp - w.dewPoint <= 2;
      const freezing = temp <= 2;
      ok = freezing && (wet || humid);
      detail = ok
        ? 'freezing surface with available moisture'
        : !freezing
          ? `surface is too warm for ice (${tempText})`
          : `air is below freezing but dry (humidity ${humidityText}, dew point ${dewText}, no precipitation)`;
      break;
    }
    case 'snow': {
      ok = temp <= 3 && (snowSignal || wet);
      detail = ok
        ? 'temperatures support frozen precipitation'
        : temp > 3
          ? `too warm for snow (${tempText})`
          : 'no precipitation is reaching the ground';
      break;
    }
    case 'freezing_rain': {
      ok = temp <= 1 && temp >= -10 && wet;
      detail = ok
        ? 'sub-freezing air with precipitation'
        : temp > 1
          ? `air is above freezing (${tempText})`
          : temp < -10
            ? `air is too cold for freezing rain (${tempText})`
            : 'no precipitation is reaching the ground';
      break;
    }
    case 'whiteout': {
      ok = windSignal && (snowSignal || wet);
      detail = ok
        ? 'strong wind with snow available to blow'
        : !windSignal
          ? `winds are too light (gusting ${Math.round(w.gusts)} km/h)`
          : 'no snow is available to blow';
      break;
    }
    case 'downed_line': {
      ok = w.gusts >= 45 || (iceSignal && w.gusts >= 20) || w.snowfall >= 3;
      detail = ok
        ? 'wind, ice or snow load can bring lines down'
        : `gusts ${Math.round(w.gusts)} km/h, snowfall ${w.snowfall} cm and no ice signal are below line-damage thresholds`;
      break;
    }
    case 'flood': {
      ok = w.precipitation >= 1.5 || RAIN_CODES.has(w.weatherCode);
      detail = ok
        ? 'recent or current precipitation supports flooding'
        : `only ${w.precipitation} mm of precipitation is present`;
      break;
    }
    case 'stranded': {
      ok = temp <= 1 || snowSignal || windSignal;
      detail = ok
        ? 'winter conditions make being stranded hazardous'
        : `conditions are mild (${tempText}, wind ${Math.round(w.wind)} km/h)`;
      break;
    }
    case 'extreme_cold': {
      ok = temp <= -10 || w.apparent <= -12;
      detail = ok
        ? 'air and apparent temperature are in dangerous cold territory'
        : `conditions are not cold enough for an extreme cold report (${tempText}, feels like ${Math.round(w.apparent)}°C)`;
      break;
    }
    case 'frostbite': {
      ok = w.apparent <= -15 || (temp <= -10 && windSignal);
      detail = ok
        ? 'wind chill is low enough for exposed skin to freeze'
        : `apparent temperature is ${Math.round(w.apparent)}°C, above the frostbite threshold`;
      break;
    }
    case 'car_snowed': {
      ok = snowSignal || temp <= 0;
      detail = ok
        ? 'snow or freezing temperatures can bury or trap a vehicle'
        : `no snow signal and the air is ${tempText}`;
      break;
    }
    case 'car_accident': {
      ok = iceSignal || snowSignal || (temp <= 2 && wet);
      detail = ok
        ? 'ice, snow or a wet freezing surface can cause a crash'
        : `roads are unlikely to be icy (${tempText}, no frozen precipitation)`;
      break;
    }
    case 'ice_breaking': {
      ok = temp >= -8;
      detail = ok
        ? 'air near or above freezing can weaken lake and river ice'
        : `deep cold (${tempText}) makes widespread ice breaking less likely`;
      break;
    }
    case 'roof_collapse': {
      ok = snowSignal || w.snowfall >= 2;
      detail = ok
        ? 'snow load is present and can stress a roof'
        : 'no meaningful snow load is showing at this location';
      break;
    }
    case 'other': {
      ok = true;
      detail = 'no specific weather signature required for this category';
      break;
    }
  }

  const label = ok ? 'Weather matches' : 'Weather contradicts';
  return {
    ok,
    label,
    reason: `${detail[0].toUpperCase()}${detail.slice(1)}. Now ${Math.round(temp)}°C, ${weatherLabel(
      w.weatherCode,
    ).toLowerCase()}, wind ${Math.round(w.wind)} km/h gusting ${Math.round(w.gusts)} km/h.`,
  };
}

export interface VerifyInput {
  type: ReportType;
  description: string;
  latitude: number;
  longitude: number;
}

const EDGE_ENDPOINT = import.meta.env.VITE_AI_VERIFY_ENDPOINT as string | undefined;

async function serverVerify(input: VerifyInput): Promise<AiVerification | null> {
  if (!EDGE_ENDPOINT) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(EDGE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data?.model1 || !data?.model2) return null;
    if (!['verified', 'rejected', 'inconclusive'].includes(data.status)) return null;
    return {
      status: data.status,
      model1: data.model1,
      model2: data.model2,
      weather: data.weather ?? null,
      engine: 'edge-llm',
      checkedAt: data.checkedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function verifyReport(input: VerifyInput): Promise<AiVerification> {
  const server = await serverVerify(input);
  if (server) return server;

  const model1 = plausibilityCheck(
    input.type,
    input.description,
    input.latitude,
    input.longitude,
  );

  let weather: WeatherSnapshot | null = null;
  let model2: AiVerdict;
  try {
    weather = await fetchWeather(input.latitude, input.longitude);
    model2 = weatherCheck(input.type, weather);
  } catch {
    model2 = {
      ok: true,
      label: 'Weather unavailable',
      reason:
        'Live weather context could not be reached. The report stays at Reported confidence and is queued for review.',
    };
    return {
      status: 'inconclusive',
      model1,
      model2,
      weather: null,
      engine: 'on-device',
      checkedAt: new Date().toISOString(),
    };
  }

  const status = model1.ok && model2.ok ? 'verified' : !model1.ok && !model2.ok ? 'rejected' : 'inconclusive';

  return {
    status,
    model1,
    model2,
    weather,
    engine: 'on-device',
    checkedAt: new Date().toISOString(),
  };
}
