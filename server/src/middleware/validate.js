// validate(schema) checks req.body with a Joi schema before the controller runs.
// Unknown fields (like "role") are rejected, and the cleaned data replaces req.body.
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body ?? {}, {
    abortEarly: false,
    errors: { wrap: { label: false } },
  });
  if (error)
    return res.status(422).json({
      message: "Validation failed",
      errors: error.details.map((d) => ({ field: d.path.join("."), message: d.message })),
    });
  req.body = value;
  next();
};
