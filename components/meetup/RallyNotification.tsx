import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Meetup } from '@/types/meetup';

interface RallyNotificationProps {
  meetup: Meetup;
  visible: boolean;
  onResponse: (response: 'yes' | 'no') => void;
  onDismiss: () => void;
}

export default function RallyNotification({
  meetup,
  visible,
  onResponse,
  onDismiss,
}: RallyNotificationProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <Card style={styles.card}>
          <Text style={styles.title}>Rally Request</Text>
          <Text style={styles.message}>
            {meetup.name || 'Someone wants to meet up!'}
          </Text>
          <View style={styles.buttons}>
            <Button
              title="Yes"
              onPress={() => onResponse('yes')}
              variant="primary"
              size="large"
              style={styles.button}
            />
            <Button
              title="No"
              onPress={() => onResponse('no')}
              variant="secondary"
              size="large"
              style={styles.button}
            />
          </View>
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 18,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 32,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});
