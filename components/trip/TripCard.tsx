import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Card from '@/components/ui/Card';
import { Trip } from '@/types/trip';
import { formatDate } from '@/lib/utils/date';
import { getCountryFlag } from '@/lib/utils/location';
import TripStatus from './TripStatus';

interface TripCardProps {
  trip: Trip;
  onPress?: () => void;
}

export default function TripCard({ trip, onPress }: TripCardProps) {
  const flag = getCountryFlag(trip.location);
  const content = (
    <View>
      <Text style={styles.name}>{trip.name}</Text>
      <Text style={styles.location}>{flag ? `${flag} ` : ''}{trip.location}</Text>
      <Text style={styles.dates}>
        {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
      </Text>
      <TripStatus startDate={trip.start_date} endDate={trip.end_date} />
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress}>
        <Card style={styles.card}>{content}</Card>
      </TouchableOpacity>
    );
  }

  return <Card style={styles.card}>{content}</Card>;
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  location: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 8,
  },
  dates: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
});
