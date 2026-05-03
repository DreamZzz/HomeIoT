import React from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getExecutionModeLabel, getRunReadableStatus, getRunTaskStateLabel } from '../api';
import useRunDetailModel from '../hooks/useRunDetailModel';

const formatDateTime = (value) => {
  if (!value) {
    return '刚刚';
  }

  try {
    return new Date(value).toLocaleString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return value;
  }
};

export default function RunDetailScreen({ navigation, route }) {
  const runId = route.params?.runId;
  const {
    run,
    loading,
    refreshing,
    streaming,
    acting,
    error,
    refresh,
    retryRun,
    cancelRun,
  } = useRunDetailModel(runId);

  const handleRetry = async () => {
    try {
      await retryRun();
    } catch (retryError) {
      Alert.alert('重试失败', retryError.response?.data?.message || '请稍后再试。');
    }
  };

  const handleCancel = async () => {
    try {
      await cancelRun();
    } catch (cancelError) {
      Alert.alert('取消失败', cancelError.response?.data?.message || '请稍后再试。');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载 Run 详情...</Text>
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
        <Text style={styles.heroTitle}>{run?.workflowType || 'Run'}</Text>
        <Text style={styles.heroSubtitle}>
          状态：{getRunReadableStatus(run)} {streaming ? '· 正在接收事件流' : ''}
        </Text>
        <Text style={styles.heroMeta}>开始于 {formatDateTime(run?.startedAt)}</Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            (acting || run?.status === 'RUNNING') && styles.actionButtonDisabled,
          ]}
          onPress={handleRetry}
          disabled={acting || run?.status === 'RUNNING'}
        >
          <Text
            style={[
              styles.actionButtonText,
              (acting || run?.status === 'RUNNING') && styles.actionButtonTextDisabled,
            ]}
          >
            重试
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonDanger]}
          onPress={handleCancel}
          disabled={acting || run?.status !== 'RUNNING'}
        >
          <Text style={[styles.actionButtonText, styles.actionButtonDangerText]}>取消</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.jumpRow}>
        <TouchableOpacity
          style={styles.jumpButton}
          onPress={() => navigation.navigate('HomeTabs', { screen: 'Artifacts' })}
        >
          <Text style={styles.jumpButtonText}>查看产物中心</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.jumpButton}
          onPress={() => navigation.navigate('HomeTabs', { screen: 'Knowledge' })}
        >
          <Text style={styles.jumpButtonText}>进入知识库</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>运行摘要</Text>
        <View style={styles.panel}>
          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>执行模式</Text>
              <Text style={styles.metaValue}>{getExecutionModeLabel(run?.executionMode)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>任务状态</Text>
              <Text style={styles.metaValue}>{getRunTaskStateLabel(run?.taskState || run?.status)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>当前阶段</Text>
              <Text style={styles.metaValue}>{run?.phase || '未提供'}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Request ID</Text>
              <Text style={styles.metaValue}>{run?.requestId || '未提供'}</Text>
            </View>
          </View>
          <Text style={styles.panelText}>{run?.summary || run?.error || '等待工作流输出摘要...'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>事件流</Text>
        {run?.events?.length ? (
          run.events.map((event) => (
            <View key={event.id} style={styles.eventCard}>
              <View style={styles.eventHeader}>
                <Text style={styles.eventType}>{event.type}</Text>
                <Text style={styles.eventStatus}>{getRunTaskStateLabel(event.taskState || event.status)}</Text>
              </View>
              <Text style={styles.eventMessage}>{event.message || '无附加消息'}</Text>
              <Text style={styles.eventMeta}>
                {event.step || 'run'}
                {event.phase ? ` · ${event.phase}` : ''}
                {event.requestId ? ` · ${event.requestId}` : ''}
                {' · '}
                {formatDateTime(event.createdAt)}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>当前还没有事件，运行开始后会在这里追加。</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>产物</Text>
        {run?.artifacts?.length ? (
          run.artifacts.map((artifact) => (
            <View key={artifact.id} style={styles.artifactCard}>
              <Text style={styles.artifactName}>{artifact.name}</Text>
              <Text style={styles.artifactMeta}>{artifact.kind} · {artifact.status}</Text>
              <Text style={styles.artifactSummary}>{artifact.summary || '无文本摘要'}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>该 run 暂未生成产物。</Text>
        )}
      </View>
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
    backgroundColor: '#17324D',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
  heroSubtitle: {
    color: '#C7DAEF',
    marginTop: 10,
  },
  heroMeta: {
    color: '#A7C3E0',
    marginTop: 8,
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginRight: 10,
  },
  actionButtonDisabled: {
    backgroundColor: '#EEF3F8',
  },
  actionButtonDanger: {
    marginRight: 0,
  },
  actionButtonText: {
    fontWeight: '700',
    color: '#17324D',
  },
  actionButtonTextDisabled: {
    color: '#7A8A9A',
  },
  actionButtonDangerText: {
    color: '#9C1C1C',
  },
  jumpRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  jumpButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8E1EA',
    marginRight: 10,
  },
  jumpButtonText: {
    color: '#17324D',
    fontWeight: '700',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#17324D',
    marginBottom: 12,
  },
  panel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  metaItem: {
    width: '50%',
    marginBottom: 10,
  },
  metaLabel: {
    color: '#7A8A9A',
    fontSize: 12,
    marginBottom: 4,
  },
  metaValue: {
    color: '#17324D',
    fontWeight: '700',
  },
  panelText: {
    color: '#4F6173',
    lineHeight: 22,
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  eventType: {
    fontWeight: '700',
    color: '#17324D',
    textTransform: 'uppercase',
    fontSize: 12,
  },
  eventStatus: {
    color: '#2F5C88',
    fontWeight: '700',
    fontSize: 12,
  },
  eventMessage: {
    color: '#4F6173',
    lineHeight: 20,
  },
  eventMeta: {
    marginTop: 8,
    fontSize: 12,
    color: '#7A8A9A',
  },
  artifactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 10,
  },
  artifactName: {
    fontWeight: '700',
    color: '#17324D',
  },
  artifactMeta: {
    marginTop: 6,
    color: '#6A7C8F',
    fontSize: 12,
  },
  artifactSummary: {
    marginTop: 8,
    color: '#4F6173',
    lineHeight: 20,
  },
  emptyText: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    color: '#637486',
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
