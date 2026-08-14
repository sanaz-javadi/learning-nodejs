import { Router } from "express";
import {
  register,
  login,
  profile,
  getUsers,
  updateRole,
  refreshToken,
  logout,
} from "../controllers/auth.controller.js";
import {
  authenticate,
  isAdmin,
  validate,
} from "../middleware/auth.middleware.js";
import { registerSchema } from "../validation/auth.validation.js";

const router = Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", login);

router.post("/logout", logout);

router.post("/refresh-token", refreshToken);

router.get("/profile", authenticate, profile);

router.get("/users", authenticate, isAdmin, getUsers);

router.patch("/users/:id/role", authenticate, isAdmin, updateRole);

export default router;
