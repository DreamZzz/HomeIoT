import React from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getRunReadableStatus } from '../../workflow/api';
import useSessionDetailModel from '../hooks/useSessionDetailModel';

const WORKFLOW_OPTIONS = [
  { type: 'assistant-chat', label: '助手会话' },
  { type: 'knowledge-query', label: '知识问答' },
  { type: 'artifact-processing', label: '产物处理' },
  { type: 'async-artifact-generation', label: '异步产物' },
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

export default function SessionDetailScreen({ navigation, route }) {
  const sessionId = route.params?.sessionId;
  const preferredWorkflowType = route.params?.preferredWorkflowType || 'assistant-chat';
  const {
    session,
    runs,
    workflowType,
    setWorkflowType,
    draft,
    setDraft,
    loading,
    refreshing,
    submitting,
    error,
    refresh,
    sendMessage,
  } = useSessionDetailModel(sessionId, preferredWorkflowType);

  const handleSend = async () => {
    try {
      const result = await sendMessage();
      if (result?.type === 'clarify') {
        Alert.alert(
          '继续执行前确认',
          result.analysis?.clarificationQuestion || '系统建议先确认本次输入会如何执行。',
          [
            { text: '取消', style: 'cancel' },
            {
              text: '继续',
              onPress: () => {
                sendMessage({ confirmed: true, analysis: result.analysis })
                  .then((confirmedResult) => {
                    if (confirmedResult?.type === 'created' && confirmedResult.run?.id) {
                      navigation.navigate('RunDetail', { runId: confirmedResult.run.id });
                    }
                  })
                  .catch((confirmError) => {
                    Alert.alert('发起失败', confirmError.message || confirmError.response?.data?.message || 'run 创建失败，请稍后重试。');
                  });
              },
            },
          ]
        );
        return;
      }

      if (result?.type === 'created' && result.run?.id) {
        navigation.navigate('RunDetail', { runId: result.run.id });
      }
    } catch (sendError) {
      const title = sendError?.isQuotaBlocked ? '额度已用尽' : '发起失败';
      Alert.alert(title, sendError.message || sendError.response?.data?.message || 'run 创建失败，请稍后重试。');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载会话...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>{session?.title || 'Session'}</Text>
        <Text style={styles.headerSubtitle}>
          这里展示会话历史、可选工作流模板，以及当前会话下的 recent runs。
        </Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>消息记录</Text>
        {session?.messages?.length ? (
          session.messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.role === 'user' ? styles.userBubble : styles.assistantBubble,
              ]}
            >
              <Text style={styles.messageRole}>{message.role === 'user' ? '你' : '系统/助手'}</Text>
              <Text style={styles.messageContent}>{message.content}</Text>
              <Text style={styles.messageMeta}>{formatDateTime(message.createdAt)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>还没有消息。输入第一条内容后即可创建 run。</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>发起新 Run</Text>
        <View style={styles.workflowRow}>
          {WORKFLOW_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.type}
              style={[styles.workflowPill, workflowType === option.type && styles.workflowPillActive]}
              onPress={() => setWorkflowType(option.type)}
            >
              <Text
                style={[
                  styles.workflowPillText,
                  workflowType === option.type && styles.workflowPillTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={styles.composer}
          multiline
          placeholder="输入你的问题、任务说明，或待处理的文本内容"
          value={draft}
          onChangeText={setDraft}
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[styles.sendButton, submitting && styles.disabledButton]}
          onPress={handleSend}
          disabled={submitting}
        >
          <Text style={styles.sendButtonText}>{submitting ? '正在创建...' : '创建 Run'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>最近 Runs</Text>
        {runs.length === 0 ? (
          <Text style={styles.emptyText}>当前会话下还没有 run。</Text>
        ) : (
          runs.map((run) => (
            <TouchableOpacity
              key={run.id}
              style={styles.runCard}
              onPress={() => navigation.navigate('RunDetail', { runId: run.id })}
            >
              <View style={styles.runCardHeader}>
                <Text style={styles.runTitle}>{run.workflowType}</Text>
                <Text style={styles.runStatus}>{getRunReadableStatus(run)}</Text>
              </View>
              <Text style={styles.runSummary}>{run.summary || run.error || '等待输出摘要...'}</Text>
              <Text style={styles.runMeta}>
                {(run.phase || run.taskState) ? `${run.phase || run.taskState} · ` : ''}
                {formatDateTime(run.startedAt)}
              </Text>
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
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#17324D',
  },
  headerSubtitle: {
    marginTop: 10,
    color: '#5E7082',
    lineHeight: 21,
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
  messageBubble: {
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    maxWidth: '90%',
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  userBubble: {
    backgroundColor: '#DCECFB',
    alignSelf: 'flex-end',
  },
  messageRole: {
    fontSize: 12,
    fontWeight: '700',
    color: '#46627F',
    marginBottom: 6,
  },
  messageContent: {
    color: '#17324D',
    lineHeight: 21,
  },
  messageMeta: {
    marginTop: 8,
    color: '#7B8B9C',
    fontSize: 12,
  },
  workflowRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  workflowPill: {
    backgroundColor: '#E7EDF3',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginRight: 8,
    marginBottom: 8,
  },
  workflowPillActive: {
    backgroundColor: '#153A5B',
  },
  workflowPillText: {
    color: '#486073',
    fontWeight: '600',
  },
  workflowPillTextActive: {
    color: '#FFFFFF',
  },
  composer: {
    minHeight: 140,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D9E2EC',
    padding: 14,
    fontSize: 16,
    color: '#17324D',
  },
  sendButton: {
    backgroundColor: '#153A5B',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 12,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  runCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
  },
  runCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  runTitle: {
    fontWeight: '700',
    color: '#17324D',
  },
  runStatus: {
    color: '#2F5C88',
    fontWeight: '700',
    fontSize: 12,
  },
  runSummary: {
    color: '#5E7082',
    lineHeight: 20,
    marginTop: 8,
  },
  runMeta: {
    marginTop: 8,
    color: '#7B8B9C',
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
