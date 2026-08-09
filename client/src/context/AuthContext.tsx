import { createContext, useContext, useState, type ReactNode } from "react";

interface Admin {
  id: string;
  username: string;
}

interface User {
  id: string;
  username: string;
  displayName: string;
  mustChangePassword: boolean;
}

interface AuthContextType {
  admin: Admin | null;
  user: User | null;

  isAuthenticated: boolean;

  loginAdmin: (token: string, admin: Admin) => void;

  loginUser: (token: string, user: User) => void;

  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [admin, setAdmin] = useState<Admin | null>(() => {
    const storedAdmin = localStorage.getItem("admin");

    if (!storedAdmin) {
      return null;
    }

    try {
      return JSON.parse(storedAdmin);
    } catch {
      localStorage.removeItem("admin");
      return null;
    }
  });

  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser);
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  // ------------------------------------------
  // ADMIN LOGIN
  // ------------------------------------------

  function loginAdmin(token: string, adminData: Admin) {
    localStorage.setItem("token", token);

    localStorage.setItem("admin", JSON.stringify(adminData));

    // Remove any previous user session
    localStorage.removeItem("user");

    setAdmin(adminData);
    setUser(null);
    setIsAuthenticated(true);
  }

  // ------------------------------------------
  // USER LOGIN
  // ------------------------------------------

  function loginUser(token: string, userData: User) {
    localStorage.setItem("token", token);

    localStorage.setItem("user", JSON.stringify(userData));

    // Remove any previous admin session
    localStorage.removeItem("admin");

    setUser(userData);
    setAdmin(null);
    setIsAuthenticated(true);
  }

  // ------------------------------------------
  // LOGOUT
  // ------------------------------------------

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    localStorage.removeItem("user");

    setAdmin(null);
    setUser(null);
    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider
      value={{
        admin,
        user,
        isAuthenticated,
        loginAdmin,
        loginUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
