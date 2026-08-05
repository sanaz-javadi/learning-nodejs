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
      return XMLHttpRequestUpload.status(400).json({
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

export const profile = async (req, res) => {
  try {
    const user = await authService.getProfile(req.user.userId);

    return res.status(200).json({
      user,
    });
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
};
