
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createCategoryValidationSchema = Joi.object({
  parent_id: objectId.allow(null).optional(),

  name: Joi.string().trim().min(1).max(80).required(),

  slug: Joi.string()
    .trim()
    .lowercase()
    .min(1)
    .max(80)
    .required(),
});

const updateCategoryValidationSchema = Joi.object({
  parent_id: objectId.allow(null).optional(),

  name: Joi.string().trim().min(1).max(80).optional(),

  slug: Joi.string()
    .trim()
    .lowercase()
    .min(1)
    .max(80)
    .optional(),
}).min(1);

const searchCategoryValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  parent_id: objectId.allow(null).optional(),

  sort: Joi.string()
    .valid("name_asc", "name_desc", "slug_asc", "slug_desc")
    .default("name_asc"),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createCategoryValidationSchema,
  updateCategoryValidationSchema,
  searchCategoryValidationSchema,
};
