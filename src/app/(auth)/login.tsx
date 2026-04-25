import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../utils/db';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email to receive a magic code.');
      return;
    }

    setIsLoading(true);
    try {
      await db.auth.sendMagicCode({ email: email.toLowerCase().trim() });
      router.push({
        pathname: '/(auth)/verify',
        params: { email: email.toLowerCase().trim() }
      });
    } catch (error: any) {
      Alert.alert('Login Error', error.message || 'Could not send magic code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image 
          source={require('../../../assets/images/logo.png')} 
          style={styles.logoImage} 
          resizeMode="contain"
        />
        <Text style={styles.subtitle}>Real Estate Signal Intelligence</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Enter your email to receive a magic code</Text>
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#8A8F9E"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <TouchableOpacity 
            style={[styles.button, isLoading && { opacity: 0.7 }]} 
            onPress={handleSendCode}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Get Magic Code</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E15',
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  subtitle: {
    fontSize: 16,
    color: '#8A8F9E',
    marginBottom: 48,
    fontWeight: '500',
  },
  form: {
    width: '100%',
    maxWidth: 400,
  },
  label: {
    color: '#8A8F9E',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#161822',
    borderWidth: 1,
    borderColor: '#232635',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#10B981',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    justifyContent: 'center',
    height: 60,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
