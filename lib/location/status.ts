import { LocationStatus } from '@/types/location';
import { LocationUpdate } from '@/types/location';
import { SPEED_THRESHOLDS } from '@/constants/location';

/**
 * Infer location status from speed
 */
export function inferStatus(speed: number | null): LocationStatus {
  if (speed === null) return 'stopped';
  
  if (speed > SPEED_THRESHOLDS.MOVING) {
    return 'moving';
  } else if (speed < SPEED_THRESHOLDS.STOPPED) {
    return 'stopped';
  } else {
    // Between thresholds - use previous status or default to stopped
    return 'stopped';
  }
}

/**
 * Calculate speed between two location points (m/s)
 */
export function calculateSpeed(
  lat1: number,
  lon1: number,
  time1: Date,
  lat2: number,
  lon2: number,
  time2: Date
): number {
  const timeDiff = (time2.getTime() - time1.getTime()) / 1000; // seconds
  if (timeDiff <= 0) return 0;

  // Haversine formula for distance
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // distance in meters

  return distance / timeDiff; // speed in m/s
}

/**
 * Check if location update is significant enough to process
 */
export function isSignificantUpdate(
  prev: LocationUpdate | null,
  current: LocationUpdate
): boolean {
  if (!prev) return true;

  const distance = calculateSpeed(
    prev.latitude,
    prev.longitude,
    prev.timestamp,
    current.latitude,
    current.longitude,
    current.timestamp
  ) * ((current.timestamp.getTime() - prev.timestamp.getTime()) / 1000);

  // Update if moved more than 10 meters or time difference is significant
  return distance > 10 || (current.timestamp.getTime() - prev.timestamp.getTime()) > 30000;
}
