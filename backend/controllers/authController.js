import User from "../models/userModel.js";
import { signToken } from "../utils/jwt.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+passwordHash"
  );
  if (!user || !user.isActive) throw new ApiError(401, "Invalid credentials");

  const ok = await user.comparePassword(password);
  if (!ok) throw new ApiError(401, "Invalid credentials");

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  res.json({
    success: true,
    token,
    user: user.toSafeJSON(),
  });
});

/**
 * POST /api/auth/register  (admin-only — hospital/staff users)
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, organization, bloodType } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, "Email already registered");

  const passwordHash = await User.hashPassword(password);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: role || "staff",
    organization: organization || "",
    bloodType: bloodType || null,
  });

  res.status(201).json({ success: true, user: user.toSafeJSON() });
});

/**
 * GET /api/auth/me
 */
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() });
});

/**
 * POST /api/auth/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user) throw new ApiError(404, "User not found");

  const ok = await user.comparePassword(oldPassword);
  if (!ok) throw new ApiError(400, "Old password is incorrect");

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  res.json({ success: true, message: "Password updated" });
});

/**
 * PATCH /api/auth/me — update own name/organization/bloodType
 */
export const updateMe = asyncHandler(async (req, res) => {
  const { name, organization, bloodType } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, "User not found");

  if (name !== undefined) user.name = name;
  if (organization !== undefined) user.organization = organization;
  if (bloodType !== undefined) user.bloodType = bloodType;

  await user.save();
  res.json({ success: true, user: user.toSafeJSON() });
});
