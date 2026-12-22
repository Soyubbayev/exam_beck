
const Joi = require("joi");

const createTagValidation = Joi.object({
  name: Joi.string().trim().min(1).max(50).required(),
});

const updateTagValidation = Joi.object({
  name: Joi.string().trim().min(1).max(50),
}).min(1);

const searchTagValidation = Joi.object({
  search: Joi.string().trim().allow(""),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createTagValidation,
  updateTagValidation,
  searchTagValidation,
};
