import { Stack } from 'expo-router';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0D0E15', // Deep slate/black
    card: '#161822',
    text: '#FFFFFF',
    border: '#232635',
    primary: '#10B981', // Neon green accent for rising trends
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={CustomDarkTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="neighborhood/[id]" />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
