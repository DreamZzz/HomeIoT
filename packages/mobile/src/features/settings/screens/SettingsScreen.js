import React from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import EntitlementSummaryCard from '../../entitlements/components/EntitlementSummaryCard';
import useSettingsModel from '../hooks/useSettingsModel';

export default function SettingsScreen({ navigation }) {
  const { user, workspace, entitlement, loading, environment, demoModeEnabled, logout } = useSettingsModel();

  const handleLogout = () => {
    Alert.alert('确认退出', '确定要退出当前账号吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '退出',
        style: 'destructive',
        onPress: () => {
          logout();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color="#153A5B" />
        <Text style={styles.centerStateText}>正在加载设置...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>{user?.displayName || user?.username || 'Demo User'}</Text>
        <Text style={styles.heroSubtitle}>{user?.email || '未绑定邮箱'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>当前工作台</Text>
        <Text style={styles.cardText}>{workspace?.name || '默认个人工作台'}</Text>
        <Text style={styles.cardMeta}>环境：{environment} · Demo 免密：{demoModeEnabled ? '开启' : '关闭'}</Text>
      </View>

      <EntitlementSummaryCard entitlement={entitlement} title="运行额度" compact />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>演示说明</Text>
        <Text style={styles.cardText}>
          这是一个用于演示的产品。未接入真实参数的能力会提示你去配置 provider，而不会直接静默失败。
        </Text>
      </View>

      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Integrations')}>
        <Text style={styles.secondaryButtonText}>查看能力集成状态</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryButton} onPress={handleLogout}>
        <Text style={styles.primaryButtonText}>退出登录</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
    padding: 16,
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
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 14,
  },
  cardTitle: {
    fontWeight: '700',
    color: '#17324D',
    marginBottom: 8,
  },
  cardText: {
    color: '#4F6173',
    lineHeight: 21,
  },
  cardMeta: {
    marginTop: 8,
    color: '#7A8A9A',
    fontSize: 12,
  },
  primaryButton: {
    backgroundColor: '#153A5B',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 'auto',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D8E1EA',
  },
  secondaryButtonText: {
    color: '#17324D',
    fontWeight: '700',
  },
});
