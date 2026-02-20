import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import * as Location from 'expo-location';
import Button from '@/components/ui/Button';

interface LocationPermissionProps {
  onPermissionGranted: () => void;
}

export default function LocationPermission({ onPermissionGranted }: LocationPermissionProps) {
  const [status, setStatus] = useState<Location.PermissionStatus | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const { status: currentStatus } = await Location.getForegroundPermissionsAsync();
    setStatus(currentStatus);
    setChecking(false);

    if (currentStatus === 'granted') {
      onPermissionGranted();
    }
  };

  const requestPermission = async () => {
    const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
    setStatus(newStatus);

    if (newStatus === 'granted') {
      onPermissionGranted();
    } else {
      Alert.alert(
        'Permission Required',
        'PowPlan needs location access to show your position on the map. Please enable it in Settings.',
        [{ text: 'OK' }]
      );
    }
  };

  if (checking) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Checking permissions...</Text>
      </View>
    );
  }

  if (status === 'granted') {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location Access Required</Text>
      <Text style={styles.text}>
        PowPlan needs your location to show your position on the map and help your group coordinate.
      </Text>
      <Button
        title="Enable Location"
        onPress={requestPermission}
        variant="primary"
        size="large"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  button: {
    width: '100%',
    maxWidth: 300,
  },
});
