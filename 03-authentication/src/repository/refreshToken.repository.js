import RefreshToken from "../models/refreshToken.model.js";

export const createRefreshToken = async (tokenData) => {
  return RefreshToken.create(tokenData);
};

export const findRefreshToken = async (token) => {
  return RefreshToken.findOne({
    token,
  });
};

export const deleteRefreshToken = async (token) => {
  return RefreshToken.deleteOne({
    token,
  });
};
