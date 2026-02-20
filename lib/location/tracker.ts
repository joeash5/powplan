import * as Location from 'expo-location';
import { LocationAccuracy } from 'expo-location';
import { LocationUpdate, LocationStatus } from '@/types/location';
import { LOCATION_INTERVALS, LOCATION_ACCURACY } from '@/constants/location';
import { inferStatus, calculateSpeed, isSignificantUpdate } from './status';

export interface LocationTrackerOptions {
  onLocationUpdate: (update: LocationUpdate & { status: LocationStatus }) => void;
  onError?: (error: Error) => void;
}

class LocationTracker {
  private watchSubscription: Location.LocationSubscription | null = null;
  private lastLocation: LocationUpdate | null = null;
  private updateInterval: number = LOCATION_INTERVALS.MOVING;
  private isTracking: boolean = false;
  private options: LocationTrackerOptions;

  constructor(options: LocationTrackerOptions) {
    this.options = options;
  }

  /**
   * Start tracking location with adaptive intervals
   */
  async startTracking(): Promise<void> {
    if (this.isTracking) {
      return;
    }

    // Request permissions
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    this.isTracking = true;

    // Start watching location
    this.watchSubscription = await Location.watchPositionAsync(
      {
        accuracy: LocationAccuracy.Balanced,
        timeInterval: this.updateInterval,
        distanceInterval: 10, // Update every 10 meters
      },
      (location) => {
        this.handleLocationUpdate(location);
      }
    );
  }

  /**
   * Stop tracking location
   */
  stopTracking(): void {
    if (this.watchSubscription) {
      this.watchSubscription.remove();
      this.watchSubscription = null;
    }
    this.isTracking = false;
    this.lastLocation = null;
  }

  /**
   * Update tracking interval based on movement status
   */
  updateIntervalForStatus(status: LocationStatus): void {
    if (status === 'moving') {
      this.updateInterval = LOCATION_INTERVALS.MOVING;
    } else {
      this.updateInterval = LOCATION_INTERVALS.STOPPED;
    }

    // Restart tracking with new interval if currently tracking
    if (this.isTracking) {
      this.stopTracking();
      this.startTracking();
    }
  }

  /**
   * Handle location update from expo-location
   */
  private handleLocationUpdate(location: Location.LocationObject): void {
    const update: LocationUpdate = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy || 0,
      heading: location.coords.heading || null,
      speed: location.coords.speed || null,
      timestamp: new Date(location.timestamp),
    };

    // Calculate speed if not provided
    if (update.speed === null && this.lastLocation) {
      update.speed = calculateSpeed(
        this.lastLocation.latitude,
        this.lastLocation.longitude,
        this.lastLocation.timestamp,
        update.latitude,
        update.longitude,
        update.timestamp
      );
    }

    // Check if update is significant
    if (!isSignificantUpdate(this.lastLocation, update)) {
      return;
    }

    // Infer status
    const status = inferStatus(update.speed);

    // Update interval if status changed
    if (this.lastLocation) {
      const lastStatus = inferStatus(this.lastLocation.speed);
      if (lastStatus !== status) {
        this.updateIntervalForStatus(status);
      }
    }

    // Store last location
    this.lastLocation = update;

    // Call callback
    this.options.onLocationUpdate({
      ...update,
      status,
    });
  }

  /**
   * Check if currently tracking
   */
  getTracking(): boolean {
    return this.isTracking;
  }
}

export default LocationTracker;
