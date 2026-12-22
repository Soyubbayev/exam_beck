
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const priceValidation = Joi.number()
  .positive()
  .max(9999999999.99)
  .custom((value, helpers) => {
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(String(value))) {
      return helpers.error("number.decimal");
    }

    return value;
  }, "Decimal(12,2) validation")
  .required();

const createProductValidationSchema = Joi.object({
  category_id: objectId.required(),

  brand_id: objectId.allow(null).optional(),

  name: Joi.string().trim().min(1).max(150).required(),

  description: Joi.string().allow("", null).optional(),

  price: priceValidation,

  discount_percent: Joi.number()
    .integer()
    .min(0)
    .max(100)
    .required(),

  is_active: Joi.boolean().required(),
});

const updateProductValidationSchema = Joi.object({
  category_id: objectId.optional(),

  brand_id: objectId.allow(null).optional(),

  name: Joi.string().trim().min(1).max(150).optional(),

  description: Joi.string().allow("", null).optional(),

  price: Joi.number()
    .positive()
    .max(9999999999.99)
    .custom((value, helpers) => {
      if (!/^\d{1,10}(\.\d{1,2})?$/.test(String(value))) {
        return helpers.error("number.decimal");
      }

      return value;
    }, "Decimal(12,2) validation")
    .optional(),

  discount_percent: Joi.number()
    .integer()
    .min(0)
    .max(100)
    .optional(),

  is_active: Joi.boolean().optional(),
}).min(1);

const searchProductValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  category_id: objectId.optional(),

  brand_id: objectId.optional(),

  is_active: Joi.boolean().optional(),

  min_price: Joi.number().min(0).max(9999999999.99).optional(),

  max_price: Joi.number().min(0).max(9999999999.99).optional(),

  sort: Joi.string()
    .valid(
      "name_asc",
      "name_desc",
      "price_asc",
      "price_desc",
      "created_at_asc",
      "created_at_desc"
    )
    .default("created_at_desc"),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
}).custom((value, helpers) => {
  if (
    value.min_price !== undefined &&
    value.max_price !== undefined &&
    value.min_price > value.max_price
  ) {
    return helpers.error("any.invalid");
  }

  return value;
});

module.exports = {
  createProductValidationSchema,
  updateProductValidationSchema,
  searchProductValidationSchema,
};
