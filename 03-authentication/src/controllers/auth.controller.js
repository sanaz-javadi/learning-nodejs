import * as authService from "../services/auth.service.js";

export const register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    await authService.register(email, password);

    return res.status(201).json({
      message: "User created successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { accessToken, refreshToken } = await authService.login(
      email,
      password,
    );

    // Store refresh token in an HttpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // true in production with HTTPS
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/auth",
    });

    // Only return the access token to the frontend
    return res.status(200).json({
      message: "Login successful",
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const profile = (req, res) => {
  return res.status(200).json({
    user: req.user,
  });
};

export const getUsers = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await authService.getAllUsers(page, limit);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const newUser = await authService.updateUserRole(id, role);

    return res.status(200).json({
      message: "User role updated successfully",
      user: newUser,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    // Read refresh token from the HttpOnly cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token is missing",
      });
    }

    const result = await authService.refreshAccessToken(refreshToken);

    // Replace the old refresh token cookie with the new one
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: false, // true in production with HTTPS
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Don't return the refresh token in JSON
    return res.status(200).json({
      accessToken: result.accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    // Read refresh token from the HttpOnly cookie
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await authService.logout(refreshToken);
    }

    // Remove the cookie from the browser
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};
