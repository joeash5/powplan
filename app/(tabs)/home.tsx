import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTripStore } from '@/store/tripStore';
import { useAuthStore } from '@/store/authStore';
import { useLocation } from '@/hooks/useLocation';
import { useRealtime } from '@/hooks/useRealtime';
import { useBackgroundLocation } from '@/hooks/useBackgroundLocation';
import LiveMap from '@/components/map/LiveMap';
import LocationPermission from '@/components/permissions/LocationPermission';
import Button from '@/components/ui/Button';
import SnowAnimation from '@/components/ui/SnowAnimation';
import { formatDate, countdownToTrip, isTripActive, getCurrentOrNextTrip } from '@/lib/utils/date';
import { getCountryFlag } from '@/lib/utils/location';
import { theme } from '@/constants/theme';
import type { Trip } from '@/types/trip';

function AddTripModal({
  visible,
  onClose,
  onCreateTrip,
  onJoinTrip,
}: {
  visible: boolean;
  onClose: () => void;
  onCreateTrip: () => void;
  onJoinTrip: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.addTripModalOverlay} onPress={onClose}>
        <View style={styles.addTripModalContent} onStartShouldSetResponder={() => true}>
          <Text style={styles.addTripModalTitle}>Add trip</Text>
          <TouchableOpacity style={styles.addTripModalOption} onPress={onCreateTrip} activeOpacity={0.7}>
            <Ionicons name="add-circle-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.addTripModalOptionText}>Create trip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addTripModalOption} onPress={onJoinTrip} activeOpacity={0.7}>
            <Ionicons name="people-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.addTripModalOptionText}>Join trip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addTripModalCancel} onPress={onClose}>
            <Text style={styles.addTripModalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    trips,
    loading,
    fetchTrips,
    setCurrentTrip,
    currentTrip,
    fetchTripMembers,
    myLocationSharingEnabled,
  } = useTripStore();

  const [hasPermission, setHasPermission] = useState(false);
  const [tripPickerVisible, setTripPickerVisible] = useState(false);
  const [addTripModalVisible, setAddTripModalVisible] = useState(false);
  const [fullScreenMapVisible, setFullScreenMapVisible] = useState(false);

  // Fetch user's trips
  useEffect(() => {
    if (user) fetchTrips();
  }, [user, fetchTrips]);

  // Default to current or next trip when trips load (or when current trip is no longer in list)
  useEffect(() => {
    if (trips.length === 0) return;
    const isCurrentInList = currentTrip && trips.some((t) => t.id === currentTrip.id);
    if (isCurrentInList) return;
    const defaultTrip = getCurrentOrNextTrip(trips);
    if (defaultTrip) setCurrentTrip({ ...defaultTrip, members: [] });
  }, [trips, currentTrip?.id, setCurrentTrip]);

  // Load members when current trip changes; refetch on tab focus
  useEffect(() => {
    if (currentTrip?.id) fetchTripMembers(currentTrip.id);
  }, [currentTrip?.id, fetchTripMembers]);

  useFocusEffect(
    useCallback(() => {
      if (currentTrip?.id) fetchTripMembers(currentTrip.id);
    }, [currentTrip?.id, fetchTripMembers])
  );

  // Enable location tracking if sharing is enabled (defaults to true)
  // Only disable if explicitly set to false
  const locationEnabled = hasPermission && !!currentTrip && myLocationSharingEnabled !== false;
  console.log('[HomeScreen] Location tracking:', {
    hasPermission,
    hasCurrentTrip: !!currentTrip,
    myLocationSharingEnabled,
    locationEnabled,
    tripId: currentTrip?.id
  });

  useLocation({
    tripId: currentTrip?.id || '',
    enabled: locationEnabled,
  });
  useRealtime({ tripId: currentTrip?.id || '', enabled: !!currentTrip });
  useBackgroundLocation();

  const handleSelectTrip = (trip: Trip) => {
    setCurrentTrip({ ...trip, members: [] });
    setTripPickerVisible(false);
  };

  const showTripDropdown = trips.length >= 2;

  // No trips: empty state
  if (!loading && trips.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <SnowAnimation />
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No Trips Yet</Text>
            <Text style={styles.emptyText}>Create or join a trip to see your map and upcoming events</Text>
            <Button
              title="Create Trip"
              onPress={() => router.push('/trip/create')}
              variant="primary"
              style={styles.button}
            />
            <Button
              title="Join Trip"
              onPress={() => router.push('/trip/join')}
              variant="secondary"
              style={[styles.button, styles.joinButton]}
              textStyle={{ color: '#FFFFFF' }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Has trips but no current trip selected yet (e.g. still loading default)
  if (trips.length > 0 && !currentTrip) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <SnowAnimation />
          <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />
        </View>
      </SafeAreaView>
    );
  }

  // Defensive: if we have trips but currentTrip is still null (e.g. race), show loading
  if (!currentTrip) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <SnowAnimation />
          <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />
        </View>
      </SafeAreaView>
    );
  }

  const currentTripName = currentTrip.name ?? 'Trip';

  // Has current trip but no location permission: gate on permission
  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <SnowAnimation />
          <View style={styles.headerRow}>
            <View style={styles.headerCenter}>
              {showTripDropdown ? (
                <TouchableOpacity
                  style={styles.tripSelector}
                  onPress={() => setTripPickerVisible(true)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.tripSelectorLabel} numberOfLines={1}>{currentTripName}</Text>
                  <Ionicons name="chevron-down" size={20} color="#94A3B8" />
                </TouchableOpacity>
              ) : (
                <Text style={styles.tripTitle} numberOfLines={1}>{currentTripName}</Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.addTripButton}
              onPress={() => setAddTripModalVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <LocationPermission onPermissionGranted={() => setHasPermission(true)} />
        </View>
        <AddTripModal
          visible={addTripModalVisible}
          onClose={() => setAddTripModalVisible(false)}
          onCreateTrip={() => { setAddTripModalVisible(false); router.push('/trip/create'); }}
          onJoinTrip={() => { setAddTripModalVisible(false); router.push('/trip/join'); }}
        />
      </SafeAreaView>
    );
  }

  // Main: trip selector + map + upcoming
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top-level trip selector + add trip button */}
        <View style={styles.headerRow}>
          <View style={styles.headerCenter}>
            {showTripDropdown ? (
              <TouchableOpacity
                style={styles.tripSelector}
                onPress={() => setTripPickerVisible(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.tripSelectorLabel} numberOfLines={1}>{currentTripName}</Text>
                <Ionicons name="chevron-down" size={20} color="#94A3B8" />
              </TouchableOpacity>
            ) : (
              <Text style={styles.tripTitle} numberOfLines={1}>{currentTripName}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.addTripButton}
            onPress={() => setAddTripModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Map */}
        <Pressable
          style={styles.mapWindow}
          onPress={() => setFullScreenMapVisible(true)}
        >
          <LiveMap tripId={currentTrip.id} embedded />
          <View style={styles.mapWindowOverlay} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.fullscreenButton}
              onPress={() => setFullScreenMapVisible(true)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="expand" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </Pressable>

        {/* Upcoming trips / events */}
        <View style={styles.upcomingSection}>
          <Text style={styles.upcomingTitle}>Upcoming trips</Text>
          {loading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />
          ) : (
            <View style={styles.tripList}>
              {trips.map((trip) => (
                <TouchableOpacity
                  key={trip.id}
                  style={[styles.tripCard, currentTrip?.id === trip.id && styles.tripCardCurrent]}
                  onPress={() => handleSelectTrip(trip)}
                  activeOpacity={0.7}
                >
                  <View style={styles.tripCardHeader}>
                    <Text style={styles.tripName}>{trip.name}</Text>
                    <Text style={styles.countdown}>{countdownToTrip(trip.start_date, trip.end_date)}</Text>
                  </View>
                  <Text style={styles.tripLocation}>
                    {getCountryFlag(trip.location) ? `${getCountryFlag(trip.location)} ` : ''}{trip.location}
                  </Text>
                  <Text style={styles.tripDates}>
                    {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
                  </Text>
                  {currentTrip?.id === trip.id && isTripActive(trip.start_date, trip.end_date) && (
                    <Text style={styles.currentBadge}>Current trip</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add trip modal: Create trip / Join trip (only when user has trips) */}
      <AddTripModal
        visible={addTripModalVisible}
        onClose={() => setAddTripModalVisible(false)}
        onCreateTrip={() => { setAddTripModalVisible(false); router.push('/trip/create'); }}
        onJoinTrip={() => { setAddTripModalVisible(false); router.push('/trip/join'); }}
      />

      {/* Trip picker modal (dropdown) */}
      <Modal
        visible={tripPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTripPickerVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setTripPickerVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select trip</Text>
            {trips.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                style={[styles.modalOption, currentTrip?.id === trip.id && styles.modalOptionSelected]}
                onPress={() => handleSelectTrip(trip)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalOptionText}>{trip.name}</Text>
                {currentTrip?.id === trip.id && (
                  <Ionicons name="checkmark" size={22} color={theme.colors.primary} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setTripPickerVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* Full-screen map */}
      <Modal
        visible={fullScreenMapVisible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setFullScreenMapVisible(false)}
      >
        <View style={styles.fullScreenMapContainer}>
          <TouchableOpacity
            style={styles.closeFullScreenButton}
            onPress={() => setFullScreenMapVisible(false)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <LiveMap tripId={currentTrip.id} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1E293B',
  },
  container: {
    flex: 1,
    backgroundColor: '#1E293B',
    position: 'relative',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xxl,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTripButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  tripSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    minWidth: 200,
    maxWidth: '100%',
  },
  tripSelectorLabel: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    flex: 1,
    textAlign: 'center',
  },
  mapWindow: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: theme.colors.backgroundTertiary,
    ...theme.shadows.md,
    position: 'relative',
  },
  mapWindowOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: theme.spacing.sm,
  },
  fullscreenButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  upcomingSection: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  upcomingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: theme.spacing.md,
  },
  loader: {
    marginVertical: theme.spacing.sm,
  },
  tripList: {
    gap: theme.spacing.sm,
  },
  tripCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    padding: theme.spacing.md,
  },
  tripCardCurrent: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(74, 144, 226, 0.12)',
  },
  tripCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  tripName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
  },
  countdown: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  tripLocation: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 4,
  },
  tripDates: {
    fontSize: 13,
    color: '#94A3B8',
  },
  currentBadge: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '600',
    marginTop: 8,
  },
  actions: {
    paddingHorizontal: theme.spacing.lg,
    gap: 12,
  },
  button: {
    width: '100%',
    marginTop: 0,
  },
  joinButton: {
    backgroundColor: 'transparent',
    borderColor: '#64748B',
    borderWidth: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 360,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  modalOptionSelected: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    flex: 1,
  },
  modalCancel: {
    marginTop: theme.spacing.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#94A3B8',
  },
  addTripModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  addTripModalContent: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 320,
  },
  addTripModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  addTripModalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  addTripModalOptionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  addTripModalCancel: {
    marginTop: theme.spacing.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addTripModalCancelText: {
    fontSize: 16,
    color: '#94A3B8',
  },
  fullScreenMapContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  closeFullScreenButton: {
    position: 'absolute',
    top: 56,
    right: theme.spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});
