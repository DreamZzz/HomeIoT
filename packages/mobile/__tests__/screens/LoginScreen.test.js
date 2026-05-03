import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Alert, TouchableOpacity } from 'react-native';
import LoginScreen from '../../src/features/auth/screens/LoginScreen';
import { authAPI } from '../../src/features/auth/api';

const mockPersistLogin = jest.fn();

jest.mock('../../src/features/auth/api', () => ({
  authAPI: {
    login: jest.fn(),
    loginWithSms: jest.fn(),
    demoLogin: jest.fn(),
    sendLoginSmsCode: jest.fn(),
    requestCaptcha: jest.fn(),
  },
}));

jest.mock('../../src/app/providers/AuthContext', () => ({
  useAuth: () => ({
    login: mockPersistLogin,
  }),
}));

jest.mock('../../src/app/config/runtime', () => ({
  __esModule: true,
  default: {
    apiBaseUrl: 'http://127.0.0.1:18080',
    demoTestLoginEnabled: true,
  },
}));

jest.mock('@react-navigation/elements', () => ({
  useHeaderHeight: () => 44,
}));

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    authAPI.demoLogin.mockReset();
    mockPersistLogin.mockReset();
  });

  afterEach(() => {
    Alert.alert.mockRestore();
  });

  it('supports passwordless demo login in test mode', async () => {
    const navigation = {
      navigate: jest.fn(),
    };

    authAPI.demoLogin.mockResolvedValue({
      data: {
        token: 'demo-token',
        id: 9,
        username: 'demo_guest',
        displayName: 'Demo Guest',
        email: 'demo-guest@example.com',
        phone: '',
        avatarUrl: '',
      },
    });

    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<LoginScreen navigation={navigation} />);
    });

    const demoButton = renderer.root.findAllByType(TouchableOpacity).find((node) => {
      const children = Array.isArray(node.props.children) ? node.props.children : [node.props.children];
      return children.some((child) => child?.props?.children === '测试模式免密登录');
    });

    expect(demoButton).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      demoButton.props.onPress();
    });

    expect(authAPI.demoLogin).toHaveBeenCalledTimes(1);
    expect(mockPersistLogin).toHaveBeenCalledWith(
      {
        id: 9,
        username: 'demo_guest',
        displayName: 'Demo Guest',
        email: 'demo-guest@example.com',
        phone: '',
        avatarUrl: '',
      },
      'demo-token',
      { mode: 'demo' }
    );
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
