import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import useIntegrationsModel from '../hooks/useIntegrationsModel';

export default function IntegrationsScreen() {
  const { integrations, loading, refreshing, error, refresh } = useIntegrationsModel();

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载集成状态...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>能力集成</Text>
        <Text style={styles.heroSubtitle}>查看当前 provider 模式、真实参数是否就绪，以及下一步接入指引。</Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {integrations.map((integration) => (
        <View key={integration.capability} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{integration.capability}</Text>
            <Text style={styles.cardMode}>{integration.mode}</Text>
          </View>
          <Text style={styles.cardMeta}>
            provider: {integration.providerName} · configured: {integration.configured ? 'yes' : 'no'} · healthy: {integration.healthy ? 'yes' : 'no'}
          </Text>
          <Text style={styles.cardGuidance}>{integration.guidance || '暂无额外接入说明。'}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F6F8',
  },
  centerStateText: {
    marginTop: 12,
    color: '#516170',
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#17324D',
  },
  heroSubtitle: {
    marginTop: 8,
    color: '#5E7082',
    lineHeight: 21,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontWeight: '700',
    color: '#17324D',
    textTransform: 'capitalize',
  },
  cardMode: {
    color: '#2F5C88',
    fontWeight: '700',
    fontSize: 12,
  },
  cardMeta: {
    marginTop: 8,
    color: '#6B7D90',
    fontSize: 12,
    lineHeight: 18,
  },
  cardGuidance: {
    marginTop: 10,
    color: '#516170',
    lineHeight: 21,
  },
  errorText: {
    color: '#B42318',
    backgroundColor: '#FEE4E2',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
});
