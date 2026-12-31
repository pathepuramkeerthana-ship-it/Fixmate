import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    const saved = localStorage.getItem("fixmate_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);
  const [token, setToken] = useState(() => localStorage.getItem("fixmate_token"));

  function login(newToken, newUser) {
    localStorage.setItem("fixmate_token", newToken);
    localStorage.setItem("fixmate_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem("fixmate_token");
    localStorage.removeItem("fixmate_user");
    setToken(null);
    setUser(null);
  }

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
