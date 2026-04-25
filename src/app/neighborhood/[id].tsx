import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { db, calculateGrowthScore } from '../../utils/db';
import { generateNeighborhoodAnalysis, generateRiskAssessment, askAquestra } from '../../services/ai';
import { id as instantId } from '@instantdb/react-native';
import { LineChart } from 'react-native-gifted-charts';

export default function NeighborhoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = db.useAuth();

  const { isLoading, error, data } = db.useQuery({
    neighborhoods: { $: { where: { id: id } } },
    signals: { $: { where: { neighborhoodId: id } } },
    watchlists: user ? { $: { where: { userId: user.id, neighborhoodId: id } } } : {},
    users: user ? { $: { where: { id: user.id } } } : {}
  });

  const profile = data?.users?.[0];
  const investorType = profile?.investorType;

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [riskAssessment, setRiskAssessment] = useState<string | null>(null);
  const [isRiskAnalyzing, setIsRiskAnalyzing] = useState(false);

  const [question, setQuestion] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [isAsking, setIsAsking] = useState(false);

  const neighborhood = data?.neighborhoods?.[0];
  const areaSignals = [...(data?.signals || [])].sort((a: any, b: any) => b.timestamp - a.timestamp);
  const isWatched = (data?.watchlists?.length || 0) > 0;

  const handleAsk = async () => {
    if (!question.trim() || isAsking) return;
    
    const userMsg = question.trim();
    setQuestion('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAsking(true);
    
    try {
      const answer = await askAquestra(userMsg, areaSignals, investorType);
      setChatMessages(prev => [...prev, { role: 'ai', text: answer }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'ai', text: "Sorry, I couldn't process that question." }]);
    } finally {
      setIsAsking(false);
    }
  };

  const toggleWatchlist = () => {
    if (!user || !id) return;
    
    if (isWatched) {
      db.transact([db.tx.watchlists[data.watchlists[0].id].delete()]);
    } else {
      db.transact([
        db.tx.watchlists[instantId()].update({
          userId: user.id,
          neighborhoodId: id,
          addedAt: Date.now(),
        })
      ]);
    }
  };

  useEffect(() => {
    async function getReports() {
      if (areaSignals.length > 0) {
        if (!aiAnalysis && !isAnalyzing) {
          setIsAnalyzing(true);
          generateNeighborhoodAnalysis(areaSignals, investorType).then(setAiAnalysis).catch(console.error).finally(() => setIsAnalyzing(false));
        }
        if (!riskAssessment && !isRiskAnalyzing) {
          setIsRiskAnalyzing(true);
          generateRiskAssessment(areaSignals).then(setRiskAssessment).catch(console.error).finally(() => setIsRiskAnalyzing(false));
        }
      }
    }
    getReports();
  }, [areaSignals]);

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

  if (!neighborhood) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Area not found.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const score = Math.round(
    calculateGrowthScore(
      neighborhood.infrastructureScore,
      neighborhood.developmentScore,
      neighborhood.commercialScore,
      neighborhood.populationScore
    )
  );

  // Generate mock chart data for the last 6 months
  const chartData = [
    { value: score - 15, label: 'Jan' },
    { value: score - 12, label: 'Feb' },
    { value: score - 8, label: 'Mar' },
    { value: score - 5, label: 'Apr' },
    { value: score - 2, label: 'May' },
    { value: score, label: 'Jun' },
  ];

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  };

  const getSignalColor = (type: string) => {
    switch (type) {
      case 'Infrastructure': return '#3B82F6';
      case 'Development': return '#F59E0B';
      case 'Commercial': return '#8B5CF6';
      case 'Population': return '#10B981';
      default: return '#8A8F9E';
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: neighborhood.name,
          headerStyle: { backgroundColor: '#0D0E15' },
          headerTintColor: '#FFFFFF',
          headerBackTitleVisible: false,
          headerRight: () => (
            <TouchableOpacity onPress={toggleWatchlist} style={styles.headerWatchButton}>
              <Text style={[styles.headerWatchIcon, isWatched && styles.headerWatchIconActive]}>
                {isWatched ? '♥' : '♡'}
              </Text>
            </TouchableOpacity>
          )
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Main Header / Score */}
        <View style={styles.heroSection}>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>{neighborhood.name}</Text>
            <Text style={styles.heroSubtitle}>{neighborhood.city}</Text>
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>Avg Listing</Text>
              <Text style={styles.priceValue}>${(neighborhood.basePrice / 1000).toFixed(0)}k</Text>
            </View>
          </View>
          <View style={styles.mainScoreContainer}>
            <Text style={[styles.mainScoreValue, neighborhood.trend === 'declining' ? styles.scoreRed : styles.scoreGreen]}>
              {score}
            </Text>
            <Text style={styles.mainScoreLabel}>GROWTH SCORE</Text>
            <Text style={[styles.trendBadge, neighborhood.trend === 'declining' ? styles.trendBadgeRed : styles.trendBadgeGreen]}>
              {neighborhood.trend === 'rising' ? '▲ RISING' : '▼ DECLINING'}
            </Text>
          </View>
        </View>

        {/* Growth Trend Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Growth Trend (6M)</Text>
          <View style={styles.chartCard}>
            <LineChart
              data={chartData}
              height={180}
              width={300}
              initialSpacing={20}
              color="#10B981"
              thickness={3}
              hideDataPoints
              hideRules
              yAxisColor="#232635"
              xAxisColor="#232635"
              yAxisTextStyle={{ color: '#8A8F9E', fontSize: 10 }}
              xAxisLabelTextStyle={{ color: '#8A8F9E', fontSize: 10 }}
              noOfSections={4}
              maxValue={100}
              curved
              areaChart
              startFillColor="#10B981"
              startOpacity={0.2}
              endFillColor="#10B981"
              endOpacity={0.01}
            />
          </View>
        </View>

        {/* Score Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Signal Breakdown</Text>
          <View style={styles.breakdownCard}>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Infrastructure (35%)</Text>
              <View style={styles.barContainer}>
                <View style={[styles.barFill, { width: `${neighborhood.infrastructureScore}%`, backgroundColor: '#3B82F6' }]} />
              </View>
              <Text style={styles.breakdownValue}>{neighborhood.infrastructureScore}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Development (30%)</Text>
              <View style={styles.barContainer}>
                <View style={[styles.barFill, { width: `${neighborhood.developmentScore}%`, backgroundColor: '#F59E0B' }]} />
              </View>
              <Text style={styles.breakdownValue}>{neighborhood.developmentScore}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Commercial (20%)</Text>
              <View style={styles.barContainer}>
                <View style={[styles.barFill, { width: `${neighborhood.commercialScore}%`, backgroundColor: '#8B5CF6' }]} />
              </View>
              <Text style={styles.breakdownValue}>{neighborhood.commercialScore}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Population (15%)</Text>
              <View style={styles.barContainer}>
                <View style={[styles.barFill, { width: `${neighborhood.populationScore}%`, backgroundColor: '#10B981' }]} />
              </View>
              <Text style={styles.breakdownValue}>{neighborhood.populationScore}</Text>
            </View>
          </View>
        </View>

        {/* AI Analysis Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Analysis Report</Text>
          <View style={styles.analysisCard}>
            {isAnalyzing ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ActivityIndicator color="#8B5CF6" />
                <Text style={{ color: '#8A8F9E', marginTop: 12, fontSize: 12 }}>Generating Market Report...</Text>
              </View>
            ) : (
              <Text style={styles.analysisText}>
                {aiAnalysis || "No analysis available."}
              </Text>
            )}
          </View>
        </View>

        {/* AI Risk Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: '#EF4444' }]}>Risk Assessment</Text>
          <View style={[styles.analysisCard, { borderColor: '#EF444440' }]}>
            {isRiskAnalyzing ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ActivityIndicator color="#EF4444" />
                <Text style={{ color: '#8A8F9E', marginTop: 12, fontSize: 12 }}>Identifying Risks...</Text>
              </View>
            ) : (
              <Text style={[styles.analysisText, { color: '#FCA5A5' }]}>
                {riskAssessment || "No risk assessment available."}
              </Text>
            )}
          </View>
        </View>

        {/* AI Chat Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chat with Aquestra AI</Text>
          <View style={styles.chatContainer}>
            {chatMessages.length === 0 && (
              <Text style={styles.chatEmptyText}>Ask me anything about ${neighborhood.name}'s growth potential...</Text>
            )}
            {chatMessages.map((msg, index) => (
              <View key={index} style={[styles.chatBubble, msg.role === 'user' ? styles.chatBubbleUser : styles.chatBubbleAI]}>
                <Text style={[styles.chatText, msg.role === 'user' ? styles.chatTextUser : styles.chatTextAI]}>
                  {msg.text}
                </Text>
              </View>
            ))}
            {isAsking && (
              <View style={[styles.chatBubble, styles.chatBubbleAI]}>
                <ActivityIndicator color="#FFFFFF" size="small" />
              </View>
            )}
          </View>
          <View style={styles.chatInputContainer}>
            <TextInput
              style={styles.chatInput}
              value={question}
              onChangeText={setQuestion}
              placeholder="Ask a question..."
              placeholderTextColor="#8A8F9E"
              onSubmitEditing={handleAsk}
            />
            <TouchableOpacity style={styles.chatSendButton} onPress={handleAsk} disabled={isAsking}>
              <Text style={styles.chatSendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Timeline of Signals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Signals</Text>
          {areaSignals.length === 0 ? (
            <Text style={styles.noSignalsText}>No recent signals detected.</Text>
          ) : (
            <View style={styles.timelineContainer}>
              {areaSignals.map((signal) => (
                <View key={signal.id} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <Text style={styles.timelineTime}>{formatTime(signal.timestamp)}</Text>
                    <View style={[styles.timelineDot, { backgroundColor: getSignalColor(signal.type) }]} />
                    <View style={styles.timelineLine} />
                  </View>
                  <View style={styles.timelineRight}>
                    <Text style={[styles.signalType, { color: getSignalColor(signal.type) }]}>
                      {signal.type.toUpperCase()}
                    </Text>
                    <Text style={styles.signalDesc}>{signal.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

      </ScrollView>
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
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#232635',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  heroSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  heroText: {
    flex: 1,
    paddingRight: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#8A8F9E',
    marginBottom: 16,
  },
  priceContainer: {
    backgroundColor: '#161822',
    padding: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#232635',
  },
  priceLabel: {
    fontSize: 10,
    color: '#8A8F9E',
    fontWeight: '700',
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  mainScoreContainer: {
    alignItems: 'flex-end',
  },
  mainScoreValue: {
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 52,
  },
  scoreGreen: { color: '#10B981' },
  scoreRed: { color: '#EF4444' },
  mainScoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#8A8F9E',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  trendBadge: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  trendBadgeGreen: { backgroundColor: '#10B98120', color: '#10B981' },
  trendBadgeRed: { backgroundColor: '#EF444420', color: '#EF4444' },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  chartCard: {
    backgroundColor: '#161822',
    borderRadius: 16,
    padding: 20,
    paddingLeft: 0,
    borderWidth: 1,
    borderColor: '#232635',
    alignItems: 'center',
  },
  breakdownCard: {
    backgroundColor: '#161822',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#232635',
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  breakdownLabel: {
    width: 140,
    fontSize: 12,
    color: '#8A8F9E',
    fontWeight: '600',
  },
  barContainer: {
    flex: 1,
    height: 6,
    backgroundColor: '#232635',
    borderRadius: 3,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  breakdownValue: {
    width: 30,
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'right',
  },
  analysisCard: {
    backgroundColor: '#161822',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#232635',
  },
  analysisText: {
    fontSize: 15,
    color: '#D1D5DB',
    lineHeight: 24,
  },
  noSignalsText: {
    color: '#8A8F9E',
    fontStyle: 'italic',
  },
  timelineContainer: {
    marginLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineLeft: {
    width: 60,
    alignItems: 'center',
    marginRight: 12,
  },
  timelineTime: {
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
  timelineRight: {
    flex: 1,
    backgroundColor: '#161822',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#232635',
  },
  signalType: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  signalDesc: {
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 22,
  },
  headerWatchButton: {
    marginRight: 16,
  },
  headerWatchIcon: {
    fontSize: 24,
    color: '#8A8F9E',
  },
  headerWatchIconActive: {
    color: '#EF4444',
  },
  chatContainer: {
    backgroundColor: '#161822',
    borderRadius: 16,
    padding: 16,
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#232635',
    marginBottom: 12,
  },
  chatEmptyText: {
    color: '#8A8F9E',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
  chatBubble: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    maxWidth: '85%',
  },
  chatBubbleUser: {
    backgroundColor: '#3B82F6',
    alignSelf: 'flex-end',
  },
  chatBubbleAI: {
    backgroundColor: '#232635',
    alignSelf: 'flex-start',
  },
  chatText: {
    fontSize: 14,
    lineHeight: 20,
  },
  chatTextUser: {
    color: '#FFFFFF',
  },
  chatTextAI: {
    color: '#D1D5DB',
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#161822',
    borderWidth: 1,
    borderColor: '#232635',
    borderRadius: 12,
    padding: 14,
    color: '#FFFFFF',
    marginRight: 10,
  },
  chatSendButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  chatSendButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});


