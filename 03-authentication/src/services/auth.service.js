import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt.js";
import User from "../models/user.model.js";
import * as userRepository from "../repository/user.repository.js";

export const login = async (email, password) => {
  const existingUser = await userRepository.findByEmailWithPassword(email);

  if (!existingUser) {
    throw new Error("Invalid credentials");
  }
  const isPasswordValid = await bcrypt.compare(
    password,
    existingUser.passwordHash,
  );
  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }
  const token = generateToken({
    userId: existingUser._id,
    email: existingUser.email,
  });
  return token;
};

export const register = async (email, password) => {
  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw new Error("Email already exists");
  }
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await userRepository.create({
    email,
    passwordHash,
  });

  return user;
};

export const getProfile = async (userId) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};
