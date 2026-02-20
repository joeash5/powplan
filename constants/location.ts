/**
 * Location tracking constants optimized for battery efficiency
 */

// Update intervals (in milliseconds)
export const LOCATION_INTERVALS = {
  MOVING: 30000, // 30 seconds when moving
  STOPPED: 300000, // 5 minutes when stopped
  BACKGROUND: 600000, // 10 minutes in background
} as const;

// Speed thresholds (in m/s)
export const SPEED_THRESHOLDS = {
  MOVING: 2.0, // ~7 km/h - considered moving
  STOPPED: 0.5, // ~1.8 km/h - considered stopped
} as const;

// Location accuracy settings
export const LOCATION_ACCURACY = {
  FOREGROUND: 'balanced' as const, // Balanced accuracy for battery efficiency
  BACKGROUND: 'low' as const, // Lower accuracy in background
} as const;

// Geofencing radius (in meters)
export const GEOFENCE_RADIUS = 100; // 100m radius for significant location changes

// Lift detection
export const LIFT_DETECTION = {
  STATIONARY_TIME: 120000, // 2 minutes stationary
  ELEVATION_CHANGE_THRESHOLD: 50, // 50m elevation change suggests lift
} as const;

// Maximum age for location data (in milliseconds)
export const LOCATION_MAX_AGE = 300000; // 5 minutes - consider stale after this
