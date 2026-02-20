import { MAPBOX_CONFIG } from '@/constants/config';

export interface GeocodedPlace {
  id: string;
  place_name: string;
  text: string;
  latitude: number;
  longitude: number;
}

interface MapboxFeature {
  id: string;
  type: string;
  place_type: string[];
  text: string;
  place_name: string;
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface MapboxGeocodingResponse {
  type: string;
  query: string[];
  features: MapboxFeature[];
}

/**
 * Forward geocode a place name (e.g. "Tignes", "Cervinia") to get coordinates
 * and a confirmed display name. Uses Mapbox Geocoding API.
 */
export async function searchPlaces(query: string): Promise<GeocodedPlace[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const token = MAPBOX_CONFIG.accessToken;
  if (!token) {
    console.warn('Mapbox access token not set - geocoding disabled');
    return [];
  }

  try {
    const url = new URL('https://api.mapbox.com/geocoding/v5/mapbox.places/' + encodeURIComponent(trimmed) + '.json');
    url.searchParams.set('access_token', token);
    url.searchParams.set('limit', '6');
    url.searchParams.set('types', 'place,locality,region,poi');

    const res = await fetch(url.toString());
    if (!res.ok) {
      if (res.status === 401 || token === 'your-mapbox-token-here') {
        console.warn('Mapbox: invalid or placeholder token. Add a real token to .env (see SETUP or README).');
      } else {
        console.warn('Mapbox geocoding failed:', res.status, await res.text().catch(() => ''));
      }
      return [];
    }

    const data: MapboxGeocodingResponse = await res.json();
    if (!data.features?.length) return [];

    return data.features.map((f) => ({
      id: f.id,
      place_name: f.place_name,
      text: f.text,
      latitude: f.geometry.coordinates[1],
      longitude: f.geometry.coordinates[0],
    }));
  } catch (e) {
    console.warn('Geocoding unavailable:', e instanceof Error ? e.message : e);
    return [];
  }
}
