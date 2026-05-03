import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { useAuth } from '../../../app/providers/AuthContext';
import { authAPI } from '../api';
import { API_BASE_URL } from '../../../app/config/api';
import runtimeConfig from '../../../app/config/runtime';
import { maybeShowDemoServiceSetupAlert } from '../../../shared/utils/demoServiceSetup';
import { getRequestErrorMessage, getResponseErrorMessage } from '../../../shared/utils/apiError';

const LOGIN_MODES = {
  password: 'password',
  sms: 'sms',
};

const LoginScreen = ({ navigation }) => {
  const [loginMode, setLoginMode] = useState(LOGIN_MODES.password);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [captcha, setCaptcha] = useState(null);
  const [captchaCode, setCaptchaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const { login } = useAuth();
  const headerHeight = useHeaderHeight();
  const demoTestLoginEnabled = runtimeConfig.demoTestLoginEnabled !== false;

  useEffect(() => {
    if (countdown <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setCountdown((value) => (value > 0 ? value - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const fetchCaptcha = async () => {
    try {
      const response = await authAPI.requestCaptcha();
      setCaptcha(response.data);
      setCaptchaCode('');
    } catch (error) {
      Alert.alert('错误', '获取图形验证码失败，请稍后再试');
    }
  };

  const persistAuth = async (payload, mode) => {
    const { token, id, username, displayName, email, phone: userPhone, avatarUrl } = payload;
    await login(
      {
        id,
        username,
        displayName,
        email,
        phone: userPhone,
        avatarUrl,
      },
      token,
      { mode }
    );
  };

  const handlePasswordLogin = async () => {
    if (!identifier.trim() || !password.trim()) {
      Alert.alert('错误', '请填写账号和密码');
      return;
    }

    if (captcha && !captchaCode.trim()) {
      Alert.alert('错误', '请输入图形验证码');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login(
        identifier.trim(),
        password,
        captcha?.captchaId,
        captchaCode.trim()
      );
      setCaptcha(null);
      setCaptchaCode('');
      await persistAuth(response.data, LOGIN_MODES.password);
    } catch (error) {
      const responseData = error.response?.data;

      if (!error.response) {
        Alert.alert(
          '登录失败',
          getRequestErrorMessage(error, '登录失败', {
            apiBaseUrl: API_BASE_URL,
            includeRequestUrl: true,
            includeErrorCode: true,
            networkFallbackMessage: '无法连接到后端服务',
          })
        );
        return;
      }

      if (responseData?.captchaRequired) {
        await fetchCaptcha();
      }

      if (error.response.status === 401) {
        Alert.alert('登录失败', getResponseErrorMessage(error, '用户名、邮箱或密码错误'));
        return;
      }

      Alert.alert('登录失败', getResponseErrorMessage(error, '服务器异常，请稍后重试'));
    } finally {
      setLoading(false);
    }
  };

  const handleSendSmsCode = async () => {
    if (!phone.trim()) {
      Alert.alert('错误', '请输入手机号');
      return;
    }

    setSendingCode(true);
    try {
      const response = await authAPI.sendLoginSmsCode(phone.trim());
      const handled = maybeShowDemoServiceSetupAlert(response.data, {
        fallbackService: 'sms',
      });
      if (!handled) {
        Alert.alert('验证码已发送', response.data?.message || '请查收短信验证码');
      }
      setCountdown(60);
    } catch (error) {
      if (maybeShowDemoServiceSetupAlert(error?.response?.data, { fallbackService: 'sms' })) {
        return;
      }
      Alert.alert('发送失败', getRequestErrorMessage(error, '验证码发送失败'));
    } finally {
      setSendingCode(false);
    }
  };

  const handleSmsLogin = async () => {
    if (!phone.trim() || !smsCode.trim()) {
      Alert.alert('错误', '请填写手机号和验证码');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.loginWithSms(phone.trim(), smsCode.trim());
      await persistAuth(response.data, LOGIN_MODES.sms);
    } catch (error) {
      Alert.alert('登录失败', getRequestErrorMessage(error, '服务器异常，请稍后重试'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    if (loginMode === LOGIN_MODES.password) {
      return handlePasswordLogin();
    }
    return handleSmsLogin();
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const response = await authAPI.demoLogin();
      await persistAuth(response.data, 'demo');
    } catch (error) {
      Alert.alert('测试模式登录失败', getResponseErrorMessage(error, '测试模式暂不可用，请稍后重试'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          contentInsetAdjustmentBehavior="always"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <Text style={styles.title}>AI 工作台</Text>
            <Text style={styles.subtitle}>登录后即可体验会话、工作流、知识库与产物链路</Text>
            <Text style={styles.demoHint}>这是一个用于演示的产品，默认能力会优先走 Mock / Demo 模式。</Text>

            <View style={styles.modeSwitcher}>
              <TouchableOpacity
                style={[styles.modeButton, loginMode === LOGIN_MODES.password && styles.modeButtonActive]}
                onPress={() => setLoginMode(LOGIN_MODES.password)}
              >
                <Text style={[styles.modeButtonText, loginMode === LOGIN_MODES.password && styles.modeButtonTextActive]}>
                  密码登录
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeButton, loginMode === LOGIN_MODES.sms && styles.modeButtonActive]}
                onPress={() => setLoginMode(LOGIN_MODES.sms)}
              >
                <Text style={[styles.modeButtonText, loginMode === LOGIN_MODES.sms && styles.modeButtonTextActive]}>
                  手机验证码
                </Text>
              </TouchableOpacity>
            </View>

            {loginMode === LOGIN_MODES.password ? (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>用户名或邮箱</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="请输入用户名或邮箱"
                    value={identifier}
                    onChangeText={setIdentifier}
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>密码</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="请输入密码"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>

                {captcha ? (
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>图形验证码</Text>
                    <View style={styles.captchaRow}>
                      <Image source={{ uri: captcha.imageBase64 }} style={styles.captchaImage} />
                      <TextInput
                        style={[styles.input, styles.captchaInput]}
                        placeholder="请输入图形验证码"
                        value={captchaCode}
                        onChangeText={setCaptchaCode}
                        autoCapitalize="none"
                      />
                    </View>
                  </View>
                ) : null}
              </>
            ) : (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>手机号</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="请输入手机号"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>短信验证码</Text>
                  <View style={styles.smsRow}>
                    <TextInput
                      style={[styles.input, styles.smsInput]}
                      placeholder="请输入短信验证码"
                      value={smsCode}
                      onChangeText={setSmsCode}
                      keyboardType="number-pad"
                    />
                    <TouchableOpacity
                      style={[styles.smsButton, (sendingCode || countdown > 0) && styles.smsButtonDisabled]}
                      onPress={handleSendSmsCode}
                      disabled={sendingCode || countdown > 0}
                    >
                      <Text style={styles.smsButtonText}>
                        {countdown > 0 ? `${countdown}s` : sendingCode ? '发送中...' : '发送验证码'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginButtonText}>{loading ? '登录中...' : '登录'}</Text>
            </TouchableOpacity>

            {demoTestLoginEnabled ? (
              <TouchableOpacity
                style={[styles.demoButton, loading && styles.demoButtonDisabled]}
                onPress={handleDemoLogin}
                disabled={loading}
              >
                <Text style={styles.demoButtonText}>测试模式免密登录</Text>
              </TouchableOpacity>
            ) : null}

            <View style={styles.footerActions}>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.footerLink}>还没有账号？去注册</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={styles.footerLink}>忘记密码</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FB',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#17324D',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 30,
    elevation: 6,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#17324D',
  },
  subtitle: {
    marginTop: 10,
    color: '#5A6B7D',
    fontSize: 16,
    lineHeight: 22,
  },
  demoHint: {
    marginTop: 14,
    color: '#915300',
    backgroundColor: '#FFF4E5',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    lineHeight: 20,
  },
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#EEF3F8',
    borderRadius: 16,
    padding: 4,
    marginTop: 22,
    marginBottom: 20,
  },
  modeButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#17324D',
  },
  modeButtonText: {
    color: '#5A6B7D',
    fontWeight: '600',
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    color: '#17324D',
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#D9E2EC',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#17324D',
  },
  captchaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  captchaImage: {
    width: 120,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F5F7',
    marginRight: 12,
  },
  captchaInput: {
    flex: 1,
  },
  smsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smsInput: {
    flex: 1,
    marginRight: 12,
  },
  smsButton: {
    backgroundColor: '#E7EEF6',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  smsButtonDisabled: {
    opacity: 0.6,
  },
  smsButtonText: {
    color: '#1E4A72',
    fontWeight: '700',
  },
  loginButton: {
    backgroundColor: '#17324D',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  demoButton: {
    marginTop: 12,
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
    backgroundColor: '#EDF6FF',
    borderWidth: 1,
    borderColor: '#BCD8F5',
  },
  demoButtonDisabled: {
    opacity: 0.7,
  },
  demoButtonText: {
    color: '#1C5B8C',
    fontWeight: '700',
  },
  footerActions: {
    marginTop: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerLink: {
    color: '#1E4A72',
    fontWeight: '600',
  },
});

export default LoginScreen;
