import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clearStoredAuth,
  registerUnauthorizedHandler,
} from '../../shared/api/client';
import { EVENTS, useAnalytics } from '../../shared/analytics';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const analytics = useAnalytics();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  const clearSessionState = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const loadStoredToken = useCallback(async () => {
    try {
      const storedToken = await AsyncStorage.getItem('auth_token');
      const storedUser = await AsyncStorage.getItem('user');
      if (storedToken && storedUser && storedUser.trim() !== '') {
        setToken(storedToken);
        try {
          setUser(JSON.parse(storedUser));
        } catch (parseError) {
          console.error('Error parsing stored user:', parseError);
          await AsyncStorage.removeItem('user');
        }
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoredToken();
  }, [loadStoredToken]);

  useEffect(() => {
    registerUnauthorizedHandler(async () => {
      clearSessionState();
      await analytics.reset();
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [analytics, clearSessionState]);

  const login = useCallback(async (userData, authToken, options = {}) => {
    try {
      await AsyncStorage.setItem('auth_token', authToken);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setToken(authToken);
      setUser(userData);
      await analytics.identify(userData?.id, {
        username: userData?.username || '',
        email: userData?.email || '',
      });
      await analytics.track(EVENTS.AUTH_LOGIN, {
        loginMethod: options.mode || 'password',
        userId: userData?.id ?? null,
      });
    } catch (error) {
      console.error('Error saving auth:', error);
      throw error;
    }
  }, [analytics]);

  const logout = useCallback(async () => {
    try {
      await clearStoredAuth();
      clearSessionState();
      await analytics.reset();
    } catch (error) {
      console.error('Error clearing auth:', error);
    }
  }, [analytics, clearSessionState]);

  const updateUser = useCallback(async (userData) => {
    try {
      const nextUser = { ...(user || {}), ...(userData || {}) };
      await AsyncStorage.setItem('user', JSON.stringify(nextUser));
      setUser(nextUser);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  }, [user]);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!token,
  }), [user, token, loading, login, logout, updateUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
