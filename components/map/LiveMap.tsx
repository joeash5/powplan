import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Linking } from 'react-native';
import { useLocationStore } from '@/store/locationStore';
import { useTripStore } from '@/store/tripStore';
import { useAuthStore } from '@/store/authStore';
import { getDisplayNameFromUser } from '@/lib/profiles';
import { theme } from '@/constants/theme';

// Conditionally import Mapbox - will fail gracefully in Expo Go
let Mapbox: any = null;
let MapboxAvailable = false;

try {
  Mapbox = require('@rnmapbox/maps').default;
  MapboxAvailable = true;
  
  // Only set access token if Mapbox is available
  const { MAPBOX_CONFIG } = require('@/constants/config');
  if (MAPBOX_CONFIG.accessToken) {
    Mapbox.setAccessToken(MAPBOX_CONFIG.accessToken);
  }
} catch (error) {
  // Mapbox not available (Expo Go) - will use react-native-maps fallback
  console.warn('Mapbox not available - using react-native-maps fallback');
  MapboxAvailable = false;
}

// Conditionally import react-native-maps for Expo Go compatibility
let RNMaps: any = null;
let RNMapsAvailable = false;
let MapView: any = null;
let Marker: any = null;
let PROVIDER_GOOGLE: string | undefined;

try {
  // Try to require react-native-maps - it should work in Expo Go
  const mapsModule = require('react-native-maps');
  // react-native-maps exports MapView as default, Marker and PROVIDER_GOOGLE as named exports
  MapView = mapsModule.default || mapsModule.MapView || mapsModule;
  Marker = mapsModule.Marker;
  PROVIDER_GOOGLE = mapsModule.PROVIDER_GOOGLE;
  
  // Only mark as available if we have both MapView and Marker
  if (MapView && Marker) {
    RNMaps = mapsModule;
    RNMapsAvailable = true;
  } else {
    console.warn('react-native-maps MapView or Marker not found');
    RNMapsAvailable = false;
  }
} catch (error) {
  // react-native-maps might not be installed or available
  console.warn('react-native-maps not available:', error);
  RNMapsAvailable = false;
}

interface LiveMapProps {
  tripId: string;
  /** When true, map renders in a fixed-height container for embedding in a page */
  embedded?: boolean;
}

const EMBEDDED_MAP_HEIGHT = 220;

