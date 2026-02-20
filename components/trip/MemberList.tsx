import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TripMember } from '@/types/trip';

interface MemberListProps {
  members: TripMember[];
}

export default function MemberList({ members }: MemberListProps) {
  if (members.length === 0) {
    return (
      <Text style={styles.emptyText}>No members yet</Text>
    );
  }

  return (
    <View>
      {members.map((member) => (
        <View key={member.id} style={styles.memberItem}>
          <View style={styles.memberInfo}>
            <Text style={styles.memberRole}>{member.role === 'creator' ? 'Admin' : 'Member'}</Text>
            <Text style={styles.memberId}>{member.user_id.slice(0, 8)}...</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  memberItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberRole: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginRight: 8,
    textTransform: 'capitalize',
  },
  memberId: {
    fontSize: 14,
    color: '#8E8E93',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    paddingVertical: 24,
  },
});
