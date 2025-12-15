import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';
import { AuthResponse, User, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  logout: () => void;
  setAuth: (data: AuthResponse) => void;
  updateProfileImage: (imageUrl: string) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const setAuth = (data: AuthResponse) => {
    // Load any cached profile images from previous sessions
    const storedImagesRaw = localStorage.getItem('user_profile_images');
    let storedImages: Record<string, string> = {};

    try {
      storedImages = storedImagesRaw ? JSON.parse(storedImagesRaw) : {};
    } catch {
      storedImages = {};
    }

    const existingImage = storedImages[data.userId];

    // Prefer the image coming from the backend; if it's missing, fall back to the cached one
    const profileImageUrl = data.profileImageUrl || existingImage;

    const userData: User = {
      userId: data.userId,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
      status: data.status,
      profileImageUrl,
    };

    console.log('AuthContext setAuth - backend profileImageUrl:', data.profileImageUrl, 'cached image:', existingImage, 'final profileImageUrl:', profileImageUrl);

    // Persist auth token and user
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('user', JSON.stringify(userData));

    // Persist image mapping so it survives logout/login cycles
    if (profileImageUrl) {
      storedImages[data.userId] = profileImageUrl;
      localStorage.setItem('user_profile_images', JSON.stringify(storedImages));
    }

    setToken(data.token);
    setUser(userData);
  };

  const login = async (email: string, password: string): Promise<AuthResponse> => {
    const data = await api.post<AuthResponse>('/auth/login', { email, password });
    setAuth(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateProfileImage = (imageUrl: string) => {
    if (user) {
      const updatedUser = { ...user, profileImageUrl: imageUrl };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      try {
        const storedImagesRaw = localStorage.getItem('user_profile_images');
        const storedImages: Record<string, string> = storedImagesRaw ? JSON.parse(storedImagesRaw) : {};
        storedImages[updatedUser.userId] = imageUrl;
        localStorage.setItem('user_profile_images', JSON.stringify(storedImages));
      } catch {
        // Ignore JSON errors silently
      }
    }
  };

  const refreshProfile = async () => {
    if (!token) return;

    try {
      const response = await api.get<User>('/auth/me');

      const userData: User = {
        userId: response.userId,
        fullName: response.fullName,
        email: response.email,
        role: response.role,
        status: response.status,
        profileImageUrl: response.profileImageUrl || user?.profileImageUrl,
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, setAuth, updateProfileImage, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
