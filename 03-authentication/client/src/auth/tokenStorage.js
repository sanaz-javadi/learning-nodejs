// The refresh token is NOT here. The backend stores it in an HttpOnly cookie,
// so JavaScript cannot read it (which is the security benefit of HttpOnly).
// This file stores only the short-lived access token.
const ACCESS_TOKEN_KEY = "accessToken";

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(accessToken) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}
