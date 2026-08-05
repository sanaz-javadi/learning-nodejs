import { verifyToken } from "../utils/jwt.js";

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: "Authorization header is required",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = verifyToken(token);

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
