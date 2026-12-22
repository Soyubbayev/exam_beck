
const Joi = require("joi");

const objectId = Joi.string()
  .hex()
  .length(24);

const createInventoryValidation = Joi.object({
  product_id: objectId.required(),
  warehouse_id: objectId.required(),
  quantity: Joi.number().integer().min(0).required(),
});

const updateInventoryValidation = Joi.object({
  product_id: objectId,
  warehouse_id: objectId,
  quantity: Joi.number().integer().min(0),
}).min(1);

const searchInventoryValidation = Joi.object({
  search: Joi.string().trim().allow(""),
  product_id: objectId,
  warehouse_id: objectId,
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createInventoryValidation,
  updateInventoryValidation,
  searchInventoryValidation,
};
