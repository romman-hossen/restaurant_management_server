export const validate = (schema) => {
  return (req, res, next) => {
    try {
      const validateUser = schema.parse(req.body);
      req.body = validateUser;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        errors: error.errors,
      });
    }
  };
};