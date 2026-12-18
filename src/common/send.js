// Every successful answer has the same shape.
export const send = (res, statusCode, message, data) =>
  res.status(statusCode).json({ success: true, message, data });