export default function LiveMap({ tripId, embedded = false }: LiveMapProps) {
  const { userLocations, currentLocation } = useLocationStore();
  const { currentTrip, members } = useTripStore();
  const { user: currentUser } = useAuthStore();
  const [camera, setCamera] = useState<any>(null);
  const mapViewRef = useRef<any>(null);

  // Only show locations for members who have agreed to share location with the group
  // Default to true (show) unless explicitly set to false
  const sharingUserIds = new Set(
    (members || [])
      .filter((m) => m.location_sharing_enabled !== false)
      .map((m) => m.user_id)
  );
  // Filter locations by trip_id AND location sharing enabled
  const displayedUserLocations = Array.from(userLocations.entries()).filter(([userId, location]) =>
    location.trip_id === tripId && sharingUserIds.has(userId)
  );

  // Debug logging
  useEffect(() => {
    console.log('[LiveMap] Debug info:', {
      tripId,
      membersCount: members?.length || 0,
      members: members?.map(m => ({ 
        userId: m.user_id, 
        locationSharingEnabled: m.location_sharing_enabled,
        displayName: m.display_name 
      })),
      userLocationsCount: userLocations.size,
      userLocations: Array.from(userLocations.entries()).map(([userId, loc]) => ({
        userId,
        lat: loc.latitude,
        lon: loc.longitude
      })),
      sharingUserIds: Array.from(sharingUserIds),
      displayedUserLocationsCount: displayedUserLocations.length,
      displayedUserLocations: displayedUserLocations.map(([userId, loc]) => ({
        userId,
        lat: loc.latitude,
        lon: loc.longitude
      }))
    });
  }, [tripId, members, userLocations, sharingUserIds, displayedUserLocations]);

  // Get trip location or fallback to current location
  const tripLat = currentTrip?.location_latitude;
  const tripLon = currentTrip?.location_longitude;
  const lat = tripLat ?? currentLocation?.latitude;
  const lon = tripLon ?? currentLocation?.longitude;

  const { getInitialsFromUserId, getInitialsFromName } = require('@/components/map/UserLocationMarker');

  // Resolve display name: from members' profiles, or current user from auth metadata as fallback
  const getDisplayName = (userId: string): string | null => {
    const fromMember = members?.find((m) => m.user_id === userId)?.display_name ?? null;
    if (fromMember) return fromMember;
    if (currentUser?.id === userId) return getDisplayNameFromUser(currentUser);
    return null;
  };
  // Resolve avatar URL: from members' profiles
  const getAvatarUrl = (userId: string): string | null => {
    const fromMember = members?.find((m) => m.user_id === userId)?.avatar_url ?? null;
    if (fromMember) {
      console.log('[LiveMap] Found avatar for user:', userId, fromMember);
    }
    return fromMember;
  };
  const getMarkerLabel = (userId: string): string =>
    getDisplayName(userId) ?? `Member ${getInitialsFromUserId(userId)}`;
  const getMarkerInitials = (userId: string): string =>
    getInitialsFromName(getDisplayName(userId)) ?? getInitialsFromUserId(userId);

  // Update react-native-maps region when trip location changes
  useEffect(() => {
    if (RNMapsAvailable && MapView && mapViewRef.current && tripLat && tripLon) {
      mapViewRef.current.animateToRegion({
        latitude: tripLat,
        longitude: tripLon,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }, 500);
    }
  }, [tripLat, tripLon, tripId]);

  // Use react-native-maps fallback if Mapbox is not available
  if (!MapboxAvailable || !Mapbox) {
    // Only use react-native-maps if MapView and Marker are available
    if (RNMapsAvailable && MapView && Marker && lat && lon) {
      // Use react-native-maps (works in Expo Go)
      // terrain = elevation, contours, labels – good for ski/mountain, same in any season
      const UserLocationMarkerComponent = require('@/components/map/UserLocationMarker').default;
      
      const initialRegion = {
        latitude: lat,
        longitude: lon,
        // Closer zoom for ski regions: ~1 km view (smaller delta = more zoomed in)
        latitudeDelta: tripLat ? 0.008 : 0.006,
        longitudeDelta: tripLon ? 0.008 : 0.006,
      };
      
      return (
        <View style={[styles.container, embedded && styles.embeddedContainer]}>
          <MapView
            ref={mapViewRef}
            provider={PROVIDER_GOOGLE}
            style={[styles.map, embedded && { height: EMBEDDED_MAP_HEIGHT }]}
            initialRegion={initialRegion}
            mapType="terrain"
            showsUserLocation={false}
            showsMyLocationButton={false}
            showsPointsOfInterest={true}
            toolbarEnabled={false}
          >
            {/* Trip location marker */}
            {tripLat && tripLon && (
              <Marker
                coordinate={{
                  latitude: tripLat,
                  longitude: tripLon,
                }}
                title="Trip Location"
                pinColor={theme.colors.primary}
              />
            )}

            {/* User location markers: track icon + name/initials (only for members who share location) */}
            {displayedUserLocations.map(([userId, location]) => (
              <Marker
                key={userId}
                coordinate={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                }}
                title={getMarkerLabel(userId)}
                tracksViewChanges={false}
              >
                <UserLocationMarkerComponent 
                  initials={getMarkerInitials(userId)} 
                  avatarUrl={getAvatarUrl(userId)}
                />
              </Marker>
            ))}
          </MapView>
          
          {displayedUserLocations.length > 0 && (
            <View style={styles.membersOverlay}>
              <Text style={styles.membersLabel}>
                {displayedUserLocations.length} member{displayedUserLocations.length > 1 ? 's' : ''} on map
              </Text>
            </View>
          )}
        </View>
      );
    }

    // Ultimate fallback: show button to open Google Maps
    const openGoogleMaps = () => {
      if (lat && lon) {
        const url = `https://www.google.com/maps?q=${lat},${lon}`;
        Linking.openURL(url).catch((err) => {
          console.error('Failed to open Google Maps:', err);
        });
      }
    };

    return (
      <View style={[styles.container, embedded && styles.embeddedContainer]}>
        <View style={[styles.fallbackContainer, embedded && styles.embeddedFallback]}>
          <Text style={styles.fallbackTitle}>Trip Location</Text>
          
          {lat && lon ? (
            <>
              <Text style={styles.fallbackText}>
                View this location on Google Maps
              </Text>
              <TouchableOpacity 
                style={styles.mapButton}
                onPress={openGoogleMaps}
              >
                <Text style={styles.mapButtonText}>Open in Google Maps</Text>
              </TouchableOpacity>
              
              <View style={styles.locationInfo}>
                <Text style={styles.locationLabel}>Coordinates:</Text>
                <Text style={styles.locationText}>
                  {lat.toFixed(6)}, {lon.toFixed(6)}
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.fallbackText}>
              Trip location not available
            </Text>
          )}
          
          {currentLocation && (
            <View style={styles.locationInfo}>
              <Text style={styles.locationLabel}>Your Location:</Text>
              <Text style={styles.locationText}>
                {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
              </Text>
            </View>
          )}

          {displayedUserLocations.length > 0 && (
            <View style={styles.membersInfo}>
              <Text style={styles.membersLabel}>
                {displayedUserLocations.length} member{displayedUserLocations.length > 1 ? 's' : ''} on map
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  // Initial center: trip location (geocoded) if available, else user location
  const tripCenter =
    currentTrip?.location_longitude != null && currentTrip?.location_latitude != null
      ? [currentTrip.location_longitude, currentTrip.location_latitude] as [number, number]
      : null;
  const defaultCenter = tripCenter ?? (currentLocation ? [currentLocation.longitude, currentLocation.latitude] : [0, 0]);
  // Closer zoom for ski regions: 16 = resort detail, 17 = very close
  const defaultZoom = tripCenter ? 16 : 17;

  // Center map on trip location first, then current location when available
  useEffect(() => {
    if (!camera) return;
    if (tripCenter) {
      camera.setCamera({
        centerCoordinate: tripCenter,
        zoomLevel: 16,
        animationDuration: 1000,
      });
    } else if (currentLocation) {
      camera.setCamera({
        centerCoordinate: [currentLocation.longitude, currentLocation.latitude],
        zoomLevel: 17,
        animationDuration: 1000,
      });
    }
  }, [tripCenter, currentLocation, camera, tripId, currentTrip?.id]);

  const { getMapboxStyle } = require('@/lib/mapbox/config');
  const MemberMarker = require('./MemberMarker').default;
  const MapControls = require('./MapControls').default;

  return (
    <View style={[styles.container, embedded && styles.embeddedContainer]}>
      <Mapbox.MapView
        style={[styles.map, embedded && { height: EMBEDDED_MAP_HEIGHT }]}
        styleURL={getMapboxStyle()}
        logoEnabled={false}
        attributionEnabled={false}
      >
        <Mapbox.Camera
          defaultSettings={{
            centerCoordinate: defaultCenter,
            zoomLevel: defaultZoom, // 16 = close resort-level zoom for ski regions
          }}
          ref={(ref) => setCamera(ref)}
        />

        {/* User location markers: track icon + name/initials (only for members who share location) */}
        {displayedUserLocations.map(([userId, location]) => (
          <MemberMarker
            key={userId}
            userId={userId}
            location={location}
            displayName={getDisplayName(userId)}
            initials={getMarkerInitials(userId)}
            avatarUrl={getAvatarUrl(userId)}
          />
        ))}

        {/* Meetup pins */}
        {/* TODO: Add meetup pins when meetup store is integrated */}
      </Mapbox.MapView>

      {!embedded && (
        <MapControls camera={camera} currentLocation={currentLocation} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  embeddedContainer: {
    flex: 0,
    overflow: 'hidden',
    borderRadius: theme.borderRadius.lg,
  },
  embeddedFallback: {
    minHeight: EMBEDDED_MAP_HEIGHT,
  },
  map: {
    flex: 1,
  },
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  fallbackTitle: {
    ...theme.typography.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  fallbackText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  fallbackSubtext: {
    ...theme.typography.caption,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  locationInfo: {
    marginTop: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: theme.borderRadius.md,
    width: '100%',
  },
  locationLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  locationText: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontFamily: 'monospace',
  },
  membersInfo: {
    marginTop: theme.spacing.md,
  },
  membersLabel: {
    ...theme.typography.body,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  membersOverlay: {
    position: 'absolute',
    top: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  mapButton: {
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
  },
  mapButtonText: {
    ...theme.typography.body,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
});
