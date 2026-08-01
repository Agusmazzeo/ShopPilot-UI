import { createContext, useContext, ReactNode, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import { LoginRequest } from '@/models/auth.model';
import { useToast } from '@/hooks/useToast';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, setAuth, logout: logoutStore, setLoading } = useAuthStore();
  const { toast } = useToast();

  // On mount: validate stored token against /auth/me to get fresh user data
  useEffect(() => {
    const initialize = async () => {
      const storedToken = useAuthStore.getState().token;
      if (!storedToken) return;
      setLoading(true);
      try {
        const freshUser = await authService.getCurrentUser();
        setAuth(freshUser, storedToken, storedToken);
      } catch {
        // Token expired or revoked — clear persisted state
        logoutStore();
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      setLoading(true);
      const response = await authService.login(credentials);
      setAuth(response.user, response.token, response.refreshToken);
      toast.success('Login successful', 'Welcome back!');
    } catch (error: any) {
      toast.error('Login failed', error.response?.data?.error?.message || 'Invalid credentials');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      console.error('Logout error');
    } finally {
      logoutStore();
      toast.info('Logged out', 'You have been logged out successfully');
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
