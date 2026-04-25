import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { db, calculateGrowthScore } from '../../utils/db';

export default function ExploreScreen() {
  const router = useRouter();
  const { isLoading, error, data } = db.useQuery({ neighborhoods: {} });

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

  const neighborhoods = data?.neighborhoods || [];

  const getMarkerColor = (score: number) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Amber
    return '#EF4444'; // Red
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 37.0902,
          longitude: -95.7129,
          latitudeDelta: 30,
          longitudeDelta: 30,
        }}
        userInterfaceStyle="dark"
      >
        {neighborhoods.map((n: any) => {
          const score = Math.round(calculateGrowthScore(
            n.infrastructureScore,
            n.developmentScore,
            n.commercialScore,
            n.populationScore
          ));
          
          return (
            <Marker
              key={n.id}
              coordinate={{ latitude: n.lat || 0, longitude: n.lng || 0 }}
              pinColor={getMarkerColor(score)}
            >
              <Callout onPress={() => router.push(`/neighborhood/${n.id}`)}>
                <View style={styles.callout}>
                  <Text style={styles.calloutTitle}>{n.name}</Text>
                  <Text style={styles.calloutSubtitle}>{n.city}</Text>
                  <Text style={[styles.calloutScore, { color: getMarkerColor(score) }]}>
                    Growth Score: {score}
                  </Text>
                  <Text style={styles.calloutLink}>Tap to analyze signals →</Text>
                </View>
              </Callout>
            </Marker>
          );
        })}
      </MapView>
      
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.legendText}>High Growth</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
          <Text style={styles.legendText}>Emerging</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
          <Text style={styles.legendText}>Stable/Declining</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E15',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0D0E15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callout: {
    width: 200,
    padding: 8,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  calloutSubtitle: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
  },
  calloutScore: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  calloutLink: {
    fontSize: 10,
    color: '#3B82F6',
    fontWeight: '600',
  },
  legend: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    backgroundColor: '#161822',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#232635',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
});
