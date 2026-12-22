
const Joi = require("joi");

const brandValidationSchema = Joi.object({
  name: Joi.string().trim().min(1).max(80).required(),

  country: Joi.string()
    .trim()
    .max(60)
    .allow("", null)
    .optional(),

  website: Joi.string()
    .trim()
    .max(120)
    .pattern(/^https?:\/\/.+\..+/)
    .allow("", null)
    .optional(),
});

const updateBrandValidationSchema = Joi.object({
  name: Joi.string().trim().min(1).max(80).optional(),

  country: Joi.string()
    .trim()
    .max(60)
    .allow("", null)
    .optional(),

  website: Joi.string()
    .trim()
    .max(120)
    .pattern(/^https?:\/\/.+\..+/)
    .allow("", null)
    .optional(),
}).min(1);

const searchBrandValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  country: Joi.string().trim().optional(),

  sort: Joi.string()
    .valid(
      "name_asc",
      "name_desc",
      "country_asc",
      "country_desc"
    )
    .default("name_asc"),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  brandValidationSchema,
  updateBrandValidationSchema,
  searchBrandValidationSchema,
};
