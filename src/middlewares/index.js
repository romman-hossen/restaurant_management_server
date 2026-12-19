import { AppError } from "../common/index.js";

export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(
        new AppError(
          "Request validation failed",
          400,
          result.error.issues.map(({ path, message }) => ({ path, message })),
        ),
      );
    }
    req.body = result.data;
    return next();
  };
};

// The same check for the part after "?" in the address
export const parseQuery = (schema, query) => {
  const result = schema.safeParse(query);
  if (!result.success) {
    const { path, message } = result.error.issues[0];
    throw new AppError(`Invalid filter "${path.join(".")}": ${message}`, 400);
  }
  return result.data;
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const candidateStatus = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(candidateStatus) &&
    candidateStatus >= 400 &&
    candidateStatus <= 599
      ? candidateStatus
      : 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    success: false,
    // Our own messages are safe to show. Others could tell too much.
    message:
      statusCode >= 500 && !(error instanceof AppError) ? "Internal server error" : error.message,
    ...(error.details ? { errors: error.details } : {}),
  });
};
