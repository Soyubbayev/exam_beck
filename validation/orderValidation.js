
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const amountValidation = Joi.number()
  .positive()
  .max(9999999999.99)
  .custom((value, helpers) => {
    const decimalPart = String(value).split(".")[1] || "";

    if (decimalPart.length > 2) {
      return helpers.error("number.decimal");
    }

    return value;
  }, "Decimal(12,2) validation");

const createOrderValidationSchema = Joi.object({
  user_id: objectId.required(),

  address_id: objectId.required(),

  coupon_id: objectId.allow(null).optional(),

  status: Joi.string().trim().min(1).max(20).required(),

  total_amount: amountValidation.required(),

  ordered_at: Joi.date().iso().required(),

  delivered_at: Joi.date()
    .iso()
    .allow(null)
    .optional(),
}).custom((value, helpers) => {
  if (
    value.delivered_at &&
    new Date(value.delivered_at) < new Date(value.ordered_at)
  ) {
    return helpers.error("any.invalid");
  }

  return value;
});

const updateOrderValidationSchema = Joi.object({
  user_id: objectId.optional(),

  address_id: objectId.optional(),

  coupon_id: objectId.allow(null).optional(),

  status: Joi.string().trim().min(1).max(20).optional(),

  total_amount: amountValidation.optional(),

  ordered_at: Joi.date().iso().optional(),

  delivered_at: Joi.date()
    .iso()
    .allow(null)
    .optional(),
}).min(1);

const searchOrderValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  user_id: objectId.optional(),

  address_id: objectId.optional(),

  coupon_id: objectId.allow(null).optional(),

  status: Joi.string().trim().optional(),

  min_amount: Joi.number().min(0).max(9999999999.99).optional(),

  max_amount: Joi.number().min(0).max(9999999999.99).optional(),

  sort: Joi.string()
    .valid(
      "ordered_at_asc",
      "ordered_at_desc",
      "total_amount_asc",
      "total_amount_desc",
      "status_asc",
      "status_desc"
    )
    .default("ordered_at_desc"),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
}).custom((value, helpers) => {
  if (
    value.min_amount !== undefined &&
    value.max_amount !== undefined &&
    value.min_amount > value.max_amount
  ) {
    return helpers.error("any.invalid");
  }

  return value;
});

module.exports = {
  createOrderValidationSchema,
  updateOrderValidationSchema,
  searchOrderValidationSchema,
};
