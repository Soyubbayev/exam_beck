
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createAddressValidationSchema = Joi.object({
  user_id: objectId.required(),

  city: Joi.string().trim().min(1).max(60).required(),

  district: Joi.string().trim().max(60).allow("", null).optional(),

  street: Joi.string().trim().min(1).max(120).required(),

  house_number: Joi.string().trim().max(10).allow("", null).optional(),

  postal_code: Joi.string().trim().max(10).allow("", null).optional(),

  is_default: Joi.boolean().required(),
});

const updateAddressValidationSchema = Joi.object({
  city: Joi.string().trim().min(1).max(60).optional(),

  district: Joi.string().trim().max(60).allow("", null).optional(),

  street: Joi.string().trim().min(1).max(120).optional(),

  house_number: Joi.string().trim().max(10).allow("", null).optional(),

  postal_code: Joi.string().trim().max(10).allow("", null).optional(),

  is_default: Joi.boolean().optional(),
}).min(1);

const searchAddressValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  user_id: objectId.optional(),

  city: Joi.string().trim().optional(),

  is_default: Joi.boolean().optional(),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  sort: Joi.string()
    .valid("city_asc", "city_desc", "district_asc", "district_desc")
    .default("city_asc"),
});

module.exports = {
  createAddressValidationSchema,
  updateAddressValidationSchema,
  searchAddressValidationSchema,
};
