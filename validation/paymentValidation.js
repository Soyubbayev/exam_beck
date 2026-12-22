
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const amountValidation = Joi.number()
  .positive()
  .max(9999999999.99)
  .custom((value, helpers) => {
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(String(value))) {
      return helpers.error("number.decimal");
    }

    return value;
  }, "Decimal(12,2) validation");

const createPaymentValidationSchema = Joi.object({
  order_id: objectId.required(),

  amount: amountValidation.required(),

  method: Joi.string().trim().min(1).max(20).required(),

  status: Joi.string().trim().min(1).max(20).allow(null).optional(),

  transaction_code: Joi.string()
    .trim()
    .max(64)
    .allow("", null)
    .optional(),

  paid_at: Joi.date().iso().allow(null).optional(),
});

const updatePaymentValidationSchema = Joi.object({
  order_id: objectId.optional(),

  amount: amountValidation.optional(),

  method: Joi.string().trim().min(1).max(20).optional(),

  status: Joi.string().trim().min(1).max(20).allow(null).optional(),

  transaction_code: Joi.string()
    .trim()
    .max(64)
    .allow("", null)
    .optional(),

  paid_at: Joi.date().iso().allow(null).optional(),
}).min(1);

const searchPaymentValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  order_id: objectId.optional(),

  method: Joi.string().trim().optional(),

  status: Joi.string().trim().optional(),

  min_amount: Joi.number().min(0).max(9999999999.99).optional(),

  max_amount: Joi.number().min(0).max(9999999999.99).optional(),

  sort: Joi.string()
    .valid(
      "amount_asc",
      "amount_desc",
      "paid_at_asc",
      "paid_at_desc",
      "status_asc",
      "status_desc"
    )
    .default("paid_at_desc"),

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
  createPaymentValidationSchema,
  updatePaymentValidationSchema,
  searchPaymentValidationSchema,
};
