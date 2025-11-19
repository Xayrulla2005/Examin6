export class ApiError extends Error {
  status: number;
  errors: any[];
  
  constructor(status: number, message: string, errors: any[] = []) {
    super(message);
    this.status = status;
    this.errors = errors;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  // 400
  static badRequest(message: string, errors: any[] = []) {
    return new ApiError(400, message, errors);
  }

  // 401
  static unauthorized() {
    return new ApiError(401, 'Foydalanuvchi avtorizatsiyadan o\'tmagan');
  }

  // 403
  static forbidden(message = 'Ruxsat etilmagan') {
    return new ApiError(403, message);
  }

  // 404
  static notFound(entity: string) {
    return new ApiError(404, `${entity} topilmadi`);
  }

  // 409
  static conflict(message: string) {
    return new ApiError(409, message);
  }

  // 422
  static validationError(errors: any[]) {
    return new ApiError(422, 'Validatsiya xatoligi', errors);
  }

  // 500
  static internal(message = 'Server xatosi') {
    return new ApiError(500, message);
  }
}

export const errorHandler = (err: any, req: any, res: any, next: any) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      errors: err.errors
    });
  }

  console.error('Xatolik:', err);
  
  return res.status(500).json({
    success: false,
    message: 'Kutilmagan xatolik yuz berdi',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};
