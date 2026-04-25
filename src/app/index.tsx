import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { db } from '../utils/db';

export default function Index() {
  const { isLoading: authLoading, user } = db.useAuth();
  
  // Only query if we have a user
  const { isLoading: queryLoading, data } = db.useQuery(
    user ? { users: { $: { where: { id: user.id } } } } : {}
  );

  const isLoading = authLoading || (user && queryLoading);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D0E15', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (user) {
    const profile = data?.users?.[0];
    // If user exists but no profile or no investorType, go to onboarding
    if (!profile?.investorType) {
      return <Redirect href="/(auth)/onboarding" />;
    }
    return <Redirect href="/(tabs)/dashboard" />;
  }

  return <Redirect href="/(auth)/login" />;
}
