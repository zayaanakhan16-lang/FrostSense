import type { AiVerification, Confidence, Hazard, ReportType } from './types';
import { REPORT_TYPE_META, reportSeverity } from './hazardMeta';

interface SeedLocation {
  city: string;
  country: string;
  lat: number;
  lng: number;
}

const LOCATIONS: SeedLocation[] = [
  { city: 'Anchorage', country: 'United States', lat: 61.2181, lng: -149.9003 },
  { city: 'Fairbanks', country: 'United States', lat: 64.8378, lng: -147.7164 },
  { city: 'Juneau', country: 'United States', lat: 58.3019, lng: -134.4197 },
  { city: 'Seattle', country: 'United States', lat: 47.6062, lng: -122.3321 },
  { city: 'Portland', country: 'United States', lat: 45.5152, lng: -122.6784 },
  { city: 'San Francisco', country: 'United States', lat: 37.7749, lng: -122.4194 },
  { city: 'Denver', country: 'United States', lat: 39.7392, lng: -104.9903 },
  { city: 'Salt Lake City', country: 'United States', lat: 40.7608, lng: -111.891 },
  { city: 'Minneapolis', country: 'United States', lat: 44.9778, lng: -93.265 },
  { city: 'Chicago', country: 'United States', lat: 41.8781, lng: -87.6298 },
  { city: 'Detroit', country: 'United States', lat: 42.3314, lng: -83.0458 },
  { city: 'Buffalo', country: 'United States', lat: 42.8864, lng: -78.8784 },
  { city: 'Boston', country: 'United States', lat: 42.3601, lng: -71.0589 },
  { city: 'New York', country: 'United States', lat: 40.7128, lng: -74.006 },
  { city: 'Philadelphia', country: 'United States', lat: 39.9526, lng: -75.1652 },
  { city: 'Washington', country: 'United States', lat: 38.9072, lng: -77.0369 },
  { city: 'Raleigh', country: 'United States', lat: 35.7796, lng: -78.6382 },
  { city: 'Atlanta', country: 'United States', lat: 33.749, lng: -84.388 },
  { city: 'Dallas', country: 'United States', lat: 32.7767, lng: -96.797 },
  { city: 'Oklahoma City', country: 'United States', lat: 35.4676, lng: -97.5164 },
  { city: 'Kansas City', country: 'United States', lat: 39.0997, lng: -94.5786 },
  { city: 'St. Louis', country: 'United States', lat: 38.627, lng: -90.1994 },
  { city: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832 },
  { city: 'Montreal', country: 'Canada', lat: 45.5019, lng: -73.5674 },
  { city: 'Quebec City', country: 'Canada', lat: 46.8139, lng: -71.208 },
  { city: 'Winnipeg', country: 'Canada', lat: 49.8951, lng: -97.1384 },
  { city: 'Calgary', country: 'Canada', lat: 51.0447, lng: -114.0719 },
  { city: 'Edmonton', country: 'Canada', lat: 53.5461, lng: -113.4938 },
  { city: 'Vancouver', country: 'Canada', lat: 49.2827, lng: -123.1207 },
  { city: 'Halifax', country: 'Canada', lat: 44.6488, lng: -63.5752 },
  { city: 'Reykjavik', country: 'Iceland', lat: 64.1466, lng: -21.9426 },
  { city: 'Oslo', country: 'Norway', lat: 59.9139, lng: 10.7522 },
  { city: 'Stockholm', country: 'Sweden', lat: 59.3293, lng: 18.0686 },
  { city: 'Helsinki', country: 'Finland', lat: 60.1699, lng: 24.9384 },
  { city: 'Copenhagen', country: 'Denmark', lat: 55.6761, lng: 12.5683 },
  { city: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.405 },
  { city: 'Munich', country: 'Germany', lat: 48.1351, lng: 11.582 },
  { city: 'Warsaw', country: 'Poland', lat: 52.2297, lng: 21.0122 },
  { city: 'Prague', country: 'Czechia', lat: 50.0755, lng: 14.4378 },
  { city: 'Vienna', country: 'Austria', lat: 48.2082, lng: 16.3738 },
  { city: 'Zurich', country: 'Switzerland', lat: 47.3769, lng: 8.5417 },
  { city: 'Milan', country: 'Italy', lat: 45.4642, lng: 9.19 },
  { city: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
  { city: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278 },
  { city: 'Dublin', country: 'Ireland', lat: 53.3498, lng: -6.2603 },
  { city: 'Edinburgh', country: 'United Kingdom', lat: 55.9533, lng: -3.1883 },
  { city: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lng: 4.9041 },
  { city: 'Brussels', country: 'Belgium', lat: 50.8503, lng: 4.3517 },
  { city: 'Kyiv', country: 'Ukraine', lat: 50.4501, lng: 30.5234 },
  { city: 'Moscow', country: 'Russia', lat: 55.7558, lng: 37.6173 },
  { city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
  { city: 'Sapporo', country: 'Japan', lat: 43.0618, lng: 141.3545 },
  { city: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978 },
  { city: 'Beijing', country: 'China', lat: 39.9042, lng: 116.4074 },
  { city: 'Harbin', country: 'China', lat: 45.8038, lng: 126.535 },
  { city: 'Ulaanbaatar', country: 'Mongolia', lat: 47.8864, lng: 106.9057 },
  { city: 'Almaty', country: 'Kazakhstan', lat: 43.222, lng: 76.8512 },
  { city: 'Novosibirsk', country: 'Russia', lat: 55.0084, lng: 82.9357 },
  { city: 'Yakutsk', country: 'Russia', lat: 62.0355, lng: 129.6755 },
  { city: 'Irkutsk', country: 'Russia', lat: 52.2871, lng: 104.305 },
  { city: 'Kabul', country: 'Afghanistan', lat: 34.5553, lng: 69.2075 },
  { city: 'Tehran', country: 'Iran', lat: 35.6892, lng: 51.389 },
  { city: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784 },
  { city: 'Ankara', country: 'Turkey', lat: 39.9334, lng: 32.8597 },
  { city: 'Tbilisi', country: 'Georgia', lat: 41.7151, lng: 44.8271 },
  { city: 'Yerevan', country: 'Armenia', lat: 40.1792, lng: 44.4991 },
  { city: 'Kathmandu', country: 'Nepal', lat: 27.7172, lng: 85.324 },
  { city: 'Srinagar', country: 'India', lat: 34.0837, lng: 74.7973 },
];

const EXTRA_LOCATIONS: Array<[string, string, number, number]> = [
  ['Milwaukee', 'United States', 43.0389, -87.9065],
  ['Madison', 'United States', 43.0731, -89.4012],
  ['Green Bay', 'United States', 44.5133, -88.0133],
  ['Duluth', 'United States', 46.7867, -92.1005],
  ['Fargo', 'United States', 46.8772, -96.7898],
  ['Bismarck', 'United States', 46.8083, -100.7837],
  ['Rapid City', 'United States', 44.0805, -103.231],
  ['Cheyenne', 'United States', 41.14, -104.8202],
  ['Billings', 'United States', 45.7833, -108.5007],
  ['Missoula', 'United States', 46.8721, -113.994],
  ['Boise', 'United States', 43.615, -116.2023],
  ['Spokane', 'United States', 47.6588, -117.426],
  ['Tacoma', 'United States', 47.2529, -122.4443],
  ['Eugene', 'United States', 44.0521, -123.0868],
  ['Reno', 'United States', 39.5296, -119.8138],
  ['Sacramento', 'United States', 38.5816, -121.4944],
  ['Flagstaff', 'United States', 35.1983, -111.6513],
  ['Albuquerque', 'United States', 35.0844, -106.6504],
  ['Amarillo', 'United States', 35.222, -101.8313],
  ['Wichita', 'United States', 37.6872, -97.3301],
  ['Omaha', 'United States', 41.2565, -95.9345],
  ['Des Moines', 'United States', 41.5868, -93.625],
  ['Indianapolis', 'United States', 39.7684, -86.1581],
  ['Cleveland', 'United States', 41.4993, -81.6944],
  ['Pittsburgh', 'United States', 40.4406, -79.9959],
  ['Syracuse', 'United States', 43.0481, -76.1474],
  ['Albany', 'United States', 42.6526, -73.7562],
  ['Portland', 'United States', 43.6591, -70.2568],
  ['Bangor', 'United States', 44.8016, -68.7712],
  ['Saguenay', 'Canada', 48.4281, -71.0681],
  ['Thunder Bay', 'Canada', 48.3809, -89.2477],
  ['Saskatoon', 'Canada', 52.1332, -106.67],
  ['Regina', 'Canada', 50.4452, -104.6189],
  ['Whitehorse', 'Canada', 60.7212, -135.0568],
  ['Yellowknife', 'Canada', 62.454, -114.3718],
  ['Iqaluit', 'Canada', 63.7467, -68.517],
  ['Nuuk', 'Greenland', 64.1835, -51.7216],
  ['Manchester', 'United Kingdom', 53.4808, -2.2426],
  ['Birmingham', 'United Kingdom', 52.4862, -1.8904],
  ['Glasgow', 'United Kingdom', 55.8642, -4.2518],
  ['Hamburg', 'Germany', 53.5511, 9.9937],
  ['Cologne', 'Germany', 50.9375, 6.9603],
  ['Frankfurt', 'Germany', 50.1109, 8.6821],
  ['Stuttgart', 'Germany', 48.7758, 9.1829],
  ['Marseille', 'France', 43.2965, 5.3698],
  ['Lyon', 'France', 45.764, 4.8357],
  ['Toulouse', 'France', 43.6047, 1.4442],
  ['Madrid', 'Spain', 40.4168, -3.7038],
  ['Barcelona', 'Spain', 41.3874, 2.1686],
  ['Valencia', 'Spain', 39.4699, -0.3763],
  ['Rome', 'Italy', 41.9028, 12.4964],
  ['Naples', 'Italy', 40.8518, 14.2681],
  ['Turin', 'Italy', 45.0703, 7.6869],
  ['Budapest', 'Hungary', 47.4979, 19.0402],
  ['Bucharest', 'Romania', 44.4268, 26.1025],
  ['Sofia', 'Bulgaria', 42.6977, 23.3219],
  ['Zagreb', 'Croatia', 45.815, 15.9819],
  ['Belgrade', 'Serbia', 44.7866, 20.4489],
  ['Athens', 'Greece', 37.9838, 23.7275],
  ['Minsk', 'Belarus', 53.9006, 27.559],
  ['Chisinau', 'Moldova', 47.0105, 28.8638],
  ['Vilnius', 'Lithuania', 54.6872, 25.2797],
  ['Riga', 'Latvia', 56.9496, 24.1052],
  ['Tallinn', 'Estonia', 59.437, 24.7536],
  ['Gothenburg', 'Sweden', 57.7089, 11.9746],
  ['Bergen', 'Norway', 60.3913, 5.3221],
  ['Trondheim', 'Norway', 63.4305, 10.3951],
  ['Malmo', 'Sweden', 55.605, 13.0038],
  ['Aarhus', 'Denmark', 56.1629, 10.2039],
  ['Tampere', 'Finland', 61.4978, 23.761],
  ['Oulu', 'Finland', 65.0121, 25.4651],
  ['Murmansk', 'Russia', 68.9585, 33.0827],
  ['Arkhangelsk', 'Russia', 64.5393, 40.5182],
  ['Kazan', 'Russia', 55.7963, 49.1088],
  ['Yekaterinburg', 'Russia', 56.8389, 60.6057],
  ['Omsk', 'Russia', 54.9885, 73.3242],
  ['Krasnoyarsk', 'Russia', 56.0153, 92.8932],
  ['Vladivostok', 'Russia', 43.1332, 131.9113],
  ['Pyongyang', 'North Korea', 39.0392, 125.7625],
  ['Busan', 'South Korea', 35.1796, 129.0756],
  ['Incheon', 'South Korea', 37.4563, 126.7052],
  ['Niigata', 'Japan', 37.9161, 139.0364],
  ['Aomori', 'Japan', 40.8222, 140.7474],
  ['Hakodate', 'Japan', 41.7687, 140.7288],
  ['Asahikawa', 'Japan', 43.7708, 142.3648],
  ['Wakkanai', 'Japan', 45.4094, 141.6739],
  ['Urumqi', 'China', 43.8256, 87.6168],
  ['Lhasa', 'China', 29.652, 91.1721],
  ['Xining', 'China', 36.6171, 101.7782],
  ['Lanzhou', 'China', 36.0611, 103.8343],
  ['Xian', 'China', 34.3416, 108.9398],
  ['Taiyuan', 'China', 37.8706, 112.5489],
  ['Shijiazhuang', 'China', 38.0428, 114.5149],
  ['Jinan', 'China', 36.6512, 117.1201],
  ['Qingdao', 'China', 36.0671, 120.3826],
  ['Shenyang', 'China', 41.8057, 123.4315],
  ['Changchun', 'China', 43.8171, 125.3235],
  ['Qiqihar', 'China', 47.3543, 123.918],
  ['Darkhan', 'Mongolia', 49.4869, 105.9229],
  ['Bishkek', 'Kyrgyzstan', 42.8746, 74.5698],
  ['Tashkent', 'Uzbekistan', 41.2995, 69.2401],
  ['Dushanbe', 'Tajikistan', 38.5598, 68.787],
  ['Herat', 'Afghanistan', 34.3529, 62.204],
  ['Mashhad', 'Iran', 36.2605, 59.6168],
  ['Tabriz', 'Iran', 38.0962, 46.2738],
  ['Erzurum', 'Turkey', 39.9043, 41.2679],
  ['Van', 'Turkey', 38.4891, 43.4089],
  ['Leh', 'India', 34.1526, 77.5771],
  ['Shimla', 'India', 31.1048, 77.1734],
  ['Dehradun', 'India', 30.3165, 78.0322],
  ['Pokhara', 'Nepal', 28.2096, 83.9856],
  ['Thimphu', 'Bhutan', 27.4728, 89.639],
  ['Chuncheon', 'South Korea', 37.8813, 127.7298],
  ['Kushiro', 'Japan', 42.9849, 144.3818],
];

const TYPE_SEQUENCE: ReportType[] = [
  'car_accident',
  'extreme_cold',
  'flood',
  'ice_breaking',
  'snow',
  'freezing_rain',
  'car_snowed',
  'frostbite',
  'downed_line',
  'roof_collapse',
  'whiteout',
];

function descriptionFor(type: ReportType, city: string, country: string): string {
  switch (type) {
    case 'car_accident':
      return `Multiple vehicles are sliding on ice near ${city}. Emergency crews are on scene and traffic is moving slowly.`;
    case 'car_snowed':
      return `A car is buried in a snowbank on the shoulder near ${city}. The driver is safe but the vehicle cannot move.`;
    case 'extreme_cold':
      return `Dangerous wind chill is settling over ${city}. Exposed skin can freeze quickly; warming space is open downtown.`;
    case 'frostbite':
      return `Frostbite risk is rising in ${city}. Several people are being treated for numb fingers and exposed skin.`;
    case 'flood':
      return `Ice-jam flooding is covering low roads around ${city}, ${country}. Do not drive through standing water.`;
    case 'ice_breaking':
      return `Thin ice is breaking on a frozen lake near ${city}. People have been warned to stay off the surface.`;
    case 'snow':
      return `Heavy snow is piling up across ${city}. Side streets are becoming impassable and plows are behind schedule.`;
    case 'freezing_rain':
      return `Freezing rain is glazing bridges and overpasses around ${city}. untreated surfaces are extremely slick.`;
    case 'whiteout':
      return `Whiteout conditions are reducing visibility to near zero outside ${city}. Travel is not recommended.`;
    case 'downed_line':
      return `A power line is down across a road near ${city}. The area is closed while utility crews respond.`;
    case 'roof_collapse':
      return `A roof is sagging under heavy snow load in ${city}. The building has been evacuated as a precaution.`;
    case 'black_ice':
      return `Black ice is forming on untreated roads around ${city}. Several drivers have reported losing traction.`;
    case 'stranded':
      return `A driver is stranded in drifting snow near ${city}. The vehicle is off the road and waiting for rescue.`;
    default:
      return `A winter hazard is affecting ${city}, ${country}. Conditions are being monitored by local responders.`;
  }
}

function instructionFor(type: ReportType): string | undefined {
  switch (type) {
    case 'extreme_cold':
    case 'frostbite':
      return 'Limit time outdoors, cover exposed skin, and check on neighbors who may need help.';
    case 'flood':
      return 'Never drive through flooded roads. Turn around, do not drown.';
    case 'ice_breaking':
      return 'Stay off the ice. Cold water shock is immediate and dangerous.';
    case 'car_accident':
    case 'car_snowed':
    case 'whiteout':
      return 'Stay with your vehicle if it is safe, keep the exhaust clear, and call for help.';
    default:
      return undefined;
  }
}

function confidenceFor(index: number): Confidence {
  if (index % 7 === 0) return 'confirmed';
  if (index % 5 === 0) return 'reported';
  return 'verified';
}

function verificationFor(index: number, confidence: Confidence): AiVerification {
  const checkedAt = new Date(Date.now() - index * 60_000).toISOString();
  const bothPass = confidence !== 'reported';
  return {
    status: bothPass ? 'verified' : 'inconclusive',
    engine: 'on-device',
    checkedAt,
    model1: {
      ok: true,
      label: 'Plausible',
      reason: 'Specific winter hazard, usable coordinates and a coherent local observation.',
      score: 0.92,
    },
    model2: {
      ok: bothPass,
      label: bothPass ? 'Weather matches' : 'Weather contradicts',
      reason: bothPass
        ? 'Live temperature, precipitation and wind are consistent with the reported hazard.'
        : 'Live conditions do not fully support this report; it stays visible as Reported for review.',
      score: bothPass ? 0.88 : 0.38,
    },
  };
}

const SEED_NOW = Date.now();

const ALL_LOCATIONS: SeedLocation[] = [
  ...LOCATIONS,
  ...EXTRA_LOCATIONS.map(([city, country, lat, lng]) => ({ city, country, lat, lng })),
];

export const SEED_INCIDENTS: Hazard[] = ALL_LOCATIONS.map((location, index) => {
  const type = TYPE_SEQUENCE[index % TYPE_SEQUENCE.length];
  const confidence = confidenceFor(index);
  const verification = verificationFor(index, confidence);
  const id = `seed-report-${index + 1}`;
  const createdAt = new Date(SEED_NOW - ((index * 11) % 350) * 60_000).toISOString();
  const sources =
    confidence === 'confirmed'
      ? ['Community', 'Open-Meteo', 'NWS']
      : confidence === 'verified'
        ? ['Community', 'Open-Meteo']
        : ['Community'];
  const description = descriptionFor(type, location.city, location.country);
  return {
    id: `seed:${id}`,
    layer: 'report',
    type,
    title: `${REPORT_TYPE_META[type].label} in ${location.city}`,
    description,
    instruction: instructionFor(type),
    severity: reportSeverity(type),
    confidence,
    sources,
    lat: location.lat,
    lng: location.lng,
    areaDesc: `${location.city}, ${location.country}`,
    createdAt,
    demo: true,
    aiVerification: verification,
    report: {
      id,
      type,
      description,
      latitude: location.lat,
      longitude: location.lng,
      confidence,
      ai_verification: verification,
      status: 'active',
      created_at: createdAt,
    },
  };
});

interface ResourceSeed extends SeedLocation {
  kind: 'shelter' | 'hospital' | 'rescue';
  name: string;
  description: string;
}

const RESOURCE_SEEDS: ResourceSeed[] = [
  { city: 'Anchorage', country: 'United States', lat: 61.2181, lng: -149.9003, kind: 'shelter', name: 'Anchorage Winter Warming Center', description: 'Overnight warming space, hot meals and winter clothing.' },
  { city: 'Chicago', country: 'United States', lat: 41.8781, lng: -87.6298, kind: 'shelter', name: 'Chicago Loop Warming Center', description: 'Walk-in warming center with charging stations and blankets.' },
  { city: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, kind: 'shelter', name: 'Toronto Downtown Winter Shelter', description: 'Emergency overnight shelter and warm referral desk.' },
  { city: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.405, kind: 'shelter', name: 'Berlin Winterhilfe Shelter', description: 'Cold-weather shelter with medical check-in and warm drinks.' },
  { city: 'Warsaw', country: 'Poland', lat: 52.2297, lng: 21.0122, kind: 'shelter', name: 'Warsaw Central Warming Point', description: 'Day and night warming point near the central station.' },
  { city: 'Sapporo', country: 'Japan', lat: 43.0618, lng: 141.3545, kind: 'shelter', name: 'Sapporo Snow Relief Center', description: 'Warming center for residents during heavy snow events.' },
  { city: 'Ulaanbaatar', country: 'Mongolia', lat: 47.8864, lng: 106.9057, kind: 'shelter', name: 'Ulaanbaatar Winter Refuge', description: 'Heated refuge for families during extreme cold.' },
  { city: 'Oslo', country: 'Norway', lat: 59.9139, lng: 10.7522, kind: 'shelter', name: 'Oslo Vinterhus', description: 'Warming house with overnight capacity and hot food.' },
  { city: 'Denver', country: 'United States', lat: 39.7392, lng: -104.9903, kind: 'hospital', name: 'Denver General Hospital', description: '24/7 emergency department and cold-exposure treatment.' },
  { city: 'Montreal', country: 'Canada', lat: 45.5019, lng: -73.5674, kind: 'hospital', name: 'Montreal Central Hospital', description: 'Emergency care, trauma bay and warming reception.' },
  { city: 'Boston', country: 'United States', lat: 42.3601, lng: -71.0589, kind: 'hospital', name: 'Boston Harbor Medical Center', description: 'Emergency department with frostbite and hypothermia care.' },
  { city: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, kind: 'hospital', name: 'London North Emergency Hospital', description: 'Major emergency department and urgent care intake.' },
  { city: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522, kind: 'hospital', name: 'Paris Centre Hospitalier', description: '24-hour emergency and winter injury treatment.' },
  { city: 'Helsinki', country: 'Finland', lat: 60.1699, lng: 24.9384, kind: 'hospital', name: 'Helsinki Winter Medical Center', description: 'Cold-weather injury unit and emergency care.' },
  { city: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978, kind: 'hospital', name: 'Seoul Metro Emergency Hospital', description: 'Emergency department with trauma and burn care.' },
  { city: 'Almaty', country: 'Kazakhstan', lat: 43.222, lng: 76.8512, kind: 'hospital', name: 'Almaty Mountain Medical Center', description: 'Emergency care for mountain and cold-weather incidents.' },
  { city: 'Seattle', country: 'United States', lat: 47.6062, lng: -122.3321, kind: 'rescue', name: 'Seattle Mountain Rescue', description: 'Volunteer rescue team for snow, ice and backcountry incidents.' },
  { city: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, kind: 'rescue', name: 'New York Winter Response Unit', description: 'Citywide cold-weather outreach and emergency transport.' },
  { city: 'Calgary', country: 'Canada', lat: 51.0447, lng: -114.0719, kind: 'rescue', name: 'Calgary Snow Rescue', description: 'Roadside rescue and welfare checks during blizzards.' },
  { city: 'Munich', country: 'Germany', lat: 48.1351, lng: 11.582, kind: 'rescue', name: 'Munich Alpine Rescue', description: 'Mountain rescue and avalanche response team.' },
  { city: 'Kyiv', country: 'Ukraine', lat: 50.4501, lng: 30.5234, kind: 'rescue', name: 'Kyiv Winter Relief Team', description: 'Emergency heating, transport and welfare support.' },
  { city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, kind: 'rescue', name: 'Tokyo Snow Response', description: 'Rapid response for snowbound vehicles and falls.' },
  { city: 'Novosibirsk', country: 'Russia', lat: 55.0084, lng: 82.9357, kind: 'rescue', name: 'Novosibirsk Cold Response', description: 'Cold-weather rescue and emergency warming transport.' },
  { city: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784, kind: 'rescue', name: 'Istanbul Winter Rescue', description: 'Urban rescue team for snow and ice emergencies.' },
];

const RESOURCE_OFFSETS = [
  [0.018, 0.022],
  [-0.016, 0.018],
  [0.012, -0.02],
  [-0.02, -0.014],
];

export const SEED_RESOURCES: Hazard[] = RESOURCE_SEEDS.map((resource, index) => {
  const [latOffset, lngOffset] = RESOURCE_OFFSETS[index % RESOURCE_OFFSETS.length];
  return {
    id: `seed-resource-${index + 1}`,
    layer: 'resource',
    type: resource.kind,
    title: resource.name,
    description: resource.description,
    severity: 'info',
    confidence: 'confirmed',
    sources: [resource.kind === 'shelter' ? 'FEMA' : 'Local'],
    lat: resource.lat + latOffset,
    lng: resource.lng + lngOffset,
    areaDesc: `${resource.city}, ${resource.country}`,
    createdAt: new Date(SEED_NOW).toISOString(),
  };
});
