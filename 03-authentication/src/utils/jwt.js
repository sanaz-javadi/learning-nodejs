import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

const generateToken = (payload, expiresIn) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn,
  });
};

export const generateAccessToken = (payload) => {
  return generateToken(payload, "15m");
};

export const generateRefreshToken = (payload) => {
  return generateToken(payload, "7d");
};

export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};
