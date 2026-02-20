/**
 * Mapbox place_name often ends with country (e.g. "Tignes, Auvergne-Rhône-Alpes, France").
 * Map country name to flag emoji for display.
 */
const COUNTRY_FLAGS: Record<string, string> = {
  france: '🇫🇷',
  italy: '🇮🇹',
  switzerland: '🇨🇭',
  austria: '🇦🇹',
  spain: '🇪🇸',
  andorra: '🇦🇩',
  germany: '🇩🇪',
  slovenia: '🇸🇮',
  bulgaria: '🇧🇬',
  japan: '🇯🇵',
  canada: '🇨🇦',
  'united states': '🇺🇸',
  usa: '🇺🇸',
  'united kingdom': '🇬🇧',
  uk: '🇬🇧',
  norway: '🇳🇴',
  sweden: '🇸🇪',
  finland: '🇫🇮',
  poland: '🇵🇱',
  slovakia: '🇸🇰',
  'czech republic': '🇨🇿',
  romania: '🇷🇴',
  'new zealand': '🇳🇿',
  australia: '🇦🇺',
  argentina: '🇦🇷',
  chile: '🇨🇱',
};

/**
 * Get country flag emoji from a location string (e.g. place_name from geocoding).
 * Uses the last segment after a comma as country, or checks the full string.
 */
export function getCountryFlag(location: string): string {
  if (!location?.trim()) return '';
  const lower = location.trim().toLowerCase();
  const parts = lower.split(',').map((p) => p.trim());
  const lastPart = parts[parts.length - 1];
  if (lastPart && COUNTRY_FLAGS[lastPart]) return COUNTRY_FLAGS[lastPart];
  if (COUNTRY_FLAGS[lower]) return COUNTRY_FLAGS[lower];
  for (const [country, flag] of Object.entries(COUNTRY_FLAGS)) {
    if (lastPart?.includes(country) || lower.includes(country)) return flag;
  }
  return '';
}
