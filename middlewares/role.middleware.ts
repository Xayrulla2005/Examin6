import { ApiError } from "../utils/error.js";

export const roleMiddleware = (roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden("You do not have access"));
    }
    next();
  };
};
