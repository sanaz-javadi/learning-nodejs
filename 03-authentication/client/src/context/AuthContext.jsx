import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addLog } from "../auth/debugLog";
import {
  clearTokens,
  getAccessToken,
  setAccessToken,
} from "../auth/tokenStorage";
import apiClient from "../api/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // On page refresh, check whether the tokens in localStorage still create a valid session.
  useEffect(() => {
    async function restoreSession() {
      // A visitor with no saved tokens is simply logged out; do not call /profile.
      if (!getAccessToken()) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.get("/profile");
        setUser(response.data.user);
      } catch {
        // apiClient has already tried refresh if this was a token-related 401.
        clearTokens();
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(email, password) {
    // skipAuthRefresh means bad login credentials should show an error, not try refresh.
    const response = await apiClient.post(
      "/login",
      { email, password },
      { skipAuth: true, skipAuthRefresh: true },
    );

    // The response contains only an access token. The backend placed the refresh
    // token in an HttpOnly cookie, so React cannot access or store its value.
    setAccessToken(response.data.accessToken);
    addLog("[LOGIN] Access token saved in localStorage");
    addLog("[LOGIN] Backend set an HttpOnly refresh-token cookie (value hidden from JavaScript)");

    // Load the user through the protected endpoint using the new access token.
    const profileResponse = await apiClient.get("/profile");
    setUser(profileResponse.data.user);
    addLog("[SUCCESS] Profile loaded after login");
  }

  async function register(email, password) {
    await apiClient.post(
      "/register",
      { email, password },
      { skipAuth: true, skipAuthRefresh: true },
    );
  }

  async function logout() {
    try {
      // withCredentials sends the HttpOnly refresh-token cookie automatically.
      // No refresh token belongs in this request body.
      await apiClient.post("/logout", {}, { skipAuthRefresh: true });
    } finally {
      // Always clear this browser's session, even if the network request fails.
      clearTokens();
      setUser(null);
      addLog("[LOGOUT] Tokens cleared from localStorage");
      navigate("/login");
    }
  }

  return (
    <AuthContext.Provider
      value={{ login, register, logout, user, loading, isAuthenticated: Boolean(user) }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
