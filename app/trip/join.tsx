import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { supabase } from '@/lib/supabase/client';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { theme } from '@/constants/theme';

export default function JoinTripScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { joinTrip, setCurrentTrip } = useTripStore();
  const [tripId, setTripId] = useState((params.tripId as string) || '');
  const [loading, setLoading] = useState(false);

  const handleJoin = () => {
    if (!tripId) return;

    Alert.alert(
      'Share location with the group',
      'By joining this trip, you agree to share your location with the group so members can see each other on the map. You must accept to continue.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => doJoin(),
        },
      ]
    );
  };

  const doJoin = async () => {
    if (!tripId) return;

    setLoading(true);
    try {
      await joinTrip(tripId, { locationSharingEnabled: true });

      const { data: trip, error } = await supabase
        .from('trips')
        .select('*')
        .eq('id', tripId)
        .single();

      if (error) throw error;
      if (trip) {
        setCurrentTrip(trip as any);
      }

      router.replace('/(tabs)/home');
    } catch (error) {
      console.error('Error joining trip:', error);
      alert('Failed to join trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Trip</Text>
      <Card style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="Trip ID or Link"
          placeholderTextColor={theme.colors.textTertiary}
          value={tripId}
          onChangeText={setTripId}
          autoCapitalize="none"
        />
        <Button
          title="Join"
          onPress={handleJoin}
          loading={loading}
          disabled={!tripId}
          style={styles.button}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.backgroundSecondary,
    justifyContent: 'center',
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  card: {
    width: '100%',
  },
  input: {
    height: 56,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    fontSize: 16,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
  },
  button: {
    width: '100%',
  },
});
