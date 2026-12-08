// FrostSense — double AI verification.
// Deploy with: supabase functions deploy verify-report --no-verify-jwt
// Secrets: AI_API_KEY, AI_API_URL (optional), AI_MODEL (optional)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const REPORT_TYPES = [
  'extreme_cold',
  'frostbite',
  'car_snowed',
  'car_accident',
  'ice_breaking',
  'downed_line',
  'roof_collapse',
  'flood',
  'other',
  'black_ice',
  'snow',
  'freezing_rain',
  'whiteout',
  'stranded',
];

interface Verdict {
  ok: boolean;
  label: string;
  reason: string;
  score?: number;
}

interface WeatherSnapshot {
  temperature: number;
  apparent: number;
  precipitation: number;
  snowfall: number;
  weatherCode: number;
  wind: number;
  gusts: number;
  humidity: number;
  dewPoint: number;
  time: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

async function fetchWeather(lat: number, lng: number): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lng.toFixed(4),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    timezone: 'GMT',
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
  const data = await response.json();
  const current = data.current;
  if (!current) throw new Error('Weather service returned no current conditions');
  return {
    temperature: current.temperature_2m,
    apparent: current.apparent_temperature,
    precipitation: current.precipitation,
    snowfall: current.snowfall,
    weatherCode: current.weather_code,
    wind: current.wind_speed_10m,
    gusts: current.wind_gusts_10m,
    humidity: current.relative_humidity_2m,
    dewPoint: current.dew_point_2m,
    time: `${current.time}Z`,
  };
}

async function askModel(system: string, user: string): Promise<Verdict> {
  const apiKey = Deno.env.get('AI_API_KEY');
  if (!apiKey) throw new Error('AI provider is not configured');
  const apiUrl = Deno.env.get('AI_API_URL') ?? 'https://api.openai.com/v1/chat/completions';
  const model = Deno.env.get('AI_MODEL') ?? 'gpt-4o-mini';

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI provider returned ${response.status}: ${detail.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? '{}';
  const parsed = JSON.parse(String(content).replace(/^```json\s*|```$/g, '').trim());
  return {
    ok: Boolean(parsed.ok),
    label: String(parsed.label ?? (parsed.ok ? 'Plausible' : 'Not plausible')),
    reason: String(parsed.reason ?? ''),
    score: typeof parsed.score === 'number' ? parsed.score : undefined,
  };
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const type = String(body.type ?? '');
  const description = String(body.description ?? '').slice(0, 1200);
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);

  if (!REPORT_TYPES.includes(type)) return json({ error: 'Unknown report type' }, 422);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return json({ error: 'Invalid coordinates' }, 422);
  }
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return json({ error: 'Coordinates are out of range' }, 422);
  }

  let weather: WeatherSnapshot | null = null;
  try {
    weather = await fetchWeather(latitude, longitude);
  } catch {
    // The weather model can still run from the report text, but we flag the gap.
  }

  try {
    const model1 = await askModel(
      'You are the report-coherence model for FrostSense, a winter hazard map. Decide whether a community report is coherent enough to show to the public. A coherent report names a winter hazard, a plausible location and a specific observation. Reject spam, advertising links, gibberish, threats and non-winter content. Return strict JSON: {"ok": boolean, "label": "Plausible" | "Not plausible", "reason": string, "score": number between 0 and 1}.',
      `Report type: ${type}\nCoordinates: ${latitude}, ${longitude}\nDescription: ${description || '(no description)'}`,
    );

    const model2 = await askModel(
      'You are the weather-context model for FrostSense. Compare a community winter-hazard report with live weather at the same coordinates. Decide whether the hazard is physically plausible right now. Consider temperature, apparent temperature, precipitation, snowfall, wind, gusts, humidity and dew point. A report can still be plausible in marginal conditions, but explain the reasoning. Return strict JSON: {"ok": boolean, "label": "Weather matches" | "Weather contradicts", "reason": string}.',
      `Report type: ${type}\nDescription: ${description || '(no description)'}\nLive weather: ${JSON.stringify(weather)}`,
    );

    const status =
      model1.ok && model2.ok ? 'verified' : !model1.ok && !model2.ok ? 'rejected' : 'inconclusive';

    const verification = {
      status,
      model1,
      model2,
      weather,
      engine: 'edge-llm',
      checkedAt: new Date().toISOString(),
    };

    const reportId = body.report_id ? String(body.report_id) : null;
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (reportId && supabaseUrl && serviceKey) {
      const supabase = createClient(supabaseUrl, serviceKey);
      await supabase
        .from('hazard_reports')
        .update({
          confidence: status === 'verified' ? 'verified' : 'reported',
          status: status === 'rejected' ? 'rejected' : 'active',
          ai_verification: verification,
        })
        .eq('id', reportId);
    }

    return json(verification);
  } catch (error) {
    return json(
      {
        error: 'AI verification unavailable',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      503,
    );
  }
});
