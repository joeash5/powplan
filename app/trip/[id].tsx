import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import TripCard from '@/components/trip/TripCard';
import MemberList from '@/components/trip/MemberList';

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { currentTrip, fetchTripMembers, setCurrentTrip } = useTripStore();

  useEffect(() => {
    if (id) {
      fetchTripMembers(id);
      // TODO: Fetch full trip details and set as current trip
    }
  }, [id, fetchTripMembers]);

  if (!id) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Trip ID not provided</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {currentTrip && <TripCard trip={currentTrip} />}
      <MemberList members={[]} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
  },
  error: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 32,
  },
});
