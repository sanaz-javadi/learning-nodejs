import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt.js";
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
  });

  return token;
};

export const register = async (email, password) => {
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    throw new Error("Email already exists");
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
    throw new Error("User not found");
  }

  return user;
};

export const getAllUsers = async () => {
  const users = await userRepository.findAll();

  return users;
};

export const updateUserRole = async (id, role) => {
  const user = await userRepository.updateRole(id, role);
  if (!user) throw new Error("User not found");
  return user;
};
