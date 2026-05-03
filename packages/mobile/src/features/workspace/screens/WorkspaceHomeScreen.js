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
import EntitlementSummaryCard from '../../entitlements/components/EntitlementSummaryCard';
import { getRunReadableStatus } from '../../workflow/api';
import useWorkspaceHomeModel from '../hooks/useWorkspaceHomeModel';

const TEMPLATE_ACTIONS = [
  { type: 'assistant-chat', title: '助手会话', subtitle: '快速发起一个流式问答 run' },
  { type: 'knowledge-query', title: '知识问答', subtitle: '进入知识问答模式并关联资料' },
  { type: 'artifact-processing', title: '产物处理', subtitle: '把输入内容转成可复用产物' },
];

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

export default function WorkspaceHomeScreen({ navigation }) {
  const {
    workspace,
    sessions,
    runs,
    entitlement,
    configuredIntegrationCount,
    integrations,
    loading,
    refreshing,
    creating,
    error,
    refresh,
    createSession,
  } = useWorkspaceHomeModel();

  const handleCreateSession = async (action) => {
    try {
      const session = await createSession({ title: action.title, workflowType: action.type });
      navigation.navigate('SessionDetail', {
        sessionId: session.id,
        preferredWorkflowType: action.type,
      });
    } catch (createError) {
      Alert.alert('创建失败', createError.response?.data?.message || '会话创建失败，请稍后重试。');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载工作台...</Text>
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
        <Text style={styles.heroEyebrow}>Workspace</Text>
        <Text style={styles.heroTitle}>{workspace?.name || 'Default Workspace'}</Text>
        <Text style={styles.heroSubtitle}>
          {workspace?.description || '一个面向 AI 助手、工作流和知识库的移动端工作台。'}
        </Text>
        <Text style={styles.heroHint}>这是一个用于演示的产品，默认能力会优先展示平台骨架与 provider 切换效果。</Text>

        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{sessions.length}</Text>
            <Text style={styles.heroStatLabel}>会话</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{runs.length}</Text>
            <Text style={styles.heroStatLabel}>最近 Runs</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{configuredIntegrationCount}/{integrations.length}</Text>
            <Text style={styles.heroStatLabel}>已配置能力</Text>
          </View>
        </View>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.section}>
        <EntitlementSummaryCard entitlement={entitlement} title="今日额度状态" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>快速入口</Text>
        {TEMPLATE_ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.type}
            style={styles.actionCard}
            onPress={() => handleCreateSession(action)}
            disabled={creating}
          >
            <Text style={styles.actionTitle}>{action.title}</Text>
            <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>最近会话</Text>
          <TouchableOpacity
            onPress={() => handleCreateSession({ type: 'assistant-chat', title: 'New Session' })}
            disabled={creating}
          >
            <Text style={styles.sectionAction}>{creating ? '创建中...' : '新建'}</Text>
          </TouchableOpacity>
        </View>
        {sessions.length === 0 ? (
          <Text style={styles.emptyText}>还没有会话，点上方任一入口即可开始。</Text>
        ) : (
          sessions.map((session) => (
            <TouchableOpacity
              key={session.id}
              style={styles.listCard}
              onPress={() => navigation.navigate('SessionDetail', { sessionId: session.id })}
            >
              <Text style={styles.listTitle}>{session.title}</Text>
              <Text style={styles.listSubtitle}>{session.lastEntryPreview || '暂无消息，先发起一个 run。'}</Text>
              <Text style={styles.listMeta}>
                {session.messageCount} 条消息 · {formatDateTime(session.lastActivityAt)}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>最近运行</Text>
        {runs.length === 0 ? (
          <Text style={styles.emptyText}>尚未执行 run。进入会话后发送一条消息即可触发。</Text>
        ) : (
          runs.map((run) => (
            <TouchableOpacity
              key={run.id}
              style={styles.listCard}
              onPress={() => navigation.navigate('RunDetail', { runId: run.id })}
            >
              <View style={styles.runRow}>
                <Text style={styles.listTitle}>{run.workflowType}</Text>
                <Text style={styles.runStatus}>{getRunReadableStatus(run)}</Text>
              </View>
              <Text style={styles.listSubtitle}>{run.summary || run.error || '正在等待输出摘要...'}</Text>
              <Text style={styles.listMeta}>{formatDateTime(run.startedAt)}</Text>
            </TouchableOpacity>
          ))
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
    backgroundColor: '#123B5D',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  heroEyebrow: {
    color: '#8DC2FF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    marginTop: 8,
  },
  heroSubtitle: {
    color: '#D2E3F5',
    marginTop: 10,
    lineHeight: 22,
  },
  heroHint: {
    color: '#FFD8A8',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 14,
    lineHeight: 20,
  },
  heroStats: {
    flexDirection: 'row',
    marginTop: 18,
  },
  heroStat: {
    flex: 1,
  },
  heroStatValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  heroStatLabel: {
    color: '#B8D0E8',
    marginTop: 4,
  },
  section: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#17324D',
    marginBottom: 12,
  },
  sectionAction: {
    color: '#2F5C88',
    fontWeight: '700',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D9E2EC',
  },
  actionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#17324D',
  },
  actionSubtitle: {
    marginTop: 6,
    color: '#5E7082',
    lineHeight: 20,
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#17324D',
  },
  listSubtitle: {
    marginTop: 6,
    color: '#5F7081',
    lineHeight: 20,
  },
  listMeta: {
    marginTop: 10,
    color: '#8A98A7',
    fontSize: 12,
  },
  emptyText: {
    color: '#697889',
    lineHeight: 21,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
  },
  runRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  runStatus: {
    color: '#2F5C88',
    fontWeight: '700',
    fontSize: 12,
  },
  errorText: {
    color: '#B42318',
    backgroundColor: '#FEE4E2',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
});
