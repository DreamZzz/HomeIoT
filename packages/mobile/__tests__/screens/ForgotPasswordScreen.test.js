import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Alert, TouchableOpacity } from 'react-native';
import ForgotPasswordScreen from '../../src/features/auth/screens/ForgotPasswordScreen';
import { authAPI } from '../../src/features/auth/api';

jest.mock('../../src/features/auth/api', () => ({
  authAPI: {
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
  },
}));

jest.mock('../../src/shared/utils/demoServiceSetup', () => ({
  maybeShowDemoServiceSetupAlert: jest.fn(() => false),
}));

jest.mock('@react-navigation/elements', () => ({
  useHeaderHeight: () => 44,
}));

describe('ForgotPasswordScreen', () => {
  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
    authAPI.forgotPassword.mockReset();
    authAPI.resetPassword.mockReset();
  });

  afterEach(() => {
    Alert.alert.mockRestore();
    console.error.mockRestore();
  });

  const pressButtonByLabel = async (renderer, label) => {
    const button = renderer.root.findAllByType(TouchableOpacity).find((node) => {
      const children = Array.isArray(node.props.children) ? node.props.children : [node.props.children];
      return children.some((child) => child?.props?.children === label);
    });

    expect(button).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      button.props.onPress();
    });
  };

  it('shows backend messages for send and reset success', async () => {
    authAPI.forgotPassword.mockResolvedValue({
      data: {
        message: '验证码已发送到邮箱',
      },
    });
    authAPI.resetPassword.mockResolvedValue({
      data: {
        message: '密码重置成功，请重新登录',
      },
    });

    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<ForgotPasswordScreen />);
    });

    const emailInput = renderer.root.findByProps({ placeholder: '邮箱地址' });
    const codeInput = renderer.root.findByProps({ placeholder: '验证码' });
    const newPasswordInput = renderer.root.findByProps({ placeholder: '新密码' });

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('test@example.com');
    });

    await pressButtonByLabel(renderer, '发送验证码');

    expect(authAPI.forgotPassword).toHaveBeenCalledWith('test@example.com');
    expect(Alert.alert).toHaveBeenCalledWith('验证码已发送', '验证码已发送到邮箱');

    await ReactTestRenderer.act(async () => {
      codeInput.props.onChangeText('123456');
      newPasswordInput.props.onChangeText('new-password');
    });

    await pressButtonByLabel(renderer, '提交新密码');

    expect(authAPI.resetPassword).toHaveBeenCalledWith(
      'test@example.com',
      '123456',
      'new-password'
    );

    expect(Alert.alert).toHaveBeenCalledWith('密码已重置', '密码重置成功，请重新登录');
  });

  it('shows backend error messages when sending code fails', async () => {
    authAPI.forgotPassword.mockRejectedValue({
      response: {
        data: {
          message: '邮箱不存在',
        },
      },
    });

    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<ForgotPasswordScreen />);
    });

    const emailInput = renderer.root.findByProps({ placeholder: '邮箱地址' });

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('missing@example.com');
    });

    await pressButtonByLabel(renderer, '发送验证码');

    expect(Alert.alert).toHaveBeenCalledWith('发送失败', '邮箱不存在');
  });

  it('shows backend error messages when resetting password fails', async () => {
    authAPI.forgotPassword.mockResolvedValue({
      data: {
        message: '验证码已发送到邮箱',
      },
    });
    authAPI.resetPassword.mockRejectedValue({
      response: {
        data: {
          message: '验证码已过期',
        },
      },
    });

    let renderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<ForgotPasswordScreen />);
    });

    const emailInput = renderer.root.findByProps({ placeholder: '邮箱地址' });
    const codeInput = renderer.root.findByProps({ placeholder: '验证码' });
    const newPasswordInput = renderer.root.findByProps({ placeholder: '新密码' });

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('test@example.com');
      codeInput.props.onChangeText('123456');
      newPasswordInput.props.onChangeText('new-password');
    });

    await pressButtonByLabel(renderer, '提交新密码');

    expect(Alert.alert).toHaveBeenCalledWith('重置失败', '验证码已过期');
  });
});
