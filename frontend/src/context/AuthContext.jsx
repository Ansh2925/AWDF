import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('medislot_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        localStorage.removeItem('medislot_auth');
      }
    }
    return { user: null, token: null, role: null };
  });

  function login(userData, token) {
    const nextAuth = {
      user: userData,
      token,
      role: userData?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem('medislot_auth', JSON.stringify(nextAuth));
  }

  function logout() {
    const emptyAuth = { user: null, token: null, role: null };
    setAuth(emptyAuth);
    localStorage.removeItem('medislot_auth');
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
