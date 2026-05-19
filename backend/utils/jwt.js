import jwt from "jsonwebtoken";

export const signToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

export const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET);
