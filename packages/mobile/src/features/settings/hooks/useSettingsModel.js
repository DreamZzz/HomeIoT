import { useEffect, useState } from 'react';
import { useAuth } from '../../../app/providers/AuthContext';
import runtimeConfig from '../../../app/config/runtime';
import { entitlementAPI, normalizeEntitlement } from '../../entitlements/api';
import { normalizeWorkspace, workspaceAPI } from '../../workspace/api';

export default function useSettingsModel() {
  const { user, logout } = useAuth();
  const [workspace, setWorkspace] = useState(null);
  const [entitlement, setEntitlement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadWorkspace = async () => {
      try {
        const [workspaceResponse, entitlementResponse] = await Promise.all([
          workspaceAPI.getDefaultWorkspace(),
          entitlementAPI.getMyEntitlement(),
        ]);
        if (!cancelled) {
          setWorkspace(normalizeWorkspace(workspaceResponse.data));
          setEntitlement(normalizeEntitlement(entitlementResponse.data));
        }
      } catch {
        if (!cancelled) {
          setWorkspace(null);
          setEntitlement(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadWorkspace();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    user,
    workspace,
    entitlement,
    loading,
    environment: runtimeConfig.environment || 'local',
    demoModeEnabled: runtimeConfig.demoTestLoginEnabled !== false,
    logout,
  };
}
