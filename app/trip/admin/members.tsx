import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Platform,
  Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTripStore } from '@/store/tripStore';
import { useAuthStore } from '@/store/authStore';
import SnowAnimation from '@/components/ui/SnowAnimation';
import { theme } from '@/constants/theme';
import type { TripMember } from '@/types/trip';

export default function AdminMembersScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { currentTrip, members, fetchTripMembers } = useTripStore();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (currentTrip?.id) {
      fetchTripMembers(currentTrip.id);
    }
  }, [currentTrip?.id, fetchTripMembers]);

  const isCreator = currentTrip && user && currentTrip.created_by === user.id;
  const memberCount = members.length;
  const maxMembers = currentTrip?.expected_group_size ?? 0;
  const joinCode = currentTrip?.id ?? '';

  const handleCopyCode = async () => {
    if (!joinCode) return;
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(joinCode);
      } else {
        Clipboard.setString(joinCode);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      Alert.alert('Error', 'Could not copy to clipboard');
    }
  };

  const handleShare = async () => {
    if (!joinCode || !currentTrip) return;
    try {
      await Share.share({
        message: `Join my trip "${currentTrip.name}" on PowPlan. Use this code to join: ${joinCode}`,
        title: `Join ${currentTrip.name}`,
      });
    } catch (e) {
      // User cancelled or share not available
    }
  };

  if (!currentTrip) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>No trip selected</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.link}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!isCreator) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Only the trip admin can manage members.</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.link}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        <SnowAnimation />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Members</Text>
            <Text style={styles.countText}>
              {memberCount} / {maxMembers} members
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Invite code</Text>
            <Text style={styles.hint}>Share this code so others can join the trip in the Join Trip screen.</Text>
            <View style={styles.codeRow}>
              <Text style={styles.codeText} selectable>
                {joinCode}
              </Text>
              <TouchableOpacity style={styles.copyButton} onPress={handleCopyCode} activeOpacity={0.7}>
                <Text style={styles.copyButtonText}>{copied ? 'Copied!' : 'Copy'}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.7}>
              <Text style={styles.shareButtonText}>Share invite</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Who's in the trip</Text>
            {members.length === 0 ? (
              <Text style={styles.emptyMembers}>No members yet. Share the code above to invite people.</Text>
            ) : (
              members.map((member) => (
                <MemberRow
                  key={member.id}
                  member={member}
                  role={member.role === 'creator' ? 'Admin' : 'Member'}
                  displayName={member.user_id === user?.id ? 'You' : 'Trip member'}
                />
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function MemberRow({
  member,
  role,
  displayName,
}: {
  member: TripMember;
  role: 'Admin' | 'Member';
  displayName: string;
}) {
  return (
    <View style={styles.memberRow}>
      <View style={styles.memberBullet} />
      <Text style={styles.memberName}>{displayName}</Text>
      <Text style={styles.memberRole}>{role}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1E293B',
  },
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 16,
  },
  link: {
    fontSize: 16,
    color: theme.colors.primary,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  countText: {
    fontSize: 16,
    color: '#94A3B8',
  },
  hint: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 12,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  codeText: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  copyButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  copyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  shareButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyMembers: {
    fontSize: 14,
    color: '#94A3B8',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    gap: 10,
  },
  memberBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
  },
  memberName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  memberRole: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
