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
import { useAuth } from '../../../app/providers/AuthContext';
import { authAPI } from '../api';
import { getRequestErrorMessage, getResponseErrorMessage } from '../../../shared/utils/apiError';

export default function RegisterScreen() {
  const headerHeight = useHeaderHeight();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!username.trim() || !email.trim() || !password.trim()) {
      Alert.alert('信息不完整', '请至少填写用户名、邮箱和密码。');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authAPI.register(
        username.trim(),
        email.trim(),
        password,
        phone.trim()
      );
      const { token, id, displayName, avatarUrl } = response.data;
      await login(
        {
          id,
          username: response.data.username,
          displayName,
          email: response.data.email,
          phone: response.data.phone,
          avatarUrl,
        },
        token
      );
    } catch (error) {
      Alert.alert(
        '注册失败',
        error?.response
          ? getResponseErrorMessage(error, '注册失败，请稍后再试。')
          : getRequestErrorMessage(error, '注册失败，请稍后再试。')
      );
    } finally {
      setSubmitting(false);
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
          <Text style={styles.title}>创建演示账号</Text>
          <Text style={styles.subtitle}>注册成功后会直接进入 v2 工作台壳。</Text>

          <TextInput
            style={styles.input}
            placeholder="用户名"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="邮箱"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="手机号（可选）"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="密码"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.primaryButton, submitting && styles.disabledButton]}
            onPress={handleRegister}
            disabled={submitting}
          >
            <Text style={styles.primaryButtonText}>{submitting ? '注册中...' : '注册并进入工作台'}</Text>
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
  disabledButton: {
    opacity: 0.6,
  },
});
