
const Joi = require("joi");

const createCouponValidationSchema = Joi.object({
  code: Joi.string().max(30).trim().required(),

  discount_percent: Joi.number()
    .integer()
    .min(0)
    .max(100)
    .required(),

  valid_from: Joi.date().required(),

  valid_to: Joi.date()
    .greater(Joi.ref("valid_from"))
    .required(),

  usage_limit: Joi.number()
    .integer()
    .min(0)
    .optional(),

  is_active: Joi.boolean().required(),
});

const updateCouponValidationSchema = Joi.object({
  code: Joi.string().max(30).trim(),

  discount_percent: Joi.number()
    .integer()
    .min(0)
    .max(100),

  valid_from: Joi.date(),

  valid_to: Joi.date(),

  usage_limit: Joi.number()
    .integer()
    .min(0),

  is_active: Joi.boolean(),
}).min(1);

const searchCouponValidationSchema = Joi.object({
  search: Joi.string().trim().allow(""),

  is_active: Joi.boolean(),

  min_discount: Joi.number().min(0).max(100),

  max_discount: Joi.number().min(0).max(100),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  sort: Joi.string()
    .valid("asc", "desc")
    .default("desc"),
});

module.exports = {
  createCouponValidationSchema,
  updateCouponValidationSchema,
  searchCouponValidationSchema,
};
