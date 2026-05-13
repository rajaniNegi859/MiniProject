import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import api, { setAuthToken } from "../services/api";

export const AuthContext = createContext(null);

const USER_KEY = "votingapp-user";
const TOKEN_KEY = "votingapp-token";

const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(USER_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [authLoading, setAuthLoading] = useState(true);

  const persistUser = useCallback((nextUser) => {
    if (typeof window === "undefined") return;
    if (nextUser) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      window.localStorage.removeItem(USER_KEY);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      setAuthLoading(false);
      return;
    }

    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setAuthLoading(false);
      return;
    }

    setAuthToken(token);

    const loadUser = async () => {
      try {
        const { data } = await api.get("/auth/me");
        if (data?.user) {
          setUser(data.user);
          persistUser(data.user);
        } else {
          setUser(null);
          persistUser(null);
          setAuthToken(null);
        }
      } catch (error) {
        setUser(null);
        persistUser(null);
        setAuthToken(null);
      } finally {
        setAuthLoading(false);
      }
    };

    loadUser();
  }, [persistUser]);

  const login = useCallback(
    async ({ email, password }) => {
      if (!email || !email.includes("@")) {
        return {
          success: false,
          message: "Please enter a valid email address.",
        };
      }
      if (!password || password.length < 6) {
        return {
          success: false,
          message: "Password must be at least 6 characters.",
        };
      }

      try {
        const { data } = await api.post("/auth/login", { email, password });
        setAuthToken(data.token);
        setUser(data.user);
        persistUser(data.user);
        return { success: true, user: data.user };
      } catch (error) {
        return {
          success: false,
          message:
            error?.response?.data?.message ||
            "Unable to sign in. Please try again.",
        };
      }
    },
    [persistUser],
  );

  const signup = useCallback(
    async ({ name, email, password }) => {
      if (!name || name.length < 2) {
        return { success: false, message: "Please enter your full name." };
      }
      if (!email || !email.includes("@")) {
        return {
          success: false,
          message: "Please enter a valid email address.",
        };
      }
      if (!password || password.length < 6) {
        return {
          success: false,
          message: "Password must be at least 6 characters.",
        };
      }

      try {
        const { data } = await api.post("/auth/register", {
          name,
          email,
          password,
        });
        setAuthToken(data.token);
        setUser(data.user);
        persistUser(data.user);
        return { success: true, user: data.user };
      } catch (error) {
        return {
          success: false,
          message:
            error?.response?.data?.message || "Unable to create account.",
        };
      }
    },
    [persistUser],
  );

  const logout = useCallback(() => {
    setUser(null);
    persistUser(null);
    setAuthToken(null);
  }, [persistUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      login,
      signup,
      logout,
    }),
    [user, authLoading, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
