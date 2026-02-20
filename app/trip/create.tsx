import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { useAuthStore } from '@/store/authStore';
import { validateDiscountCode } from '@/lib/discount';
import type { DiscountResult } from '@/lib/discount';
import { searchPlaces } from '@/lib/geocoding';
import type { GeocodedPlace } from '@/lib/geocoding';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import SnowAnimation from '@/components/ui/SnowAnimation';
import DateRangePicker from '@/components/ui/DateRangePicker';
import { theme } from '@/constants/theme';
import type { TripWithMembers } from '@/types/trip';

export default function CreateTripScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { createTrip, setCurrentTrip } = useTripStore();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [locationLat, setLocationLat] = useState<number | null>(null);
  const [locationLng, setLocationLng] = useState<number | null>(null);
  const [locationSuggestions, setLocationSuggestions] = useState<GeocodedPlace[]>([]);
  const [locationSearching, setLocationSearching] = useState(false);
  const locationDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [groupSize, setGroupSize] = useState<number>(1);
  const [discountCode, setDiscountCode] = useState('');
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountResult | null>(null);
  const [applyingCode, setApplyingCode] = useState(false);
  const [discountAccordionOpen, setDiscountAccordionOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const PRICE_PER_PERSON = 1;
  const paymentAmount = groupSize * PRICE_PER_PERSON;
  const displayAmount = appliedDiscount?.final_amount ?? paymentAmount;
  const hasDiscountApplied = appliedDiscount?.valid === true;

  useEffect(() => {
    setAppliedDiscount(null);
  }, [groupSize]);

  const handleLocationChange = useCallback((text: string) => {
    setLocation(text);
    setLocationLat(null);
    setLocationLng(null);
    if (locationDebounceRef.current) clearTimeout(locationDebounceRef.current);
    const q = text.trim();
    if (!q) {
      setLocationSuggestions([]);
      return;
    }
    locationDebounceRef.current = setTimeout(async () => {
      setLocationSearching(true);
      const results = await searchPlaces(q);
      setLocationSuggestions(results);
      setLocationSearching(false);
      locationDebounceRef.current = null;
    }, 350);
  }, []);

  const handleSelectPlace = useCallback((place: GeocodedPlace) => {
    setLocation(place.place_name);
    setLocationLat(place.latitude);
    setLocationLng(place.longitude);
    setLocationSuggestions([]);
  }, []);

  useEffect(() => () => {
    if (locationDebounceRef.current) clearTimeout(locationDebounceRef.current);
  }, []);

  const formatDateForDisplay = (date: Date | null): string => {
    if (!date) return 'Select dates';
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-GB', options);
  };

  const handleDateSelect = (start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
  };

  const handleApplyCode = useCallback(async () => {
    const code = discountCode.trim();
    if (!code) {
      setDiscountError('Please enter a code');
      return;
    }
    setDiscountError(null);
    setApplyingCode(true);
    try {
      const result = await validateDiscountCode(code, paymentAmount);
      if (result.valid) {
        setAppliedDiscount(result);
      } else {
        setAppliedDiscount(null);
        setDiscountError(result.error ?? 'Invalid code');
      }
    } catch (e) {
      setAppliedDiscount(null);
      setDiscountError('Could not validate code');
    } finally {
      setApplyingCode(false);
    }
  }, [discountCode, paymentAmount]);

  const clearAppliedDiscount = useCallback(() => {
    setAppliedDiscount(null);
    setDiscountError(null);
  }, []);

  const handleCreate = async () => {
    if (!name || !location || !startDate || !endDate || !user) {
      return;
    }

    Alert.alert(
      'Share location with the group',
      'By creating this trip, you agree to share your location with the group so members can see each other on the map. You must accept to continue.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => doCreateTrip(),
        },
      ]
    );
  };

  const doCreateTrip = async () => {
    if (!name || !location || !startDate || !endDate || !user) return;

    setDiscountError(null);
    setLoading(true);
    try {
      const payment_amount = groupSize * PRICE_PER_PERSON;
      let discount_code: string | null = null;
      let discount_amount: number | null = null;
      let discount_percentage: number | null = null;
      let final_amount = payment_amount;

      if (discountCode.trim()) {
        const result = appliedDiscount?.valid
          ? appliedDiscount
          : await validateDiscountCode(discountCode.trim(), payment_amount);
        if (!result.valid) {
          setDiscountError(result.error ?? 'Invalid code');
          setLoading(false);
          return;
        }
        discount_code = discountCode.trim().toUpperCase();
        discount_amount = result.discount_amount;
        discount_percentage = result.discount_percentage;
        final_amount = result.final_amount;
      }

      const trip = await createTrip({
        name,
        location,
        location_latitude: locationLat ?? undefined,
        location_longitude: locationLng ?? undefined,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        created_by: user.id,
        expected_group_size: groupSize,
        payment_amount,
        discount_code: discount_code || undefined,
        discount_amount: discount_amount ?? undefined,
        discount_percentage: discount_percentage ?? undefined,
        final_amount,
        location_sharing_enabled: true,
      });

      if (trip) {
        const tripWithMembers: TripWithMembers = { ...trip, members: [] };
        if (trip.can_create) {
          setCurrentTrip(tripWithMembers);
          router.replace('/(tabs)/home');
        } else {
          setCurrentTrip(tripWithMembers);
          router.replace(`/trip/complete-payment?id=${trip.id}`);
        }
      } else {
        alert('Failed to create trip');
      }
    } catch (error) {
      console.error('Error creating trip:', error);
      alert('Failed to create trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SnowAnimation />
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Create Trip</Text>
          <Card style={styles.card}>
            <TextInput
              style={styles.input}
              placeholder="Trip Name"
              placeholderTextColor="#94A3B8"
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.locationLabel}>Where will you be skiing?</Text>
            <TextInput
              style={styles.input}
              placeholder="Search area e.g. Tignes, Cervinia"
              placeholderTextColor="#94A3B8"
              value={location}
              onChangeText={handleLocationChange}
            />
            {locationSearching && (
              <View style={styles.locationSearchingRow}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={styles.locationSearchingText}>Finding locations…</Text>
              </View>
            )}
            {locationSuggestions.length > 0 && (
              <View style={styles.suggestionsList}>
                {locationSuggestions.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.suggestionItem}
                    onPress={() => handleSelectPlace(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.suggestionPlaceName} numberOfLines={1}>{item.place_name}</Text>
                  </TouchableOpacity>
                ))}
                <Text style={styles.suggestionHint}>Tap a result to confirm and set map location</Text>
              </View>
            )}
            {location && !locationLat && !locationSearching && locationSuggestions.length === 0 && location.length > 1 && (
              <Text style={styles.locationHint}>Select a place from the list when it appears to set the map area</Text>
            )}
            <Text style={styles.dateLabel}>Trip Dates</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <View style={styles.dateButtonContent}>
                <View style={styles.dateButtonItem}>
                  <Text style={styles.dateButtonLabel}>Start</Text>
                  <Text style={[styles.dateButtonValue, !startDate && styles.placeholder]}>
                    {formatDateForDisplay(startDate)}
                  </Text>
                </View>
                <Text style={styles.dateSeparator}>→</Text>
                <View style={styles.dateButtonItem}>
                  <Text style={styles.dateButtonLabel}>End</Text>
                  <Text style={[styles.dateButtonValue, !endDate && styles.placeholder]}>
                    {formatDateForDisplay(endDate)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <Text style={styles.groupSizeLabel}>Number of people in the group</Text>
            <View style={styles.groupSizeRow}>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => setGroupSize((n) => Math.max(1, n - 1))}
                disabled={groupSize <= 1}
              >
                <Text style={[styles.stepperText, groupSize <= 1 && styles.stepperDisabled]}>−</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.groupSizeInput}
                value={String(groupSize)}
                onChangeText={(t) => {
                  if (t === '') {
                    setGroupSize(1);
                    return;
                  }
                  const n = parseInt(t, 10);
                  if (!isNaN(n)) {
                    if (n < 1) setGroupSize(1);
                    else if (n > 100) setGroupSize(100);
                    else setGroupSize(n);
                  }
                }}
                keyboardType="number-pad"
                placeholder="1"
                placeholderTextColor="#94A3B8"
                selectTextOnFocus
              />
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => setGroupSize((n) => Math.min(100, n + 1))}
                disabled={groupSize >= 100}
              >
                <Text style={[styles.stepperText, groupSize >= 100 && styles.stepperDisabled]}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.accordionHeader}
              onPress={() => setDiscountAccordionOpen((open) => !open)}
              activeOpacity={0.7}
            >
              <Text style={styles.accordionHeaderText}>Have a discount code?</Text>
              <Text style={styles.accordionChevron}>{discountAccordionOpen ? '▼' : '▶'}</Text>
            </TouchableOpacity>
            {discountAccordionOpen && (
              <View style={styles.accordionContent}>
                <View style={styles.discountCodeRow}>
                  <TextInput
                    style={[styles.input, styles.discountCodeInput]}
                    placeholder="Enter code"
                    placeholderTextColor="#94A3B8"
                    value={discountCode}
                    onChangeText={(t) => {
                      setDiscountCode(t);
                      setDiscountError(null);
                      setAppliedDiscount(null);
                    }}
                    autoCapitalize="characters"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={styles.applyButton}
                    onPress={handleApplyCode}
                    disabled={!discountCode.trim() || applyingCode}
                    activeOpacity={0.7}
                  >
                    {applyingCode ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.applyButtonText}>Apply</Text>
                    )}
                  </TouchableOpacity>
                </View>
                {hasDiscountApplied && (
                  <TouchableOpacity onPress={clearAppliedDiscount} activeOpacity={0.7}>
                    <Text style={styles.discountApplied}>
                      ✓ {discountCode.trim().toUpperCase()} applied · £{appliedDiscount.final_amount.toFixed(2)} total
                    </Text>
                    <Text style={styles.removeDiscount}>Tap to remove</Text>
                  </TouchableOpacity>
                )}
                {discountError ? (
                  <Text style={styles.discountError}>{discountError}</Text>
                ) : null}
              </View>
            )}

          {groupSize >= 1 ? (
            <TouchableOpacity
              style={[styles.createButton, (!name || !location || !startDate || !endDate) && styles.createButtonDisabled]}
              onPress={handleCreate}
              disabled={!name || !location || !startDate || !endDate || loading}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <View style={styles.createButtonContent}>
                  <Text style={styles.createButtonText}>Create Trip</Text>
                  <Text style={styles.createButtonSeparator}> · </Text>
                  {hasDiscountApplied && paymentAmount > 0 ? (
                    <View style={styles.priceRow}>
                      <Text style={[styles.createButtonText, styles.priceStrikethrough]}>£{paymentAmount.toFixed(2)}</Text>
                      <Text style={[styles.createButtonText, styles.priceNew]}> £{displayAmount.toFixed(2)}</Text>
                    </View>
                  ) : (
                    <Text style={styles.createButtonText}>£{displayAmount.toFixed(2)}</Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          ) : (
            <Button
              title="Create Trip"
              onPress={handleCreate}
              loading={loading}
              disabled={!name || !location || !startDate || !endDate || groupSize < 1}
              style={styles.button}
            />
          )}
        </Card>
        </ScrollView>

        <DateRangePicker
          visible={showDatePicker}
          onClose={() => setShowDatePicker(false)}
          onSelect={handleDateSelect}
          startDate={startDate}
          endDate={endDate}
        />
      </KeyboardAvoidingView>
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
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  content: {
    padding: theme.spacing.lg,
    paddingTop: 56,
  },
  title: {
    ...theme.typography.h2,
    color: '#FFFFFF',
    marginBottom: theme.spacing.lg,
  },
  card: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  input: {
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#FFFFFF',
  },
  locationLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  locationSearchingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: -4,
    marginBottom: theme.spacing.sm,
  },
  locationSearchingText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  suggestionsList: {
    marginTop: -4,
    marginBottom: theme.spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    maxHeight: 220,
  },
  suggestionItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  suggestionPlaceName: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  suggestionHint: {
    fontSize: 12,
    color: '#94A3B8',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  locationHint: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: -4,
    marginBottom: theme.spacing.sm,
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  dateButton: {
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: theme.spacing.sm,
    justifyContent: 'center',
  },
  dateButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  dateButtonItem: {
    flex: 1,
  },
  dateButtonLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 4,
  },
  dateButtonValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  dateSeparator: {
    fontSize: 20,
    color: '#4A90E2',
    marginHorizontal: 16,
    fontWeight: '600',
  },
  placeholder: {
    color: '#64748B',
    fontWeight: '400',
  },
  groupSizeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  groupSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    gap: 12,
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  stepperDisabled: {
    color: '#64748B',
    opacity: 0.6,
  },
  groupSizeInput: {
    flex: 1,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    fontSize: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: theme.spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  accordionHeaderText: {
    fontSize: 15,
    color: '#94A3B8',
    fontWeight: '500',
  },
  accordionChevron: {
    fontSize: 12,
    color: '#94A3B8',
  },
  accordionContent: {
    marginBottom: theme.spacing.sm,
  },
  discountCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: theme.spacing.sm,
  },
  discountCodeInput: {
    flex: 1,
    marginBottom: 0,
  },
  applyButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  discountApplied: {
    fontSize: 14,
    color: theme.colors.success,
    marginBottom: 2,
  },
  removeDiscount: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: theme.spacing.sm,
  },
  discountError: {
    fontSize: 14,
    color: '#F87171',
    marginTop: -8,
    marginBottom: theme.spacing.sm,
  },
  button: {
    width: '100%',
    marginTop: theme.spacing.sm,
  },
  createButton: {
    width: '100%',
    marginTop: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    paddingVertical: 18,
    paddingHorizontal: 32,
    minHeight: 56,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  createButtonSeparator: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceStrikethrough: {
    textDecorationLine: 'line-through',
    color: 'rgba(255,255,255,0.75)',
  },
  priceNew: {
    color: '#FFFFFF',
  },
});
