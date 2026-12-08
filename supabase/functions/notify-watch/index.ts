// FrostSense — notify watchers when a hazard lands inside their radius.
// Deploy with: supabase functions deploy notify-watch --no-verify-jwt
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT
// Trigger: Database Webhook on hazard_reports INSERT (payload includes record).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface Report {
  id: string;
  type: string;
  description: string | null;
  latitude: number;
  longitude: number;
  status: string;
}

interface Watch {
  id: string;
  center_lat: number;
  center_lng: number;
  radius_km: number;
  label: string | null;
  push_subscription: PushSubscriptionLike;
}

interface PushSubscriptionLike {
  endpoint: string;
  expirationTime?: number | null;
  keys: { p256dh: string; auth: string };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  const subject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:alerts@frostsense.app';
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!publicKey || !privateKey || !supabaseUrl || !serviceKey) {
    return json({ error: 'Push credentials are not configured' }, 503);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const record = (body.record ?? body) as Record<string, unknown>;
  const reportId = String(record.id ?? body.report_id ?? '');
  if (!reportId) return json({ error: 'A report id is required' }, 422);

  const supabase = createClient(supabaseUrl, serviceKey);
  const { data, error } = await supabase
    .from('hazard_reports')
    .select('id, type, description, latitude, longitude, status')
    .eq('id', reportId)
    .maybeSingle();

  if (error) return json({ error: error.message }, 500);
  const report = data as Report | null;
  if (!report || report.status !== 'active') return json({ sent: 0, reason: 'report not active' });

  const { data: watches, error: watchError } = await supabase
    .from('watched_areas')
    .select('id, center_lat, center_lng, radius_km, label, push_subscription')
    .not('push_subscription', 'is', null);

  if (watchError) return json({ error: watchError.message }, 500);

  webpush.setVapidDetails(subject, publicKey, privateKey);

  let sent = 0;
  let removed = 0;
  for (const watch of (watches ?? []) as Watch[]) {
    const distance = distanceKm(
      watch.center_lat,
      watch.center_lng,
      Number(report.latitude),
      Number(report.longitude),
    );
    if (distance > Number(watch.radius_km)) continue;

    const label = watch.label ?? 'your watched area';
    const typeLabel = report.type.replace(/_/g, ' ');
    const payload = JSON.stringify({
      title: `Winter hazard near ${label}`,
      body:
        report.description?.slice(0, 140) ??
        `A ${typeLabel} report was added ${distance.toFixed(1)} km from ${label}.`,
      url: `/?hazard=report:${report.id}`,
      tag: `frostsense-${report.id}`,
    });

    try {
      await webpush.sendNotification(watch.push_subscription, payload);
      sent += 1;
    } catch (error) {
      const statusCode = (error as { statusCode?: number }).statusCode;
      if (statusCode === 404 || statusCode === 410) {
        await supabase.from('watched_areas').delete().eq('id', watch.id);
        removed += 1;
      }
    }
  }

  return json({ sent, removed });
});
