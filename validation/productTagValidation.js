
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createProductTagValidation = Joi.object({
  product_id: objectId.required(),
  tag_id: objectId.required(),
});

const updateProductTagValidation = Joi.object({
  product_id: objectId,
  tag_id: objectId,
}).min(1);

const searchProductTagValidation = Joi.object({
  product_id: objectId,
  tag_id: objectId,
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createProductTagValidation,
  updateProductTagValidation,
  searchProductTagValidation,
};
