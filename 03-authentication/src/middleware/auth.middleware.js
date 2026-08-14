import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";
import * as userRepository from "../repository/user.repository.js";

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new AppError("Authorization header is required", 401));
  }

  if (!authHeader.startsWith("Bearer ")) {
    return next(new AppError("Invalid authorization format", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyToken(token);

    const user = await userRepository.findById(decoded.userId);

    if (!user) {
      return next(new AppError("User not found", 401));
    }

    req.user = user;

    next();
  } catch (error) {
    next(new AppError("Invalid or expired token", 401));
  }
};

export const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return next(new AppError("Access denied. Admins only.", 403));
  }

  next();
};

export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError(result.error.issues[0].message, 400));
    }

    req.body = result.data;

    next();
  };
};
