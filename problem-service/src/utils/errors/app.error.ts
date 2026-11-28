/**
 * @file app.error.ts
 */

/**
 * Interface representing a custom application error.
 */
export interface AppError extends Error {
    statusCode: number;
}

/**
 * Base class for all application errors.
 */
class BaseAppError extends Error implements AppError {
    statusCode: number;

    constructor(message: string, name: string, statusCode: number) {
        super(message);
        this.name = name;
        this.statusCode = statusCode;
    }
}

export class InternalServerError extends BaseAppError {
    constructor(message: string) {
        super(message, 'InternalServerError', 500);
    }
}

export class BadRequestError extends BaseAppError {
    constructor(message: string) {
        super(message, 'BadRequestError', 400);
    }
}

export class NotFoundError extends BaseAppError {
    constructor(message: string) {
        super(message, 'NotFoundError', 404);
    }
}

export class UnauthorizedError extends BaseAppError {
    constructor(message: string) {
        super(message, 'UnauthorizedError', 401);
    }
}

export class ForbiddenError extends BaseAppError {
    constructor(message: string) {
        super(message, 'ForbiddenError', 403);
    }
}

export class ConflictError extends BaseAppError {
    constructor(message: string) {
        super(message, 'ConflictError', 409);
    }
}

export class NotImplementedError extends BaseAppError {
    constructor(message: string) {
        super(message, 'NotImplementedError', 501);
    }
}
