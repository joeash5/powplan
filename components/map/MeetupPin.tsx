import React from 'react';
import { View, Text } from 'react-native';
import Mapbox from '@rnmapbox/maps';
import { Meetup } from '@/types/meetup';

interface MeetupPinProps {
  meetup: Meetup;
}

export default function MeetupPin({ meetup }: MeetupPinProps) {
  const getPinColor = () => {
    switch (meetup.type) {
      case 'rally':
        return '#FF3B30'; // Red for rally
      case 'scheduled':
        return '#34C759'; // Green for scheduled
      default:
        return '#FF9500'; // Orange for pin
    }
  };

  return (
    <Mapbox.PointAnnotation
      id={meetup.id}
      coordinate={[meetup.longitude, meetup.latitude]}
      anchor={{ x: 0.5, y: 1 }}
    >
      <View style={{ alignItems: 'center' }}>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: getPinColor(),
            borderWidth: 3,
            borderColor: '#FFFFFF',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 6,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {meetup.type === 'rally' && (
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' }}>
              !
            </Text>
          )}
        </View>
        {meetup.name && (
          <View
            style={{
              backgroundColor: '#FFFFFF',
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 8,
              marginTop: 4,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.2,
              shadowRadius: 2,
              elevation: 3,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#000' }}>
              {meetup.name}
            </Text>
          </View>
        )}
      </View>
    </Mapbox.PointAnnotation>
  );
}
