// Patch R54 (2026-05-27) — Round 30 T9 fix: Climate-aware fluid advisory.
// Rajasthan / Gujarat / Delhi summer can hit 45-48°C. The HFTR protocol's
// 9 AM – 1 PM liquid-only phase combined with extreme heat + diuretic meds
// (Ramipril, common in post-MI patients) creates real dehydration risk —
// especially in elderly patients.
//
// Light v1 mandate forbids network APIs, so we use a SIMPLE month + region
// lookup table (no API call, no geolocation pings). Patient declares hometown
// at onboarding; we map to climate zone; advisory triggers in peak summer.

export type ClimateZone =
  | 'desert_north'      // Rajasthan, Gujarat, parts of Haryana, Delhi (≤48°C summer)
  | 'plains_north'      // UP, Punjab, Bihar, MP (≤45°C summer)
  | 'plains_south'      // AP, TN, Karnataka inland (≤42°C summer)
  | 'coastal'           // Mumbai, Kerala, coastal Karnataka, Goa (≤38°C, high humidity)
  | 'hill'              // Shimla, Manali, Ooty, Darjeeling (≤30°C summer)
  | 'east'              // Bengal, Odisha, Northeast (≤38°C, high humidity)
  | 'unknown';

interface ClimateAdvisory {
  zone: ClimateZone;
  peakSummerMonth: boolean;
  /** True if patient should modify HFTR liquid phase (shorten IF, add ORS) */
  shouldShortenFasting: boolean;
  /** Patient-facing message (1-2 sentences) */
  message: string;
}

// City → climate zone lookup. Simple keyword match. Patient enters their city.
const CITY_TO_ZONE: Record<string, ClimateZone> = {
  // Desert north
  jaipur: 'desert_north', jodhpur: 'desert_north', udaipur: 'desert_north',
  ajmer: 'desert_north', bikaner: 'desert_north', kota: 'desert_north',
  ahmedabad: 'desert_north', surat: 'desert_north', vadodara: 'desert_north',
  rajkot: 'desert_north', gandhinagar: 'desert_north',
  delhi: 'desert_north', 'new delhi': 'desert_north', gurgaon: 'desert_north',
  gurugram: 'desert_north', noida: 'desert_north', faridabad: 'desert_north',
  chandigarh: 'desert_north',

  // Plains north
  lucknow: 'plains_north', kanpur: 'plains_north', agra: 'plains_north',
  varanasi: 'plains_north', allahabad: 'plains_north', prayagraj: 'plains_north',
  ludhiana: 'plains_north', amritsar: 'plains_north', jalandhar: 'plains_north',
  patna: 'plains_north', gaya: 'plains_north',
  bhopal: 'plains_north', indore: 'plains_north', gwalior: 'plains_north',
  jabalpur: 'plains_north', raipur: 'plains_north',

  // Plains south
  hyderabad: 'plains_south', secunderabad: 'plains_south',
  bangalore: 'plains_south', bengaluru: 'plains_south', mysore: 'plains_south',
  mysuru: 'plains_south', hubli: 'plains_south', davanagere: 'plains_south',
  chennai: 'plains_south', madurai: 'plains_south', coimbatore: 'plains_south',
  tiruchirappalli: 'plains_south', trichy: 'plains_south', salem: 'plains_south',
  vijayawada: 'plains_south', visakhapatnam: 'plains_south', vizag: 'plains_south',
  warangal: 'plains_south', guntur: 'plains_south', tirupati: 'plains_south',

  // Coastal
  mumbai: 'coastal', pune: 'coastal', nashik: 'coastal', nagpur: 'plains_north',
  navi_mumbai: 'coastal', 'navi mumbai': 'coastal', thane: 'coastal',
  kochi: 'coastal', cochin: 'coastal', thiruvananthapuram: 'coastal',
  trivandrum: 'coastal', kozhikode: 'coastal', calicut: 'coastal',
  mangalore: 'coastal', mangaluru: 'coastal', udupi: 'coastal',
  goa: 'coastal', panaji: 'coastal', margao: 'coastal',

  // Hill
  shimla: 'hill', manali: 'hill', dharamshala: 'hill',
  dehradun: 'hill', mussoorie: 'hill', nainital: 'hill',
  ooty: 'hill', kodaikanal: 'hill', munnar: 'hill',
  darjeeling: 'hill', gangtok: 'hill', shillong: 'hill',
  srinagar: 'hill', leh: 'hill',

  // East
  kolkata: 'east', calcutta: 'east', howrah: 'east',
  bhubaneswar: 'east', cuttack: 'east', puri: 'east',
  guwahati: 'east', imphal: 'east', agartala: 'east',
  ranchi: 'east', jamshedpur: 'east',
};

const PEAK_SUMMER_MONTHS = [3, 4, 5]; // April (3), May (4), June (5) — 0-indexed

const ZONE_LABELS: Record<ClimateZone, string> = {
  desert_north: 'desert / extreme heat zone',
  plains_north: 'northern plains',
  plains_south: 'southern plains',
  coastal: 'coastal / humid',
  hill: 'hill station / temperate',
  east: 'eastern plains / humid',
  unknown: 'your region',
};

export function detectClimateZone(city?: string | null): ClimateZone {
  if (!city) return 'unknown';
  const key = city.trim().toLowerCase();
  return CITY_TO_ZONE[key] ?? 'unknown';
}

export function getClimateAdvisory(city?: string | null, date: Date = new Date()): ClimateAdvisory {
  const zone = detectClimateZone(city);
  const month = date.getMonth();
  const peakSummerMonth = PEAK_SUMMER_MONTHS.includes(month);

  // Only desert_north + plains_north trigger fasting modification in peak summer
  const shouldShortenFasting = peakSummerMonth && (zone === 'desert_north' || zone === 'plains_north');

  let message = '';
  if (shouldShortenFasting) {
    message =
      `Peak summer in the ${ZONE_LABELS[zone]} can reach 45-48°C. The 9 AM – 1 PM liquid-only phase ` +
      `becomes risky in extreme heat — especially for elderly patients on diuretics (ACE inhibitors). ` +
      `Consider: (a) start liquid phase at 8 AM and end by 12 PM, (b) include ORS (1 packet in 1 L water) ` +
      `as one of your liquid options, (c) double your daily water intake (≥4 L), (d) avoid outdoor activity ` +
      `between 11 AM – 4 PM. If you feel dizzy or stop sweating, stop the fast immediately and seek shade.`;
  } else if (peakSummerMonth && zone !== 'hill' && zone !== 'unknown') {
    message =
      `Peak summer — stay well-hydrated (3-3.5 L water daily). Include coconut water and lemon-salt water ` +
      `in your liquid phase. Avoid the outdoor afternoon sun.`;
  } else if (zone === 'coastal' && peakSummerMonth) {
    message =
      `Coastal humidity in peak summer increases fluid loss through sweat even at moderate temperatures. ` +
      `Drink water proactively — don't wait for thirst.`;
  }

  return { zone, peakSummerMonth, shouldShortenFasting, message };
}
