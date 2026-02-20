import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import SnowAnimation from '@/components/ui/SnowAnimation';
import { theme } from '@/constants/theme';
import type { Trip } from '@/types/trip';

export default function CompletePaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { fetchTrip, updateTripPayment, setCurrentTrip } = useTripStore();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const t = await fetchTrip(id);
      if (!cancelled && t) {
        setTrip(t);
        if (t.can_create) {
          router.replace('/(tabs)/home');
          return;
        }
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [id, fetchTrip, router]);

  const handlePayWithStripe = async () => {
    if (!trip?.id) return;
    setPaying(true);
    try {
      // Placeholder: replace with real Stripe Payment Intent confirmation
      const paymentIntentId = 'pi_placeholder_' + Date.now();
      const updated = await updateTripPayment(trip.id, paymentIntentId);
      if (updated?.can_create) {
        setCurrentTrip({ ...updated, members: [] });
        router.replace('/(tabs)/home');
      } else {
        setTrip(await fetchTrip(trip.id) ?? trip);
      }
    } catch (error) {
      console.error('Payment error:', error);
    } finally {
      setPaying(false);
    }
  };

  if (!id) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Text style={styles.error}>Missing trip ID</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <SnowAnimation />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!trip) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Text style={styles.error}>Trip not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const amount = trip.final_amount ?? trip.payment_amount ?? 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <SnowAnimation />
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <Text style={styles.backButtonText}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Complete payment</Text>
        <Card style={styles.card}>
          <Text style={styles.tripName}>{trip.name}</Text>
          <Text style={styles.amountLabel}>Amount due</Text>
          <Text style={styles.amount}>£{amount.toFixed(2)}</Text>
          <Button
            title="Pay with Stripe"
            onPress={handlePayWithStripe}
            loading={paying}
            disabled={paying}
            style={styles.button}
          />
          <Text style={styles.placeholderNote}>
            Stripe integration coming soon. This button simulates a successful payment.
          </Text>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1E293B',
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
    flex: 1,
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
  tripName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: theme.spacing.sm,
  },
  amountLabel: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 4,
  },
  amount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: theme.spacing.lg,
  },
  button: {
    width: '100%',
    marginTop: theme.spacing.sm,
  },
  placeholderNote: {
    fontSize: 12,
    color: '#64748B',
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 16,
  },
  error: {
    fontSize: 16,
    color: theme.colors.error,
    textAlign: 'center',
    marginTop: 32,
  },
  link: {
    fontSize: 16,
    color: theme.colors.primary,
    textAlign: 'center',
    marginTop: 16,
  },
});
