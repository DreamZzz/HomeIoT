import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import useArtifactModel from '../hooks/useArtifactModel';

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
    });
  } catch {
    return value;
  }
};

export default function ArtifactListScreen() {
  const { artifacts, loading, refreshing, error, refresh } = useArtifactModel();

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载产物...</Text>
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
        <Text style={styles.heroTitle}>产物中心</Text>
        <Text style={styles.heroSubtitle}>统一查看工作流生成物、上传物和文本摘要，便于后续接入版本化与预览。</Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {artifacts.length === 0 ? (
        <Text style={styles.emptyText}>还没有产物。先去工作台创建一个 run，完成后这里会出现生成结果。</Text>
      ) : (
        artifacts.map((artifact) => (
          <View key={artifact.id} style={styles.card}>
            <Text style={styles.cardTitle}>{artifact.name}</Text>
            <Text style={styles.cardMeta}>
              {artifact.kind} · {artifact.status} · Run #{artifact.sourceRunId ?? '-'}
            </Text>
            <Text style={styles.cardSummary}>{artifact.summary || '暂无文本摘要'}</Text>
            <Text style={styles.cardDate}>{formatDateTime(artifact.createdAt)}</Text>
          </View>
        ))
      )}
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
  cardTitle: {
    fontWeight: '700',
    fontSize: 16,
    color: '#17324D',
  },
  cardMeta: {
    marginTop: 6,
    color: '#6B7D90',
    fontSize: 12,
  },
  cardSummary: {
    marginTop: 10,
    color: '#516170',
    lineHeight: 21,
  },
  cardDate: {
    marginTop: 10,
    color: '#8A98A7',
    fontSize: 12,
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
