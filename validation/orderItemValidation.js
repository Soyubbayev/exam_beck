
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const unitPriceValidation = Joi.number()
  .positive()
  .max(9999999999.99)
  .custom((value, helpers) => {
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(String(value))) {
      return helpers.error("number.decimal");
    }

    return value;
  }, "Decimal(12,2) validation");

const createOrderItemValidationSchema = Joi.object({
  order_id: objectId.required(),

  product_id: objectId.required(),

  quantity: Joi.number().integer().min(1).required(),

  unit_price: unitPriceValidation.required(),
});

const updateOrderItemValidationSchema = Joi.object({
  order_id: objectId.optional(),

  product_id: objectId.optional(),

  quantity: Joi.number().integer().min(1).optional(),

  unit_price: unitPriceValidation.optional(),
}).min(1);

const searchOrderItemValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  order_id: objectId.optional(),

  product_id: objectId.optional(),

  min_quantity: Joi.number().integer().min(1).optional(),

  max_quantity: Joi.number().integer().min(1).optional(),

  min_price: Joi.number().min(0).max(9999999999.99).optional(),

  max_price: Joi.number().min(0).max(9999999999.99).optional(),

  sort: Joi.string()
    .valid(
      "quantity_asc",
      "quantity_desc",
      "unit_price_asc",
      "unit_price_desc"
    )
    .default("quantity_asc"),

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
    value.min_price !== undefined &&
    value.max_price !== undefined &&
    value.min_price > value.max_price
  ) {
    return helpers.error("any.invalid");
  }

  return value;
});

module.exports = {
  createOrderItemValidationSchema,
  updateOrderItemValidationSchema,
  searchOrderItemValidationSchema,
};
