const Joi = require("joi");

const passwordPattern =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,30}$/;

const registerValidationSchema = Joi.object({
  first_name: Joi.string().trim().min(1).max(50).required(),

  last_name: Joi.string().trim().min(1).max(50).required(),

  email: Joi.string().trim().email().max(120).lowercase().required(),

  password: Joi.string()
    .min(8)
    .max(30)
    .pattern(passwordPattern)
    .required(),

  phone_number: Joi.string().max(20).trim().optional(),

  birth_date: Joi.date().iso().max("now").optional(),
}).required();

const loginValidationSchema = Joi.object({
  email: Joi.string().trim().email().max(120).lowercase().required(),

  password: Joi.string().required(),
}).required();

const updateUserValidationSchema = Joi.object({
  first_name: Joi.string().trim().min(1).max(50).optional(),

  last_name: Joi.string().trim().min(1).max(50).optional(),

  email: Joi.string().trim().email().max(120).lowercase().optional(),

  phone_number: Joi.string().max(20).trim().allow(null, "").optional(),

  birth_date: Joi.date().iso().max("now").allow(null).optional(),

  password: Joi.string()
    .min(8)
    .max(30)
    .pattern(passwordPattern)
    .optional(),

  is_active: Joi.boolean().optional(),
})
  .min(1)
  .required();

const searchUserValidationSchema = Joi.object({
  search: Joi.string().trim().allow("").optional(),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  sort: Joi.string()
    .valid(
      "first_name_asc",
      "first_name_desc",
      "last_name_asc",
      "last_name_desc",
      "created_at_asc",
      "created_at_desc"
    )
    .default("first_name_asc"),
});

module.exports = {
  registerValidationSchema,
  loginValidationSchema,
  updateUserValidationSchema,
  searchUserValidationSchema,
};
