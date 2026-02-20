import React, { useCallback, useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Switch, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/store/authStore';
import { useTripStore } from '@/store/tripStore';
import { uploadAvatar, deleteAvatar } from '@/lib/profiles';
import { supabase } from '@/lib/supabase/client';
import SnowAnimation from '@/components/ui/SnowAnimation';
import { theme } from '@/constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut, user } = useAuthStore();
  const { currentTrip, fetchTripMembers, myLocationSharingEnabled, setLocationSharing } = useTripStore();
  const [sharingToggleBusy, setSharingToggleBusy] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [loadingAvatar, setLoadingAvatar] = useState(true);

  // Fetch user's avatar URL
  useEffect(() => {
    const fetchAvatar = async () => {
      if (!user?.id) {
        setLoadingAvatar(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('avatar_url')
          .eq('user_id', user.id)
          .single();
        
        if (!error && data?.avatar_url) {
          setAvatarUrl(data.avatar_url);
        }
      } catch (error) {
        console.error('Error fetching avatar:', error);
      } finally {
        setLoadingAvatar(false);
      }
    };
    fetchAvatar();
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      if (currentTrip?.id) fetchTripMembers(currentTrip.id);
    }, [currentTrip?.id, fetchTripMembers])
  );

  const handlePickImage = async () => {
    if (!user?.id) return;

    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to upload an avatar.');
      return;
    }

    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setUploadingAvatar(true);
      try {
        const url = await uploadAvatar(user.id, result.assets[0].uri);
        if (url) {
          setAvatarUrl(url);
          Alert.alert('Success', 'Avatar uploaded successfully!');
        } else {
          Alert.alert('Error', 'Failed to upload avatar. Please try again.');
        }
      } catch (error: any) {
        console.error('Error uploading avatar:', error);
        const errorMessage = error?.message || 'Failed to upload avatar. Please try again.';
        Alert.alert('Error', errorMessage);
      } finally {
        setUploadingAvatar(false);
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user?.id) return;
    
    Alert.alert(
      'Remove Avatar',
      'Are you sure you want to remove your avatar?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setUploadingAvatar(true);
            try {
              await deleteAvatar(user.id);
              setAvatarUrl(null);
            } catch (error) {
              console.error('Error removing avatar:', error);
              Alert.alert('Error', 'Failed to remove avatar. Please try again.');
            } finally {
              setUploadingAvatar(false);
            }
          },
        },
      ]
    );
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <SnowAnimation />
        <View style={styles.content}>
          <Text style={styles.title}>Profile</Text>
          {user && (
            <View style={styles.userInfo}>
              {/* Avatar Section */}
              <View style={styles.avatarSection}>
                <TouchableOpacity
                  style={styles.avatarContainer}
                  onPress={handlePickImage}
                  disabled={uploadingAvatar}
                  activeOpacity={0.7}
                >
                  {loadingAvatar ? (
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                  ) : avatarUrl ? (
                    <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Text style={styles.avatarPlaceholderText}>
                        {user.email?.charAt(0).toUpperCase() || '?'}
                      </Text>
                    </View>
                  )}
                  {uploadingAvatar && (
                    <View style={styles.uploadingOverlay}>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
                <View style={styles.avatarActions}>
                  <TouchableOpacity
                    style={styles.avatarButton}
                    onPress={handlePickImage}
                    disabled={uploadingAvatar}
                  >
                    <Text style={styles.avatarButtonText}>
                      {avatarUrl ? 'Change' : 'Upload'} Avatar
                    </Text>
                  </TouchableOpacity>
                  {avatarUrl && (
                    <TouchableOpacity
                      style={[styles.avatarButton, styles.removeButton]}
                      onPress={handleRemoveAvatar}
                      disabled={uploadingAvatar}
                    >
                      <Text style={[styles.avatarButtonText, styles.removeButtonText]}>Remove</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={styles.avatarHint}>
                  Your avatar will appear on the map instead of initials
                </Text>
              </View>
              <Text style={styles.email}>{user.email}</Text>
            </View>
          )}

          {currentTrip && (
            <View style={styles.sharingSection}>
              <View style={styles.sharingRow}>
                <Text style={styles.sharingLabel}>Share my location on the map</Text>
                <Switch
                  value={myLocationSharingEnabled !== false}
                  onValueChange={async (enabled) => {
                    if (!currentTrip.id || sharingToggleBusy) return;
                    setSharingToggleBusy(true);
                    // Always save the actual value - false if user turns it off, true if user turns it on
                    await setLocationSharing(currentTrip.id, enabled);
                    setSharingToggleBusy(false);
                  }}
                  trackColor={{ false: theme.colors.border, true: theme.colors.primaryLight }}
                  thumbColor={myLocationSharingEnabled !== false ? theme.colors.primary : theme.colors.textTertiary}
                />
              </View>
              <Text style={styles.sharingHint}>
                When on, your position is shown to other trip members on the map.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <Text style={styles.signOutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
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
  content: {
    flex: 1,
    padding: 32,
  },
  title: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '700',
    marginBottom: 32,
  },
  userInfo: {
    marginBottom: 32,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
    overflow: 'hidden',
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    position: 'relative',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  avatarButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.primary,
  },
  removeButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  avatarButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  removeButtonText: {
    color: '#94A3B8',
  },
  avatarHint: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
  },
  email: {
    fontSize: 18,
    color: '#94A3B8',
    textAlign: 'center',
  },
  sharingSection: {
    marginBottom: 32,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: 0,
  },
  sharingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sharingLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    flex: 1,
  },
  sharingHint: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: theme.spacing.sm,
  },
  signOutButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 'auto',
  },
  signOutButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
