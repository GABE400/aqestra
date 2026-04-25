import { Tabs } from 'expo-router';
import { View } from 'react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#0D0E15',
          borderBottomWidth: 1,
          borderBottomColor: '#232635',
        },
        headerTitleStyle: {
          fontWeight: '700',
          color: '#FFFFFF',
        },
        tabBarStyle: {
          backgroundColor: '#0D0E15',
          borderTopWidth: 1,
          borderTopColor: '#232635',
        },
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#8A8F9E',
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Intelligence',
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: color, opacity: 0.8 }} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => (
            <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: color, opacity: 0.8 }} />
          ),
        }}
      />
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Signal Feed',
          tabBarIcon: ({ color }) => (
            <View style={{ width: 20, height: 20, backgroundColor: color, opacity: 0.8 }} />
          ),
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: 'Watchlist',
          tabBarIcon: ({ color }) => (
            <View style={{ width: 24, height: 4, backgroundColor: color, opacity: 0.8 }} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <View style={{ width: 18, height: 18, borderRadius: 4, borderWidth: 2, borderColor: color, opacity: 0.8 }} />
          ),
        }}
      />
    </Tabs>
  );
}
