import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput, Alert, Animated, Image } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { db, calculateGrowthScore, seedDatabase } from '../../utils/db';
import { generateSignalFromText } from '../../services/ai';
import { id } from '@instantdb/react-native';

function NeighborhoodCard({ item, index, toggleWatchlist, isWatched, router }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        delay: index * 100,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY }] }}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/neighborhood/${item.id}`)}
      >
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={styles.areaName}>{item.name}</Text>
              <TouchableOpacity onPress={() => toggleWatchlist(item.id)} style={styles.watchButton}>
                <Text style={[styles.watchIcon, isWatched && styles.watchIconActive]}>
                  {isWatched ? '♥' : '♡'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.cityName}>{item.city}</Text>
          </View>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>GROWTH SCORE</Text>
            <Text style={[styles.scoreValue, item.trend === 'declining' ? styles.scoreRed : styles.scoreGreen]}>
              {item.score}
            </Text>
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <Text style={styles.trendLabel}>
            Trend: <Text style={item.trend === 'rising' ? styles.scoreGreen : styles.scoreRed}>
              {item.trend.toUpperCase()}
            </Text>
          </Text>
          <Text style={styles.priceLabel}>Avg: ${(item.basePrice / 1000).toFixed(0)}k</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = db.useAuth();
  const { isLoading, error, data } = db.useQuery({ 
    neighborhoods: {},
    watchlists: user ? { $: { where: { userId: user.id } } } : {}
  });
  
  const [newsText, setNewsText] = useState('Apple announces 5,000 person campus in East Downtown Austin');
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleWatchlist = (neighborhoodId: string) => {
    if (!user) return;
    
    const existing = data?.watchlists?.find((w: any) => w.neighborhoodId === neighborhoodId);
    
    if (existing) {
      db.transact([db.tx.watchlists[existing.id].delete()]);
    } else {
      db.transact([
        db.tx.watchlists[id()].update({
          userId: user.id,
          neighborhoodId,
          addedAt: Date.now(),
        })
      ]);
    }
  };

  const handleGenerateSignal = async () => {
    if (!newsText.trim()) return;
    
    setIsGenerating(true);
    try {
      const neighborhoodId = data?.neighborhoods?.[0]?.id; // Mock to first neighborhood
      if (neighborhoodId) {
        await generateSignalFromText(newsText, neighborhoodId);
        Alert.alert('Success', 'Signal generated and processed by AI.');
        setNewsText('');
      }
    } catch (e) {
      Alert.alert('Error', 'Could not generate signal.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={{ color: 'red' }}>Error: {error.message}</Text>
      </View>
    );
  }

  const dbAreas = data?.neighborhoods || [];

  // Calculate scores and sort by highest score
  const areas = dbAreas.map((n: any) => ({
    ...n,
    score: Math.round(calculateGrowthScore(
      n.infrastructureScore,
      n.developmentScore,
      n.commercialScore,
      n.populationScore
    )),
  })).sort((a: any, b: any) => b.score - a.score);

  const renderItem = ({ item, index }: { item: typeof areas[0], index: number }) => {
    const isWatched = data?.watchlists?.some((w: any) => w.neighborhoodId === item.id);
    return (
      <NeighborhoodCard 
        item={item} 
        index={index} 
        toggleWatchlist={toggleWatchlist} 
        isWatched={isWatched} 
        router={router} 
      />
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          headerShown: true,
          title: 'Aquestra',
          headerStyle: { backgroundColor: '#0D0E15' },
          headerTintColor: '#FFFFFF',
          headerLeft: () => (
            <Image 
              source={require('../../../assets/images/logo.png')} 
              style={{ width: 32, height: 32, marginLeft: 16 }} 
              resizeMode="contain"
            />
          ),
        }} 
      />
      {areas.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No data found in your InstantDB project.</Text>
          <TouchableOpacity style={styles.seedButton} onPress={seedDatabase}>
            <Text style={styles.seedButtonText}>Seed Database</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={areas}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.title}>Top Opportunities</Text>
              <Text style={styles.subtitle}>Based on live growth signals</Text>
            </View>
          }
          ListFooterComponent={
            <View style={styles.sandboxContainer}>
              <Text style={styles.sandboxTitle}>🤖 Groq AI Sandbox</Text>
              <Text style={styles.sandboxSubtitle}>Paste a real estate news headline below. Groq will parse it and instantly write a signal to Austin!</Text>
              
              <TextInput 
                style={styles.sandboxInput}
                value={newsText}
                onChangeText={setNewsText}
                multiline
                placeholder="Paste news text here..."
                placeholderTextColor="#8A8F9E"
              />
              
              <TouchableOpacity 
                style={[styles.sandboxButton, isGenerating && { opacity: 0.7 }]} 
                onPress={handleGenerateSignal}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.sandboxButtonText}>Generate Signal via Groq</Text>
                )}
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E15',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0D0E15',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    color: '#8A8F9E',
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  seedButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  seedButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#8A8F9E',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#161822',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#232635',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  areaName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cityName: {
    fontSize: 14,
    color: '#8A8F9E',
    marginTop: 4,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#8A8F9E',
    letterSpacing: 0.5,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: '800',
  },
  scoreGreen: {
    color: '#10B981',
  },
  scoreRed: {
    color: '#EF4444',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#232635',
  },
  trendLabel: {
    fontSize: 14,
    color: '#8A8F9E',
    fontWeight: '500',
  },
  priceLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  sandboxContainer: {
    marginTop: 24,
    padding: 20,
    backgroundColor: '#1F1B2C', // Slight purple tint for AI feature
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3B2D59',
  },
  sandboxTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  sandboxSubtitle: {
    fontSize: 14,
    color: '#A79EC1',
    marginBottom: 16,
    lineHeight: 20,
  },
  sandboxInput: {
    backgroundColor: '#161822',
    borderWidth: 1,
    borderColor: '#232635',
    borderRadius: 8,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  sandboxButton: {
    backgroundColor: '#8B5CF6', // Purple for AI
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sandboxButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  watchButton: {
    padding: 4,
  },
  watchIcon: {
    fontSize: 24,
    color: '#8A8F9E',
  },
  watchIconActive: {
    color: '#EF4444',
  },
});

