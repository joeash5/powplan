import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '@/constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: boolean;
  variant?: 'default' | 'elevated' | 'subtle';
}

export default function Card({ 
  children, 
  style, 
  padding = true,
  variant = 'default',
}: CardProps) {
  const cardStyle = [
    styles.card,
    variant === 'elevated' && styles.cardElevated,
    variant === 'subtle' && styles.cardSubtle,
    padding && styles.cardPadding,
    style,
  ];

  return (
    <View style={cardStyle}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.backgroundElevated,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  cardElevated: {
    ...theme.shadows.md,
    borderColor: theme.colors.border,
  },
  cardSubtle: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 0,
  },
  cardPadding: {
    padding: theme.spacing.md,
  },
});
