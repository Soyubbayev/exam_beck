
const Joi = require("joi");

const phoneValidation = Joi.string().max(20);

const createWarehouseValidation = Joi.object({
  name: Joi.string().max(80).trim().required(),
  city: Joi.string().max(60).trim().required(),
  address: Joi.string().max(150).trim().allow("", null),
  phone_number: phoneValidation.allow("", null),
});

const updateWarehouseValidation = Joi.object({
  name: Joi.string().max(80).trim(),
  city: Joi.string().max(60).trim(),
  address: Joi.string().max(150).trim().allow("", null),
  phone_number: phoneValidation.allow("", null),
}).min(1);

const searchWarehouseValidation = Joi.object({
  search: Joi.string().trim().allow(""),
  city: Joi.string().trim(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid("asc", "desc").default("asc"),
});

module.exports = {
  createWarehouseValidation,
  updateWarehouseValidation,
  searchWarehouseValidation,
};
