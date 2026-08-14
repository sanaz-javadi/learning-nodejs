import bcrypt from "bcrypt";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";
import * as userRepository from "../repository/user.repository.js";
import * as refreshTokenRepository from "../repository/refreshToken.repository.js";

export const login = async (email, password) => {
  const existingUser = await userRepository.findByEmailWithPassword(email);

  if (!existingUser) {
    throw new AppError("Invalid credentials", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    existingUser.passwordHash,
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid credentials", 401);
  }

  // Create short-lived access token
  const accessToken = generateAccessToken({
    userId: existingUser._id,
  });

  // Create long-lived refresh token
  const refreshToken = generateRefreshToken({
    userId: existingUser._id,
  });

  // Save refresh token in database
  await refreshTokenRepository.createRefreshToken({
    userId: existingUser._id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return {
    accessToken,
    refreshToken,
  };
};

export const register = async (email, password) => {
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  return userRepository.create({
    email,
    passwordHash,
  });
};

export const getProfile = async (userId) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

export const getAllUsers = async (page, limit) => {
  const { users, total } = await userRepository.findAll(page, limit);

  const totalPages = Math.ceil(total / limit);

  return {
    users,
    total,
    totalPages,
    page,
    limit,
  };
};

export const updateUserRole = async (id, role) => {
  const user = await userRepository.updateRole(id, role);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

export const refreshAccessToken = async (refreshToken) => {
  // 1. Check if the refresh token exists in the database
  const savedToken =
    await refreshTokenRepository.findRefreshToken(refreshToken);

  if (!savedToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  // 2. Verify the JWT itself
  const decoded = verifyToken(refreshToken);

  // 3. Delete the old refresh token
  // This is the rotation step.
  await refreshTokenRepository.deleteRefreshToken(refreshToken);

  // 4. Generate a new refresh token
  const newRefreshToken = generateRefreshToken({
    userId: decoded.userId,
  });

  // 5. Save the new refresh token in the database
  await refreshTokenRepository.createRefreshToken({
    userId: decoded.userId,
    token: newRefreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  // 6. Generate a new access token
  const accessToken = generateAccessToken({
    userId: decoded.userId,
  });

  // 7. Return both new tokens to the frontend
  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const logout = async (refreshToken) => {
  const savedToken =
    await refreshTokenRepository.findRefreshToken(refreshToken);

  if (!savedToken) {
    throw new AppError("Refresh token not found", 404);
  }

  // Delete the refresh token from the database
  await refreshTokenRepository.deleteRefreshToken(refreshToken);
};
