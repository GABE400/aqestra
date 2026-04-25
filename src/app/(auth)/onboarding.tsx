import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../utils/db';

const INVESTOR_TYPES = [
  { id: 'flipper', title: 'Flipper', description: 'Quick turnarounds, high development score weight' },
  { id: 'buy_hold', title: 'Buy & Hold', description: 'Long term growth, infrastructure weight' },
  { id: 'developer', title: 'Developer', description: 'Raw land and early commercial signals' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { user } = db.useAuth();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleComplete = async () => {
    if (selectedType && user) {
      setIsSaving(true);
      try {
        await db.transact([
          db.tx.users[user.id].update({
            investorType: selectedType,
          })
        ]);
        router.replace('/(tabs)/dashboard');
      } catch (e) {
        console.error("Error saving profile:", e);
      } finally {
        setIsSaving(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What's your strategy?</Text>
      <Text style={styles.subtitle}>
        We tailor the Growth Potential Score to surface signals that match your investment profile.
      </Text>

      <View style={styles.optionsList}>
        {INVESTOR_TYPES.map((type) => {
          const isSelected = selectedType === type.id;
          return (
            <TouchableOpacity
              key={type.id}
              style={[styles.optionCard, isSelected && styles.optionCardSelected]}
              onPress={() => setSelectedType(type.id)}
            >
              <Text style={[styles.optionTitle, isSelected && styles.textSelected]}>
                {type.title}
              </Text>
              <Text style={styles.optionDescription}>
                {type.description}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.button, (!selectedType || isSaving) && styles.buttonDisabled]}
        onPress={handleComplete}
        disabled={!selectedType || isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Go to Dashboard</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E15',
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#8A8F9E',
    lineHeight: 24,
    marginBottom: 40,
  },
  optionsList: {
    marginBottom: 40,
  },
  optionCard: {
    backgroundColor: '#161822',
    borderWidth: 2,
    borderColor: '#232635',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  optionCardSelected: {
    borderColor: '#10B981',
    backgroundColor: '#10B98115',
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  textSelected: {
    color: '#10B981',
  },
  optionDescription: {
    fontSize: 14,
    color: '#8A8F9E',
  },
  button: {
    backgroundColor: '#10B981',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#232635',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
