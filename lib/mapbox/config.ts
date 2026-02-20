import { MAPBOX_CONFIG } from '@/constants/config';

/**
 * Initialize Mapbox
 * This should be called before rendering any Mapbox components
 */
export function initializeMapbox(): void {
  if (!MAPBOX_CONFIG.accessToken) {
    console.warn('Mapbox access token not configured');
    return;
  }

  // Mapbox initialization is handled by @rnmapbox/maps
  // The access token should be set via app.json or environment variable
}

/**
 * Get Mapbox style URL
 * Outdoors style: terrain, trails, place labels, contours.
 * Not satellite so it works as a consistent reference in any season (no summer vs winter imagery).
 * Good for ski regions – shows lifts, runs, and POIs where available in map data.
 */
export function getMapboxStyle(): string {
  return 'mapbox://styles/mapbox/outdoors-v12';
}
