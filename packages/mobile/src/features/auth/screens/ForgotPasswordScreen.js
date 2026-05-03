import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { authAPI } from '../api';
import { maybeShowDemoServiceSetupAlert } from '../../../shared/utils/demoServiceSetup';
import { getRequestErrorMessage, getResponseErrorMessage } from '../../../shared/utils/apiError';

export default function ForgotPasswordScreen() {
  const headerHeight = useHeaderHeight();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSendCode = async () => {
    if (!email.trim()) {
      Alert.alert('提示', '请输入邮箱地址。');
      return;
    }

    setSending(true);
    try {
      const response = await authAPI.forgotPassword(email.trim());
      const handled = maybeShowDemoServiceSetupAlert(response.data, {
        fallbackService: 'mail',
      });
      if (!handled) {
        Alert.alert('验证码已发送', response.data?.message || '请前往邮箱查收验证码。');
      }
    } catch (error) {
      if (maybeShowDemoServiceSetupAlert(error?.response?.data, { fallbackService: 'mail' })) {
        return;
      }
      Alert.alert(
        '发送失败',
        error?.response
          ? getResponseErrorMessage(error, '验证码发送失败。')
          : getRequestErrorMessage(error, '验证码发送失败。')
      );
    } finally {
      setSending(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim() || !code.trim() || !newPassword.trim()) {
      Alert.alert('提示', '请填写邮箱、验证码和新密码。');
      return;
    }

    setResetting(true);
    try {
      const response = await authAPI.resetPassword(email.trim(), code.trim(), newPassword);
      Alert.alert('密码已重置', response.data?.message || '请返回登录页重新登录。');
      setCode('');
      setNewPassword('');
    } catch (error) {
      Alert.alert(
        '重置失败',
        error?.response
          ? getResponseErrorMessage(error, '密码重置失败。')
          : getRequestErrorMessage(error, '密码重置失败。')
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title}>找回密码</Text>
          <Text style={styles.subtitle}>Demo 模式下邮件能力可能只写日志，页面会给出明确提示。</Text>

          <TextInput
            style={styles.input}
            placeholder="邮箱地址"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TouchableOpacity
            style={[styles.secondaryButton, sending && styles.disabledButton]}
            onPress={handleSendCode}
            disabled={sending}
          >
            <Text style={styles.secondaryButtonText}>{sending ? '发送中...' : '发送验证码'}</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="验证码"
            value={code}
            onChangeText={setCode}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="新密码"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.primaryButton, resetting && styles.disabledButton]}
            onPress={handleReset}
            disabled={resetting}
          >
            <Text style={styles.primaryButtonText}>{resetting ? '重置中...' : '提交新密码'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F5F7',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#16324F',
  },
  subtitle: {
    color: '#5E7082',
    marginTop: 8,
    marginBottom: 18,
    lineHeight: 21,
  },
  input: {
    backgroundColor: '#F9FBFD',
    borderWidth: 1,
    borderColor: '#D8E1EA',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#16324F',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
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
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#1E4A72',
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
});
