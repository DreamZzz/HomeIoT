import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../providers/AuthContext';

import LoginScreen from '../../features/auth/screens/LoginScreen';
import RegisterScreen from '../../features/auth/screens/RegisterScreen';
import ForgotPasswordScreen from '../../features/auth/screens/ForgotPasswordScreen';
import WorkspaceHomeScreen from '../../features/workspace/screens/WorkspaceHomeScreen';
import SessionDetailScreen from '../../features/assistant/screens/SessionDetailScreen';
import RunDetailScreen from '../../features/workflow/screens/RunDetailScreen';
import KnowledgeScreen from '../../features/knowledge/screens/KnowledgeScreen';
import ArtifactListScreen from '../../features/artifact/screens/ArtifactListScreen';
import IntegrationsScreen from '../../features/integrations/screens/IntegrationsScreen';
import SettingsScreen from '../../features/settings/screens/SettingsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F8F9FA',
    card: '#FFFFFF',
    border: '#E9ECEF',
    primary: '#6C8EBF',
    text: '#212529',
  },
};

const TabBarIcon = ({ routeName, focused, color, size }) => (
  <Icon name={getTabIconName(routeName, focused)} size={size} color={color} />
);

const createHomeTabIconRenderer = (routeName) => ({ focused, color, size }) => (
  <TabBarIcon routeName={routeName} focused={focused} color={color} size={size} />
);

const HeaderBackIcon = ({ tintColor }) => (
  <View style={styles.headerBackIcon}>
    <Icon name="chevron-back" size={22} color={tintColor || '#212529'} />
  </View>
);

const renderHeaderBackImage = ({ tintColor }) => <HeaderBackIcon tintColor={tintColor} />;

const getTabIconName = (routeName, focused) => {
  if (routeName === 'Workspace') {
    return focused ? 'grid' : 'grid-outline';
  }

  if (routeName === 'Knowledge') {
    return focused ? 'library' : 'library-outline';
  }

  if (routeName === 'Artifacts') {
    return focused ? 'albums' : 'albums-outline';
  }

  if (routeName === 'Integrations') {
    return focused ? 'flash' : 'flash-outline';
  }

  return focused ? 'settings' : 'settings-outline';
};

function HomeTabs() {
  const insets = useSafeAreaInsets();

  const homeTabScreenOptions = ({ route }) => ({
    tabBarIcon: createHomeTabIconRenderer(route.name),
    tabBarActiveTintColor: '#6C8EBF',
    tabBarInactiveTintColor: 'gray',
    tabBarStyle: {
      backgroundColor: '#FFFFFF',
      borderTopColor: '#E9ECEF',
      paddingBottom: Math.max(insets.bottom, 8),
      height: 58 + insets.bottom,
    },
    sceneStyle: {
      backgroundColor: '#F8F9FA',
      paddingTop: insets.top,
    },
    headerShown: false,
  });

  return (
    <Tab.Navigator screenOptions={homeTabScreenOptions}>
      <Tab.Screen
        name="Workspace"
        component={WorkspaceHomeScreen}
        options={{ tabBarLabel: '工作台' }}
      />
      <Tab.Screen
        name="Knowledge"
        component={KnowledgeScreen}
        options={{ tabBarLabel: '知识库' }}
      />
      <Tab.Screen
        name="Artifacts"
        component={ArtifactListScreen}
        options={{ tabBarLabel: '产物' }}
      />
      <Tab.Screen
        name="Integrations"
        component={IntegrationsScreen}
        options={{ tabBarLabel: '集成' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarLabel: '设置' }}
      />
    </Tab.Navigator>
  );
}

function LoadingScreen() {
  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator size="large" color="#17324D" />
      <Text style={styles.loadingText}>正在准备工作台...</Text>
    </View>
  );
}

export default function AppNavigator() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStatusBarHeight: insets.top,
          headerStyle: {
            backgroundColor: '#FFFFFF',
          },
          headerBackImage: renderHeaderBackImage,
          headerTintColor: '#212529',
          headerTitleStyle: {
            color: '#212529',
            fontWeight: '700',
          },
          contentStyle: {
            backgroundColor: '#F8F9FA',
          },
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen
              name="HomeTabs"
              component={HomeTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SessionDetail"
              component={SessionDetailScreen}
              options={{
                title: '会话详情',
                headerBackTitle: '返回',
                headerBackTitleVisible: true,
              }}
            />
            <Stack.Screen
              name="RunDetail"
              component={RunDetailScreen}
              options={{
                title: 'Run 详情',
                headerBackTitle: '返回',
                headerBackTitleVisible: true,
              }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{
                title: '登录',
                headerBackTitle: '返回',
                headerBackTitleVisible: true,
              }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{
                title: '注册',
                headerBackTitle: '返回',
                headerBackTitleVisible: true,
              }}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{
                title: '找回密码',
                headerBackTitle: '返回',
                headerBackTitleVisible: true,
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    color: '#516170',
  },
  headerBackIcon: {
    marginLeft: 6,
  },
});
