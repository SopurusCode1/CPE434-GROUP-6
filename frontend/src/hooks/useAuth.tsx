import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  AdminRegisterRequest,
  ApiMode,
  LoginRequest,
  StudentRegisterRequest,
  UserResponse,
} from '../types';
import {
  apiService,
  parseJwtClaims,
  registerUnauthorizedHandler,
} from '../utils/apiClient';
import {
  clearAuthStorage,
  getStoredApiMode,
  getStoredToken,
  getStoredUser,
  setStoredApiMode,
  setStoredToken,
  setStoredUser,
} from '../utils/storage';

interface AuthContextValue {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  apiMode: ApiMode;
  setApiMode: (mode: ApiMode) => void;
  login: (payload: LoginRequest) => Promise<UserResponse>;
  registerStudent: (payload: StudentRegisterRequest) => Promise<UserResponse>;
  registerAdmin: (payload: AdminRegisterRequest) => Promise<UserResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function resolveUserProfile(
  email: string,
  token: string,
): Promise<UserResponse> {
  const claims = parseJwtClaims(token);
  const claimId =
    typeof claims?.userId === 'number'
      ? claims.userId
      : typeof claims?.id === 'number'
        ? claims.id
        : null;

  if (claimId !== null) {
    try {
      return await apiService.getUserById(claimId);
    } catch {
      // Fall through to directory lookup or claim fallback
    }
  }

  try {
    const [students, admins] = await Promise.all([
      apiService.getStudents().catch(() => []),
      apiService.getAdmins().catch(() => []),
    ]);
    const match = [...students, ...admins].find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (match) return match;
  } catch {
    // Fallback below
  }

  const rawRole = String(claims?.role ?? '').toUpperCase();
  const role: UserResponse['role'] =
    rawRole === 'ADMINISTRATOR' || rawRole === 'ADMIN'
      ? 'ADMINISTRATOR'
      : 'STUDENT';

  const now = new Date().toISOString();
  return {
    id: claimId ?? 0,
    fullName: email.split('@')[0] || 'Hebron User',
    email,
    role,
    matricNumber:
      typeof claims?.matricNumber === 'string' ? claims.matricNumber : null,
    createdAt: now,
    updatedAt: now,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<UserResponse | null>(() => getStoredUser());
  const [apiMode, setApiModeState] = useState<ApiMode>(() => getStoredApiMode());

  const logout = useCallback(() => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearAuthStorage();
      setToken(null);
      setUser(null);
      navigate('/login', { replace: true });
    });
  }, [navigate]);

  const setApiMode = useCallback((mode: ApiMode) => {
    setStoredApiMode(mode);
    setApiModeState(mode);
  }, []);

  const login = useCallback(async (payload: LoginRequest): Promise<UserResponse> => {
    const authRes = await apiService.login(payload);
    setStoredToken(authRes.token);
    setToken(authRes.token);

    const profile = await resolveUserProfile(authRes.email, authRes.token);
    setStoredUser(profile);
    setUser(profile);
    return profile;
  }, []);

  const registerStudent = useCallback(
    async (payload: StudentRegisterRequest): Promise<UserResponse> => {
      return apiService.registerStudent(payload);
    },
    [],
  );

  const registerAdmin = useCallback(
    async (payload: AdminRegisterRequest): Promise<UserResponse> => {
      return apiService.registerAdmin(payload);
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMINISTRATOR',
        apiMode,
        setApiMode,
        login,
        registerStudent,
        registerAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
