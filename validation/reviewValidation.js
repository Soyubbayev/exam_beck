
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createReviewValidationSchema = Joi.object({
  user_id: objectId.required(),

  product_id: objectId.required(),

  rating: Joi.number().integer().min(1).max(5).required(),

  comment: Joi.string().allow("", null).optional(),
});

const updateReviewValidationSchema = Joi.object({
  user_id: objectId.optional(),

  product_id: objectId.optional(),

  rating: Joi.number().integer().min(1).max(5).optional(),

  comment: Joi.string().allow("", null).optional(),

  created_at: Joi.date().iso().optional(),
}).min(1);

const searchReviewValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  user_id: objectId.optional(),

  product_id: objectId.optional(),

  rating: Joi.number().integer().min(1).max(5).optional(),

  sort: Joi.string()
    .valid(
      "rating_asc",
      "rating_desc",
      "created_at_asc",
      "created_at_desc"
    )
    .default("created_at_desc"),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createReviewValidationSchema,
  updateReviewValidationSchema,
  searchReviewValidationSchema,
};
