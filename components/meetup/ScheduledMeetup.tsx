import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from '@/components/ui/Card';
import { Meetup } from '@/types/meetup';
import { formatDateTime } from '@/lib/utils/date';

interface ScheduledMeetupProps {
  meetup: Meetup;
}

export default function ScheduledMeetup({ meetup }: ScheduledMeetupProps) {
  if (!meetup.scheduled_time) {
    return null;
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.name}>{meetup.name || 'Scheduled Meetup'}</Text>
      <Text style={styles.time}>
        {formatDateTime(meetup.scheduled_time)}
      </Text>
      <Text style={styles.type}>{meetup.type}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  time: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 4,
  },
  type: {
    fontSize: 14,
    color: '#8E8E93',
    textTransform: 'capitalize',
  },
});
