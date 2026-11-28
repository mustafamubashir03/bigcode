import { NextFunction, Request, Response } from 'express';
import logger from '../config/logger.config';
import { AppError } from '../utils/errors/app.error';

/**
 * Handles errors that carry an HTTP status code (our AppError classes).
 * Any other error is passed to the generic handler.
 */
export const appErrorHandler = (err: AppError, req: Request, res: Response, next: NextFunction) => {
    if (!err || !Number.isInteger(err.statusCode)) {
        return next(err);
    }

    logger.error(err.message, err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.statusCode).json({
        success: false,
        message: err.message
    });
};

/**
 * Fallback handler for unexpected errors.
 */
export const genericErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    logger.error(err?.message || 'Internal Server Error', err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).json({
        success: false,
        message: 'Internal Server Error'
    });
};
