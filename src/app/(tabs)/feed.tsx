import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { db } from '../../utils/db';

export default function FeedScreen() {
  const { isLoading, error, data } = db.useQuery({ signals: {}, neighborhoods: {} });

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

  const dbSignals = data?.signals || [];
  const dbNeighborhoods = data?.neighborhoods || [];

  // Sort signals chronologically (newest first)
  const signals = [...dbSignals].sort((a: any, b: any) => b.timestamp - a.timestamp);

  const getNeighborhoodName = (id: string) => {
    return dbNeighborhoods.find((n: any) => n.id === id)?.name || 'Unknown Area';
  };

  const getSignalColor = (type: string) => {
    switch (type) {
      case 'Infrastructure': return '#3B82F6'; // Blue
      case 'Development': return '#F59E0B'; // Orange
      case 'Commercial': return '#8B5CF6'; // Purple
      case 'Population': return '#10B981'; // Green
      default: return '#8A8F9E';
    }
  };

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const renderItem = ({ item }: { item: typeof signals[0] }) => {
    const typeColor = getSignalColor(item.type);
    return (
      <View style={styles.feedItem}>
        <View style={styles.timeColumn}>
          <Text style={styles.timeText}>{formatTime(item.timestamp)}</Text>
          <View style={[styles.timelineDot, { backgroundColor: typeColor }]} />
          <View style={styles.timelineLine} />
        </View>
        <View style={styles.contentColumn}>
          <View style={styles.contentHeader}>
            <Text style={[styles.typeBadge, { color: typeColor, borderColor: typeColor }]}>
              {item.type.toUpperCase()}
            </Text>
            <Text style={styles.areaText}>{getNeighborhoodName(item.neighborhoodId)}</Text>
          </View>
          <Text style={styles.descriptionText}>{item.description}</Text>
          <View style={styles.impactContainer}>
            <Text style={styles.impactLabel}>IMPACT SCORE:</Text>
            <Text style={styles.impactValue}>{item.impactScore}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {signals.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No signals found in database.</Text>
        </View>
      ) : (
        <FlatList
          data={signals}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.title}>Live Signals</Text>
              <Text style={styles.subtitle}>Real-time tracking across all regions</Text>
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
  feedItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timeColumn: {
    width: 60,
    alignItems: 'center',
    marginRight: 12,
  },
  timeText: {
    fontSize: 12,
    color: '#8A8F9E',
    fontWeight: '600',
    marginBottom: 8,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#232635',
  },
  contentColumn: {
    flex: 1,
    backgroundColor: '#161822',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#232635',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeBadge: {
    fontSize: 10,
    fontWeight: '700',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  areaText: {
    fontSize: 12,
    color: '#8A8F9E',
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 24,
    marginBottom: 12,
  },
  impactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  impactLabel: {
    fontSize: 10,
    color: '#8A8F9E',
    fontWeight: '700',
    marginRight: 6,
  },
  impactValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
