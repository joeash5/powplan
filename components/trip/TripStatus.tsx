import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { isTripActive } from '@/lib/utils/date';

interface TripStatusProps {
  startDate: string;
  endDate: string;
}

export default function TripStatus({ startDate, endDate }: TripStatusProps) {
  const active = isTripActive(startDate, endDate);
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  let statusText = '';
  let statusColor = '#8E8E93';

  if (now < start) {
    statusText = 'Upcoming';
    statusColor = '#007AFF';
  } else if (now > end) {
    statusText = 'Ended';
    statusColor = '#8E8E93';
  } else {
    statusText = 'Active';
    statusColor = '#34C759';
  }

  return (
    <View style={styles.container}>
      <View style={[styles.badge, { backgroundColor: statusColor }]}>
        <Text style={styles.text}>{statusText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
