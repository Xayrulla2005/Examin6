import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/error.js';

interface ValidationError extends Error {
  errors?: Array<{ path: string; message: string }>;
}

export const errorMiddleware = (
  err: Error | ApiError | ValidationError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Xatolik:', err);

  // Handle ApiError instances
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      ...(err.errors && err.errors.length > 0 && { errors: err.errors })
    });
  }

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const errors = 'errors' in err && Array.isArray(err.errors) 
      ? err.errors.map(e => ({
          field: 'path' in e ? String(e.path) : 'unknown',
          message: e.message
        }))
      : [{ field: 'unknown', message: 'Validation error occurred' }];

    return res.status(400).json({
      success: false,
      message: 'Validatsiya xatoligi',
      errors
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Yaroqsiz yoki muddati o‘tgan token'
    });
  }

  // Default error response
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'development' 
      ? err.message 
      : 'Serverda ichki xatolik yuz berdi',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

export const notFoundMiddleware = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Bunday yo'l topilmadi: ${req.originalUrl}`
  });
};
