import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../utils/db';

const INVESTOR_TYPES = [
  { id: 'flipper', title: 'Flipper', description: 'Quick turnarounds, high development score weight' },
  { id: 'buy_hold', title: 'Buy & Hold', description: 'Long term growth, infrastructure weight' },
  { id: 'developer', title: 'Developer', description: 'Raw land and early commercial signals' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = db.useAuth();
  const { data } = db.useQuery(
    user ? { users: { $: { where: { id: user.id } } } } : {}
  );

  const profile = data?.users?.[0];

  const handleSignOut = async () => {
    try {
      await db.auth.signOut();
      router.replace('/(auth)/login');
    } catch (e) {
      Alert.alert('Error', 'Could not sign out.');
    }
  };

  const updateStrategy = async (typeId: string) => {
    if (!user) return;
    try {
      await db.transact([
        db.tx.users[user.id].update({
          investorType: typeId,
        })
      ]);
      Alert.alert('Strategy Updated', `Your intelligence is now tailored for: ${typeId.toUpperCase()}`);
    } catch (e) {
      Alert.alert('Error', 'Could not update strategy.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>{user?.email?.[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>BETA ACCESS</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Investment Strategy</Text>
        <Text style={styles.sectionSubtitle}>Change your strategy to retune the AI analysis.</Text>
        
        {INVESTOR_TYPES.map((type) => {
          const isSelected = profile?.investorType === type.id;
          return (
            <TouchableOpacity
              key={type.id}
              style={[styles.optionCard, isSelected && styles.optionCardSelected]}
              onPress={() => updateStrategy(type.id)}
            >
              <View style={styles.optionHeader}>
                <Text style={[styles.optionTitle, isSelected && styles.textSelected]}>
                  {type.title}
                </Text>
                {isSelected && <View style={styles.selectedDot} />}
              </View>
              <Text style={styles.optionDescription}>{type.description}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Aquestra v1.0.0-alpha</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E15',
  },
  header: {
    alignItems: 'center',
    padding: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#232635',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  email: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#232635',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#8A8F9E',
    marginBottom: 20,
  },
  optionCard: {
    backgroundColor: '#161822',
    borderWidth: 1,
    borderColor: '#232635',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  optionCardSelected: {
    borderColor: '#10B981',
    backgroundColor: '#10B98105',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  textSelected: {
    color: '#10B981',
  },
  selectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  optionDescription: {
    fontSize: 12,
    color: '#8A8F9E',
  },
  signOutButton: {
    backgroundColor: '#161822',
    borderWidth: 1,
    borderColor: '#EF444450',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  signOutButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700',
  },
  version: {
    textAlign: 'center',
    color: '#232635',
    fontSize: 12,
    marginBottom: 40,
  },
});
