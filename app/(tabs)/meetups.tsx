import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { useMeetupStore } from '@/store/meetupStore';
import { useAuthStore } from '@/store/authStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SnowAnimation from '@/components/ui/SnowAnimation';

export default function MeetupsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { currentTrip } = useTripStore();
  const { meetups } = useMeetupStore();
  const isAdmin = currentTrip && user && currentTrip.created_by === user.id;

  if (!currentTrip) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <SnowAnimation />
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No Active Trip</Text>
            <Text style={styles.emptyText}>Create or join a trip to see meetups</Text>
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
              style={[styles.button, { backgroundColor: 'transparent', borderColor: '#64748B' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <SnowAnimation />
        {isAdmin && (
          <TouchableOpacity
            style={styles.manageButton}
            onPress={() => router.push('/trip/admin/members')}
            activeOpacity={0.7}
          >
            <Text style={styles.manageButtonText}>Manage trip</Text>
            <Text style={styles.manageButtonChevron}>›</Text>
          </TouchableOpacity>
        )}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <Card style={styles.card}>
            <Text style={styles.title}>Meetups</Text>
            {meetups.length === 0 ? (
              <Text style={styles.emptyText}>No active meetups</Text>
            ) : (
              meetups.map((meetup) => (
                <View key={meetup.id} style={styles.meetupItem}>
                  <Text style={styles.meetupName}>
                    {meetup.name || `${meetup.type} meetup`}
                  </Text>
                  <Text style={styles.meetupType}>{meetup.type}</Text>
                </View>
              ))
            )}
          </Card>
        </ScrollView>
      </View>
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
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  manageButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  manageButtonChevron: {
    fontSize: 20,
    color: '#94A3B8',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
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
  card: {
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  meetupItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  meetupName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  meetupType: {
    fontSize: 14,
    color: '#94A3B8',
    textTransform: 'capitalize',
  },
  button: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 16,
  },
});
