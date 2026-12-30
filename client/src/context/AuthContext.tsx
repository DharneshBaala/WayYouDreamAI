import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  LoginInput,
  RegisterInput,
  UpdatePreferencesInput,
  UpdateProfileInput,
  UserDTO,
  UserPreferencesDTO,
} from '@wayyoudream/shared';
import {
  fetchSession,
  loginUser,
  logoutUser,
  registerUser,
  updateUserPreferences,
  updateUserProfile,
} from '@/services/auth';
import { HttpError } from '@/services/api';

export interface AuthContextValue {
  user: UserDTO | null;
  preferences: UserPreferencesDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  saveProfile: (input: UpdateProfileInput) => Promise<UserDTO>;
  savePreferences: (input: UpdatePreferencesInput) => Promise<UserPreferencesDTO>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [preferences, setPreferences] = useState<UserPreferencesDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await fetchSession();
      setUser(data.user);
      setPreferences(data.preferences);
    } catch (err) {
      if (err instanceof HttpError && (err.status === 401 || err.status === 503)) {
        setUser(null);
        setPreferences(null);
      } else {
        setUser(null);
        setPreferences(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (input: LoginInput) => {
    const data = await loginUser(input);
    setUser(data.user);
    setPreferences(data.preferences);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const data = await registerUser(input);
    setUser(data.user);
    setPreferences(data.preferences);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setPreferences(null);
    }
  }, []);

  const saveProfile = useCallback(async (input: UpdateProfileInput) => {
    const updated = await updateUserProfile(input);
    setUser(updated);
    return updated;
  }, []);

  const savePreferences = useCallback(async (input: UpdatePreferencesInput) => {
    const updated = await updateUserPreferences(input);
    setPreferences(updated);
    return updated;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      preferences,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      refreshSession,
      saveProfile,
      savePreferences,
    }),
    [user, preferences, isLoading, login, register, logout, refreshSession, saveProfile, savePreferences],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
