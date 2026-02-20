import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LocationStatus } from '@/types/location';

interface StatusBadgeProps {
  status: LocationStatus;
  size?: 'small' | 'medium';
}

export default function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'moving':
        return '#34C759'; // Green
      case 'stopped':
        return '#8E8E93'; // Gray
      case 'lift':
        return '#007AFF'; // Blue
      default:
        return '#8E8E93';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'moving':
        return 'Moving';
      case 'stopped':
        return 'Stopped';
      case 'lift':
        return 'Lift';
      default:
        return '';
    }
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: getStatusColor() },
        size === 'medium' && styles.badgeMedium,
      ]}
    >
      <Text style={[styles.text, size === 'medium' && styles.textMedium]}>
        {getStatusText()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  badgeMedium: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  textMedium: {
    fontSize: 12,
  },
});
