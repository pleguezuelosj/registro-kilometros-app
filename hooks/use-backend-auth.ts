/**
 * Hook para autenticación real con backend usando tRPC.
 * Maneja login, logout y persistencia de token.
 */

import { useState, useCallback } from 'react';
import { trpc } from '@/lib/trpc';
import * as Auth from '@/lib/_core/auth';
import { useAppContext } from '@/lib/app-context';

interface BackendUser {
  id: number;
  username: string;
  name: string | null;
  email: string | null;
  role: string;
}

export function useBackendAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login: contextLogin, logout: contextLogout } = useAppContext();

  // Mutation para login
  const loginMutation = trpc.auth.login.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogin = useCallback(
    async (username: string, password: string) => {
      setLoading(true);
      setError(null);

      try {
        console.log('[useBackendAuth] Attempting login with username:', username);

        // Llamar a auth.login de tRPC
        const response = await loginMutation.mutateAsync({
          username,
          password,
        });

        console.log('[useBackendAuth] Login successful:', response.user.username);

        // Guardar token en SecureStore
        await Auth.setSessionToken(response.token);
        console.log('[useBackendAuth] Token saved to SecureStore');

        // Guardar info del usuario
        const userInfo: Auth.User = {
          id: response.user.id,
          openId: response.user.username,
          name: response.user.name,
          email: response.user.email,
          loginMethod: 'username',
          lastSignedIn: new Date(),
        };
        await Auth.setUserInfo(userInfo);
        console.log('[useBackendAuth] User info saved');

        // Actualizar contexto de la app
        await contextLogin(response.token, response.user.id.toString());
        console.log('[useBackendAuth] App context updated');

        return {
          success: true,
          user: response.user,
          token: response.token,
        };
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Login failed';
        console.error('[useBackendAuth] Login error:', errorMessage);
        setError(errorMessage);

        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        setLoading(false);
      }
    },
    [loginMutation, contextLogin]
  );

  const handleLogout = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('[useBackendAuth] Attempting logout');

      // Llamar a auth.logout de tRPC
      try {
        await logoutMutation.mutateAsync();
      } catch (err) {
        console.warn('[useBackendAuth] Backend logout failed, continuing with local cleanup:', err);
      }

      // Limpiar token
      await Auth.removeSessionToken();
      console.log('[useBackendAuth] Token removed from SecureStore');

      // Limpiar info del usuario
      await Auth.clearUserInfo();
      console.log('[useBackendAuth] User info cleared');

      // Actualizar contexto de la app
      await contextLogout();
      console.log('[useBackendAuth] App context updated');

      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Logout failed';
      console.error('[useBackendAuth] Logout error:', errorMessage);
      setError(errorMessage);

      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [logoutMutation, contextLogout]);

  return {
    loading,
    error,
    login: handleLogin,
    logout: handleLogout,
  };
}
