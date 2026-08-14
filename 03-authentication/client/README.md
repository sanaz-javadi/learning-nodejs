# HttpOnly Cookie Refresh-Token Learning Lab

The backend now stores the refresh token in an **HttpOnly cookie**. This changes the frontend flow:

```text
Login
  -> backend returns accessToken as JSON
  -> backend also sends Set-Cookie: refreshToken=...; HttpOnly
  -> frontend saves only accessToken in localStorage
  -> browser stores the refresh-token cookie (React cannot read it)

Protected request returns 401
  -> Axios POSTs /auth/refresh-token with an empty JSON body
  -> browser automatically attaches the HttpOnly refresh-token cookie
  -> backend rotates its database refresh-token record
  -> backend sets a replacement HttpOnly cookie
  -> backend returns a new accessToken as JSON
  -> frontend saves the new accessToken and retries the original request
```

## The important security difference

`HttpOnly` means JavaScript cannot read the refresh token. So the frontend must **not** do any of these:

```js
localStorage.getItem("refreshToken");
localStorage.setItem("refreshToken", token);
{ refreshToken: token } // in the refresh request body
```

The browser sends the cookie itself. Axios is configured with `withCredentials: true` in `src/api/apiClient.js`, which permits cookies to accompany requests.

This means the educational UI cannot show raw refresh-token values or send an old refresh token again manually. That limitation is intentional: reading/copying the token would defeat the main benefit of an HttpOnly cookie.

## Run and test

Start the backend from `03-authentication`:

```bash
npm run dev
```

Start the frontend from `03-authentication/client`:

```bash
npm run dev
```

Then:

1. Register and log in.
2. On Profile, click **Expire Access Token**.
3. Click **Call Protected API**.
4. Read the Event Log:

```text
[REQUEST] GET /auth/profile
[401] Access token rejected
[REFRESH] New access token received and saved
[ROTATION] Backend replaced the HttpOnly refresh-token cookie
[RETRY] Retrying original request
[SUCCESS] Profile loaded
```

You can also click **Refresh Access Token** to call the refresh endpoint manually. Its request has no refresh-token body. The browser adds the cookie automatically and replaces it from the response's `Set-Cookie` header.

## Important frontend files

### `src/auth/tokenStorage.js`

Stores only the access token in `localStorage`. There is deliberately no `getRefreshToken()` function.

### `src/api/apiClient.js`

This contains the visible Axios refresh flow:

1. Request interceptor attaches the access token as `Authorization: Bearer ...`.
2. Response interceptor catches a `401`.
3. Axios calls `/refresh-token` with `withCredentials` enabled; the browser supplies the cookie.
4. Frontend stores the returned new access token.
5. Axios retries the original request once.

`_retry` prevents an infinite refresh loop if retrying still gets `401`.

### `src/context/AuthContext.jsx`

Handles `login`, `register`, `logout`, `user`, and `loading`.

- Login saves the returned access token. The refresh cookie is set by the backend, not React.
- Logout calls `/logout` with an empty body. The browser sends the cookie; the backend deletes the server record and clears the cookie.

### `src/pages/ProfilePage.jsx`

The lab shows the access token and plainly says that the refresh token is hidden in an HttpOnly cookie. It includes testing buttons for manual refresh, forced access-token expiry, and a protected API call.

### `src/pages/UsersPage.jsx`

This is a small admin-only users list. It requests `GET /auth/users?page=1&limit=10`, then requests the next or previous page when a pagination button is clicked. The access token is attached automatically by `apiClient`; if it has expired, the same Axios interceptor refreshes the session and retries the users request.

## Cross-origin deployment note

The Vite development proxy makes local requests look same-origin. If frontend and backend are deployed on different origins, the backend must configure credentialed CORS and the frontend must keep `withCredentials: true`. Cookie `SameSite` and `Secure` settings must also be appropriate for the deployment.
