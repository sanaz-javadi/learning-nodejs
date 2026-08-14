import axios from "axios";
import { addLog } from "../auth/debugLog";
import { clearTokens, getAccessToken, setAccessToken } from "../auth/tokenStorage";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/auth",

  // اجازه می‌دهد browser Cookie را همراه request بفرستد
  withCredentials: true,
});

// -----------------------------
// REQUEST INTERCEPTOR
// -----------------------------

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken && !config.skipAuth) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// -----------------------------
// RESPONSE INTERCEPTOR
// -----------------------------

apiClient.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // فقط وقتی access token باعث 401 شده refresh کنیم
    if (
      error.response?.status !== 401 ||
      originalRequest?._retry ||
      originalRequest?.skipAuthRefresh
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    addLog("[401] Access token rejected");

    try {
      // مهم:
      // Refresh Token را از localStorage نمی‌خوانیم.
      // Browser خودش HttpOnly Cookie را می‌فرستد.
      const refreshResponse = await apiClient.post(
        "/refresh-token",
        {},
        {
          skipAuth: true,
          skipAuthRefresh: true,
        },
      );

      const { accessToken: newAccessToken } = refreshResponse.data;

      // The browser received a new HttpOnly refresh-token cookie in this response.
      // JavaScript cannot see that cookie value. We only save the new access token.
      setAccessToken(newAccessToken);

      addLog("[REFRESH] New access token received and saved");
      addLog("[ROTATION] Backend replaced the HttpOnly refresh-token cookie (value hidden from JavaScript)");

      // درخواست قبلی را با Access Token جدید دوباره می‌فرستیم
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      addLog("[RETRY] Retrying original request");

      return apiClient(originalRequest);
    } catch (refreshError) {
      addLog("[REFRESH] Refresh failed");

      clearTokens();

      window.location.assign("/login");

      return Promise.reject(refreshError);
    }
  },
);

export default apiClient;
