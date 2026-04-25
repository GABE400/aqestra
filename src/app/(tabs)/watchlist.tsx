import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { db, calculateGrowthScore } from '../../utils/db';

export default function WatchlistScreen() {
  const router = useRouter();
  const { user } = db.useAuth();
  const { isLoading, error, data } = db.useQuery({ 
    neighborhoods: {},
    watchlists: user ? { $: { where: { userId: user.id } } } : {}
  });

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
  const dbWatchlist = data?.watchlists || [];

  // Filter neighborhoods that are in the user's watchlist
  const watchedAreas = dbAreas.filter((n: any) => 
    dbWatchlist.some((w: any) => w.neighborhoodId === n.id)
  );
  
  const areas = watchedAreas.map((n: any) => ({
    ...n,
    score: Math.round(calculateGrowthScore(
      n.infrastructureScore,
      n.developmentScore,
      n.commercialScore,
      n.populationScore
    )),
  }));


  const renderItem = ({ item }: { item: typeof areas[0] }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/neighborhood/${item.id}`)}
    >
      <View style={styles.cardInfo}>
        <Text style={styles.areaName}>{item.name}</Text>
        <Text style={styles.cityName}>{item.city}</Text>
        
        <View style={styles.alertBadge}>
          <Text style={styles.alertText}>
            {item.trend === 'rising' ? '🔥 1 New Signal' : 'No new signals'}
          </Text>
        </View>
      </View>
      
      <View style={styles.scoreContainer}>
        <Text style={[styles.scoreValue, item.trend === 'declining' ? styles.scoreRed : styles.scoreGreen]}>
          {item.score}
        </Text>
        <Text style={styles.scoreLabel}>SCORE</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {areas.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No data available to watch yet.</Text>
        </View>
      ) : (
        <FlatList
          data={areas}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.title}>Your Watchlist</Text>
              <Text style={styles.subtitle}>Areas you are tracking for growth</Text>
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
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  areaName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cityName: {
    fontSize: 14,
    color: '#8A8F9E',
    marginTop: 4,
    marginBottom: 12,
  },
  alertBadge: {
    backgroundColor: '#232635',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  alertText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  scoreContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: 16,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: '800',
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8A8F9E',
  },
  scoreGreen: {
    color: '#10B981',
  },
  scoreRed: {
    color: '#EF4444',
  },
});
