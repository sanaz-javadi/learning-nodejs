import * as authService from "../services/auth.service.js";

export const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    await authService.register(email, password);

    return res.status(201).json({
      message: "User created successfully",
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }
    const token = await authService.login(email, password);
    return res.status(200).json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

export const profile = (req, res) => {
  return res.status(200).json({
    user: req.user,
  });
};

export const getUsers = async (req, res) => {
  try {
    const users = await authService.getAllUsers();
    return res.status(200).json({
      users,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const newUser = await authService.updateUserRole(id, role);
    return res.status(200).json({
      message: "User role updated successfully",
      user: newUser,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};
