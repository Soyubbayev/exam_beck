
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createCartItemValidationSchema = Joi.object({
  user_id: objectId.required(),

  product_id: objectId.required(),

  quantity: Joi.number().integer().min(1).required(),

  added_at: Joi.date().iso().required(),
});

const updateCartItemValidationSchema = Joi.object({
  user_id: objectId.optional(),

  product_id: objectId.optional(),

  quantity: Joi.number().integer().min(1).optional(),

  added_at: Joi.date().iso().optional(),
}).min(1);

const searchCartItemValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  user_id: objectId.optional(),

  product_id: objectId.optional(),

  min_quantity: Joi.number().integer().min(1).optional(),

  max_quantity: Joi.number().integer().min(1).optional(),

  added_from: Joi.date().iso().optional(),

  added_to: Joi.date().iso().optional(),

  sort: Joi.string()
    .valid(
      "quantity_asc",
      "quantity_desc",
      "added_at_asc",
      "added_at_desc"
    )
    .default("added_at_desc"),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
}).custom((value, helpers) => {
  if (
    value.min_quantity !== undefined &&
    value.max_quantity !== undefined &&
    value.min_quantity > value.max_quantity
  ) {
    return helpers.error("any.invalid");
  }

  if (
    value.added_from &&
    value.added_to &&
    new Date(value.added_from) > new Date(value.added_to)
  ) {
    return helpers.error("any.invalid");
  }

  return value;
});

module.exports = {
  createCartItemValidationSchema,
  updateCartItemValidationSchema,
  searchCartItemValidationSchema,
};
