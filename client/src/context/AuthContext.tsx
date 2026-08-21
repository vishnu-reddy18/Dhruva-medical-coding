import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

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

/*
 * ============================================================
 * AUTO LOGOUT CONFIGURATION
 * ============================================================
 *
 * 30 minutes without user activity.
 *
 * 30 minutes = 30 × 60 × 1000 milliseconds
 *
 * ============================================================
 */

const INACTIVITY_TIMEOUT = 30 * 60 * 1000;

/*
 * Events that count as user activity.
 */

const ACTIVITY_EVENTS = [
  "mousedown",
  "mousemove",
  "keydown",
  "scroll",
  "touchstart",
  "click",
] as const;

export function AuthProvider({ children }: AuthProviderProps) {
  /*
   * ==========================================================
   * ADMIN STATE
   * ==========================================================
   */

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

  /*
   * ==========================================================
   * USER STATE
   * ==========================================================
   */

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

  /*
   * ==========================================================
   * AUTHENTICATION STATE
   * ==========================================================
   */

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  /*
   * ==========================================================
   * INACTIVITY TIMER
   * ==========================================================
   *
   * useRef is used so changing the timer does not cause
   * unnecessary React renders.
   *
   * ==========================================================
   */

  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /*
   * ==========================================================
   * LOGOUT
   * ==========================================================
   */

  function logout() {
    /*
     * Clear authentication data.
     */

    localStorage.removeItem("token");

    localStorage.removeItem("admin");

    localStorage.removeItem("user");

    /*
     * Clear inactivity timer.
     */

    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);

      inactivityTimerRef.current = null;
    }

    /*
     * Clear React state.
     */

    setAdmin(null);

    setUser(null);

    setIsAuthenticated(false);
  }

  /*
   * ==========================================================
   * RESET INACTIVITY TIMER
   * ==========================================================
   */

  function resetInactivityTimer() {
    /*
     * No active session means there is nothing
     * to monitor.
     */

    if (!localStorage.getItem("token")) {
      return;
    }

    /*
     * Clear previous timer.
     */

    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }

    /*
     * Start a new 30-minute timer.
     */

    inactivityTimerRef.current = setTimeout(() => {
      /*
       * Check one more time that a session
       * still exists.
       */

      if (localStorage.getItem("token")) {
        console.log("Session expired due to inactivity.");

        logout();

        /*
         * Redirect to login page.
         *
         * replace() prevents the expired page
         * from remaining in browser history.
         */

        window.location.replace("/login");
      }
    }, INACTIVITY_TIMEOUT);
  }

  /*
   * ==========================================================
   * HANDLE USER ACTIVITY
   * ==========================================================
   */

  function handleUserActivity() {
    /*
     * Only reset the timer if the user is
     * currently authenticated.
     */

    if (localStorage.getItem("token")) {
      resetInactivityTimer();
    }
  }

  /*
   * ==========================================================
   * AUTO LOGOUT EFFECT
   * ==========================================================
   */

  useEffect(() => {
    /*
     * --------------------------------------------------------
     * NO SESSION
     * --------------------------------------------------------
     */

    if (!isAuthenticated || !localStorage.getItem("token")) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);

        inactivityTimerRef.current = null;
      }

      return;
    }

    /*
     * --------------------------------------------------------
     * REGISTER ACTIVITY LISTENERS
     * --------------------------------------------------------
     */

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, handleUserActivity, {
        passive: true,
      });
    });

    /*
     * --------------------------------------------------------
     * START INITIAL TIMER
     * --------------------------------------------------------
     */

    resetInactivityTimer();

    /*
     * --------------------------------------------------------
     * CLEANUP
     * --------------------------------------------------------
     */

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, handleUserActivity);
      });

      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);

        inactivityTimerRef.current = null;
      }
    };
  }, [isAuthenticated]);

  /*
   * ==========================================================
   * ADMIN LOGIN
   * ==========================================================
   */

  function loginAdmin(token: string, adminData: Admin) {
    localStorage.setItem("token", token);

    localStorage.setItem("admin", JSON.stringify(adminData));

    /*
     * Remove previous user session.
     */

    localStorage.removeItem("user");

    /*
     * Update React state.
     */

    setAdmin(adminData);

    setUser(null);

    setIsAuthenticated(true);
  }

  /*
   * ==========================================================
   * USER LOGIN
   * ==========================================================
   */

  function loginUser(token: string, userData: User) {
    localStorage.setItem("token", token);

    localStorage.setItem("user", JSON.stringify(userData));

    /*
     * Remove previous admin session.
     */

    localStorage.removeItem("admin");

    /*
     * Update React state.
     */

    setUser(userData);

    setAdmin(null);

    setIsAuthenticated(true);
  }

  /*
   * ==========================================================
   * CONTEXT
   * ==========================================================
   */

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

/*
 * ============================================================
 * USE AUTH
 * ============================================================
 */

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
