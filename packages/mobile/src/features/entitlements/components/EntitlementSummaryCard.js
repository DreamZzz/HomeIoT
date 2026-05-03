import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const renderMetric = (label, value) => (
  <View style={styles.metric} key={label}>
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={styles.metricValue}>{value ?? '-'}</Text>
  </View>
);

export default function EntitlementSummaryCard({
  entitlement,
  title = '额度状态',
  compact = false,
}) {
  if (!entitlement) {
    return null;
  }

  const metrics = [
    ['日额度', entitlement.dailyQuota],
    ['今日已用', entitlement.usedToday],
    ['免费剩余', entitlement.freeRemaining],
    ['积分余额', entitlement.creditBalance],
  ];

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.statusPill, entitlement.allowed ? styles.statusAllowed : styles.statusBlocked]}>
          <Text style={[styles.statusText, entitlement.allowed ? styles.statusTextAllowed : styles.statusTextBlocked]}>
            {entitlement.allowed ? '允许发起' : '当前受限'}
          </Text>
        </View>
      </View>
      <View style={styles.metricsRow}>
        {metrics.map(([label, value]) => renderMetric(label, value))}
      </View>
      <Text style={styles.reasonLabel}>阻断原因</Text>
      <Text style={styles.reasonText}>{entitlement.blockingReason || '无'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
  },
  cardCompact: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    color: '#17324D',
    fontWeight: '700',
    fontSize: 16,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusAllowed: {
    backgroundColor: '#E8F4EA',
  },
  statusBlocked: {
    backgroundColor: '#FCE8E8',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusTextAllowed: {
    color: '#245C2E',
  },
  statusTextBlocked: {
    color: '#8A1F1F',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  metric: {
    width: '50%',
    marginBottom: 12,
  },
  metricLabel: {
    color: '#718292',
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    color: '#17324D',
    fontWeight: '700',
    fontSize: 18,
  },
  reasonLabel: {
    color: '#718292',
    fontSize: 12,
    marginBottom: 4,
  },
  reasonText: {
    color: '#4F6173',
    lineHeight: 20,
  },
});
