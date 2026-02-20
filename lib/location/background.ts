import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { LocationAccuracy } from 'expo-location';
import { LOCATION_INTERVALS } from '@/constants/location';
import { LocationUpdate, LocationStatus } from '@/types/location';
import { inferStatus, calculateSpeed } from './status';

const BACKGROUND_LOCATION_TASK = 'background-location-task';

let lastBackgroundLocation: LocationUpdate | null = null;
let taskDefined = false;

/**
 * Background location task handler
 */
try {
  TaskManager.defineTask(BACKGROUND_LOCATION_TASK, ({ data, error }) => {
    if (error) {
      console.error('Background location error:', error);
      return;
    }

    if (data) {
      const { locations } = data as { locations: Location.LocationObject[] };
      const location = locations[0];

      if (location) {
        const update: LocationUpdate = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy || 0,
          heading: location.coords.heading || null,
          speed: location.coords.speed || null,
          timestamp: new Date(location.timestamp),
        };

        // Calculate speed if not provided
        if (update.speed === null && lastBackgroundLocation) {
          update.speed = calculateSpeed(
            lastBackgroundLocation.latitude,
            lastBackgroundLocation.longitude,
            lastBackgroundLocation.timestamp,
            update.latitude,
            update.longitude,
            update.timestamp
          );
        }

        const status = inferStatus(update.speed);
        lastBackgroundLocation = update;

        // Here you would typically send the location to Supabase
        // This is handled by the hook that starts background tracking
        console.log('Background location update:', { ...update, status });
      }
    }
  });
  taskDefined = true;
} catch (error) {
  // TaskManager not available (e.g., in Expo Go) - fail silently
  console.warn('Background location task not available:', error);
  taskDefined = false;
}

/**
 * Start background location tracking
 */
export async function startBackgroundLocation(): Promise<void> {
  try {
    // Check if task was successfully defined
    if (!taskDefined) {
      return;
    }

    const available = await TaskManager.isAvailableAsync();
    if (!available) {
      return;
    }

    // Double-check task is defined before starting (can throw in Expo Go)
    let isTaskDefined = false;
    try {
      isTaskDefined = await TaskManager.isTaskDefined(BACKGROUND_LOCATION_TASK);
    } catch {
      return;
    }
    if (!isTaskDefined) {
      return;
    }

    const { status } = await Location.requestBackgroundPermissionsAsync();
    if (status !== 'granted') {
      return;
    }

    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: LocationAccuracy.Balanced,
      timeInterval: LOCATION_INTERVALS.BACKGROUND,
      distanceInterval: 50, // Update every 50 meters in background
      foregroundService: {
        notificationTitle: 'PowPlan Location Tracking',
        notificationBody: 'Tracking your location for the active trip',
      },
    });
  } catch (error) {
    // Expo Go and some builds: task not found or not supported - fail silently
  }
}

/**
 * Stop background location tracking
 */
export async function stopBackgroundLocation(): Promise<void> {
  try {
    const isRunning = await TaskManager.isTaskDefined(BACKGROUND_LOCATION_TASK);
    if (isRunning) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    }
  } catch {
    // Task not defined (e.g. Expo Go) - ignore
  }
}

/**
 * Check if background location is running
 */
export async function isBackgroundLocationRunning(): Promise<boolean> {
  try {
    return await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  } catch {
    return false;
  }
}
