import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Mapbox from '@rnmapbox/maps';
import { LocationCoordinates } from '@/types/location';

interface MapControlsProps {
  camera: Mapbox.Camera | null;
  currentLocation: LocationCoordinates | null;
}

export default function MapControls({ camera, currentLocation }: MapControlsProps) {
  const centerOnLocation = () => {
    if (camera && currentLocation) {
      camera.setCamera({
        centerCoordinate: [currentLocation.longitude, currentLocation.latitude],
        zoomLevel: 15,
        animationDuration: 500,
      });
    }
  };

  const zoomIn = () => {
    if (camera) {
      camera.zoom(1);
    }
  };

  const zoomOut = () => {
    if (camera) {
      camera.zoom(-1);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.button, styles.zoomButton]}
          onPress={zoomIn}
        >
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.zoomButton]}
          onPress={zoomOut}
        >
          <Text style={styles.buttonText}>−</Text>
        </TouchableOpacity>
        {currentLocation && (
          <TouchableOpacity
            style={[styles.button, styles.centerButton]}
            onPress={centerOnLocation}
          >
            <Text style={styles.buttonText}>📍</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  controls: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'hidden',
  },
  button: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  zoomButton: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  centerButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
  },
});
