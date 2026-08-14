import { useEffect, useState } from "react";
import { addLog, getLogs, subscribeToLogs } from "../auth/debugLog";
import { getAccessToken, setAccessToken } from "../auth/tokenStorage";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const [events, setEvents] = useState(getLogs());
  const [tokenStatus, setTokenStatus] = useState({
    access: Boolean(getAccessToken()),
  });
  const [lastResult, setLastResult] = useState("");

  useEffect(() => subscribeToLogs((newEvents) => {
    setEvents(newEvents);
    setTokenStatus({ access: Boolean(getAccessToken()) });
  }), []);

  function expireAccessToken() {
    // The HttpOnly refresh-token cookie stays valid. Only the access token is invalid.
    setAccessToken("this-is-an-intentionally-invalid-access-token");
    setTokenStatus({ access: true });
    setLastResult("Access token replaced. Now click 'Call Protected API'.");
    addLog("[TEST] Access token replaced with an intentionally invalid token");
  }

  async function refreshAccessToken() {
    setLastResult("Asking the browser to send its HttpOnly cookie...");
    addLog("[MANUAL REFRESH] POST /auth/refresh-token (browser attaches HttpOnly cookie)");

    try {
      const response = await apiClient.post(
        "/refresh-token",
        {}, // Cookie is attached by the browser; there is no refreshToken JSON body.
        { skipAuth: true, skipAuthRefresh: true },
      );
      setAccessToken(response.data.accessToken);
      setTokenStatus({ access: true });
      setLastResult("Refresh succeeded. Browser replaced the HttpOnly cookie; new access token saved.");
      addLog("[MANUAL REFRESH] New access token received and saved");
      addLog("[ROTATION] Backend deleted old refresh token, created a new one, and set a new HttpOnly cookie");
    } catch (error) {
      setLastResult(error.response?.data?.message || "Refresh request failed");
      addLog("[MANUAL REFRESH] Refresh failed");
    }
  }

  async function callProtectedApi() {
    setLastResult("Calling GET /auth/profile...");
    addLog("[REQUEST] GET /auth/profile");

    try {
      // This is the request that will receive 401 after the test button is used.
      // apiClient's interceptor refreshes tokens and retries this exact request.
      const response = await apiClient.get("/profile");
      setLastResult(`Success: ${response.data.user.email}`);
      addLog("[SUCCESS] Profile loaded");
    } catch (error) {
      setLastResult(error.response?.data?.message || "Protected request failed");
      addLog("[ERROR] Profile could not be loaded");
    }
  }

  return (
    <section className="lab">
      <h1>Refresh Token Rotation Lab</h1>
      <p>Use the two buttons below to force a 401 and watch Axios refresh then retry the request.</p>

      <div className="debugger-grid">
        {/* A browser cannot connect to the backend's MongoDB safely or directly.
            This card reports only facts learned from API responses; it never fabricates DB data. */}
        <article className="debug-card">
          <h2>FRONTEND</h2>
          <p>Access Token: <strong>{tokenStatus.access ? "Present" : "Missing"}</strong></p>
          <code>{getAccessToken() || "Missing"}</code>
          <p>Refresh Token: <strong>HttpOnly cookie (not readable by JavaScript)</strong></p>
          <code>Hidden by the browser</code>
          <p>Current user: {user.email}</p>
          <p>Role: {user.role}</p>
        </article>

        <article className="debug-card">
          <h2>BACKEND / DATABASE</h2>
          <p><strong>Database state cannot be viewed from the frontend.</strong></p>
          <p>This UI does not invent MongoDB data. It only uses API responses as evidence.</p>
          <p>Refresh-token rotation is confirmed only by a successful refresh response.</p>
          <p>The browser replaces the cookie automatically from the response&apos;s Set-Cookie header.</p>
        </article>

        <article className="debug-card">
          <h2>EVENT LOG</h2>
          <ol className="event-log">
            {events.length === 0 ? <li>No events yet.</li> : events.map((event, index) => <li key={`${event}-${index}`}>{event}</li>)}
          </ol>
        </article>
      </div>

      <div className="rotation-timeline">
        <div><strong>OLD REFRESH TOKEN</strong><code>Hidden in HttpOnly cookie</code><span>❌ Backend deletes it during rotation</span></div>
        <div className="arrow">↓ backend rotation ↓</div>
        <div><strong>NEW REFRESH TOKEN</strong><code>Hidden in replacement HttpOnly cookie</code><span>✅ Browser stores it automatically from Set-Cookie</span></div>
      </div>

      <div className="actions">
        <button onClick={refreshAccessToken} type="button">Refresh Access Token</button>
        <button onClick={expireAccessToken} type="button">Expire Access Token</button>
        <button onClick={callProtectedApi} type="button">Call Protected API</button>
        <button onClick={logout} type="button">Logout</button>
      </div>

      {user.role === "admin" && <p><Link to="/users">View paginated users</Link></p>}

      <p className="result">{lastResult}</p>

    </section>
  );
}
