import { validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";

/**
 * Run after express-validator chains. Throws ApiError(400) with details if invalid.
 */
export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((e) => ({
    field: e.path || e.param,
    message: e.msg,
  }));

  next(new ApiError(400, "Validation failed", details));
};
