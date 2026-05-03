import React, { useState } from 'react';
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
import useKnowledgeModel from '../hooks/useKnowledgeModel';

export default function KnowledgeScreen() {
  const {
    sources,
    matches,
    answer,
    loading,
    refreshing,
    saving,
    querying,
    error,
    refresh,
    createSource,
    queryKnowledge,
  } = useKnowledgeModel();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [query, setQuery] = useState('');

  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('提示', '请先填写资料标题和正文内容。');
      return;
    }

    try {
      await createSource({
        title: title.trim(),
        content: content.trim(),
        sourceType: 'TEXT',
      });
      setTitle('');
      setContent('');
    } catch (createError) {
      Alert.alert('导入失败', createError.response?.data?.message || '知识资料导入失败，请稍后重试。');
    }
  };

  const handleQuery = async () => {
    try {
      await queryKnowledge(query.trim());
    } catch (queryError) {
      Alert.alert('检索失败', queryError.response?.data?.message || '知识检索失败，请稍后重试。');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载知识库...</Text>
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
        <Text style={styles.heroTitle}>知识库</Text>
        <Text style={styles.heroSubtitle}>导入资料、切分 chunk，并在移动端直接做检索预览。</Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>导入资料</Text>
        <TextInput
          style={styles.input}
          placeholder="资料标题"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.input, styles.textarea]}
          placeholder="输入一段要纳入知识库的文本内容"
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[styles.primaryButton, saving && styles.disabledButton]}
          onPress={handleCreate}
          disabled={saving}
        >
          <Text style={styles.primaryButtonText}>{saving ? '导入中...' : '导入知识资料'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>检索预览</Text>
        <TextInput
          style={styles.input}
          placeholder="输入一个问题或关键词"
          value={query}
          onChangeText={setQuery}
        />
        <TouchableOpacity
          style={[styles.secondaryButton, querying && styles.disabledButton]}
          onPress={handleQuery}
          disabled={querying}
        >
          <Text style={styles.secondaryButtonText}>{querying ? '检索中...' : '执行知识检索'}</Text>
        </TouchableOpacity>
        {answer ? (
          <View style={styles.answerCard}>
            <Text style={styles.answerTitle}>回答摘要</Text>
            <Text style={styles.answerText}>{answer}</Text>
          </View>
        ) : null}
        {matches.map((match) => (
          <View key={match.id} style={styles.matchCard}>
            <Text style={styles.matchTitle}>{match.sourceName}</Text>
            <Text style={styles.matchMeta}>Chunk #{match.chunkIndex ?? '-'}</Text>
            <Text style={styles.matchContent}>{match.content}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>资料源</Text>
        {sources.length === 0 ? (
          <Text style={styles.emptyText}>还没有资料，先导入一段文本内容吧。</Text>
        ) : (
          sources.map((source) => (
            <View key={source.id} style={styles.sourceCard}>
              <Text style={styles.sourceTitle}>{source.title}</Text>
              <Text style={styles.sourceMeta}>
                {source.sourceType} · {source.status} · {source.chunkCount} chunks
              </Text>
            </View>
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#17324D',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#D8E1EA',
    marginBottom: 10,
  },
  textarea: {
    minHeight: 140,
  },
  primaryButton: {
    backgroundColor: '#153A5B',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#E7EEF6',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  secondaryButtonText: {
    color: '#1E4A72',
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  answerCard: {
    backgroundColor: '#FFF7EB',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
  },
  answerTitle: {
    fontWeight: '700',
    color: '#7A3E10',
    marginBottom: 6,
  },
  answerText: {
    color: '#734A24',
    lineHeight: 21,
  },
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  matchTitle: {
    fontWeight: '700',
    color: '#17324D',
  },
  matchMeta: {
    marginTop: 6,
    color: '#7A8A9A',
    fontSize: 12,
  },
  matchContent: {
    marginTop: 8,
    color: '#56697C',
    lineHeight: 20,
  },
  sourceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  sourceTitle: {
    fontWeight: '700',
    color: '#17324D',
  },
  sourceMeta: {
    marginTop: 6,
    color: '#6A7C8F',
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
