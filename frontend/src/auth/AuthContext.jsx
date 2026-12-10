import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('medifind_user') || 'null');
  } catch {
    localStorage.removeItem('medifind_user');
    localStorage.removeItem('medifind_token');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  function signIn(session) {
    localStorage.setItem('medifind_token', session.token);
    localStorage.setItem('medifind_user', JSON.stringify(session.user));
    setUser(session.user);
  }

  function signOut() {
    localStorage.removeItem('medifind_token');
    localStorage.removeItem('medifind_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
