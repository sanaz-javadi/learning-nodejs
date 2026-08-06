import { Router } from "express";
import {
  register,
  login,
  profile,
  getUsers,
  updateRole,
} from "../controllers/auth.controller.js";
import { authenticate, isAdmin } from "../middleware/auth.middleware.js";

const router = Router();
router.post("/register", register);

router.post("/login", login);

router.get("/profile", authenticate, profile);

router.get("/users", authenticate, isAdmin, getUsers);

router.patch("/users/:id/role", authenticate, isAdmin, updateRole);

export default router;
