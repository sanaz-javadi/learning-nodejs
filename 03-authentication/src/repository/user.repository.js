import User from "../models/user.model.js";

export const create = async (userData) => {
  return User.create(userData);
};

export const findByEmail = async (email) => {
  return User.findOne({ email });
};

export const findByEmailWithPassword = async (email) => {
  return User.findOne({ email }).select("+passwordHash");
};

export const findById = async (id) => {
  return User.findById(id);
};

export const findAll = async () => {
  return User.find().select("email role createdAt");
};

export const updateRole = async (id, role) => {
  return User.findByIdAndUpdate(id, { role }, { new: true });
};
