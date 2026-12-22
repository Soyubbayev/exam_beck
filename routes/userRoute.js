
const { Router } = require("express");
const users = Router();

const {
  postRegister,
  postLogin,
  getUsers,
  getUserById,
  deleteUser,
  updateUser,
  searchUser,
} = require("../controllers/user.controller");

const {
  registerValidationSchema,
  loginValidationSchema,
  updateUserValidationSchema,
  searchUserValidationSchema,
} = require("../validation/usersValidation");

const validateSchema = (schema, source = "body") => (req, res, next) => {
  const validationResult = schema.validate(req[source], {
    abortEarly: false,
    convert: true,
  });

  if (validationResult.error) {
    return res.status(400).json({
      success: false,
      message: validationResult.error.details.map(
        (detail) => detail.message
      ),
    });
  }

  if (source === "query") {
    req.validatedQuery = validationResult.value;
  } else {
    req.body = validationResult.value;
  }

  next();
};

/**
 * @swagger
 * tags:
 *   - name: Users
 *     description: Foydalanuvchilarni boshqarish API
 */

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Yangi foydalanuvchini ro'yxatdan o'tkazish
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - password
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Ali
 *               last_name:
 *                 type: string
 *                 example: Valiyev
 *               email:
 *                 type: string
 *                 example: ali@example.com
 *               password:
 *                 type: string
 *                 example: Ali12345!
 *               phone_number:
 *                 type: string
 *                 example: "+998901234567"
 *               birth_date:
 *                 type: string
 *                 format: date
 *                 example: "2000-05-15"
 *     responses:
 *       201:
 *         description: Foydalanuvchi yaratildi
 *       400:
 *         description: Validation xatosi
 *       409:
 *         description: Email mavjud
 */
users.post(
  "/register",
  validateSchema(registerValidationSchema),
  postRegister
);

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Foydalanuvchi tizimga kirishi
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ali@example.com
 *               password:
 *                 type: string
 *                 example: Ali12345!
 *     responses:
 *       200:
 *         description: Login muvaffaqiyatli
 *       401:
 *         description: Email yoki parol noto'g'ri
 */
users.post(
  "/login",
  validateSchema(loginValidationSchema),
  postLogin
);

/**
 * @swagger
 * /users/getUsers:
 *   get:
 *     summary: Barcha foydalanuvchilarni olish
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Foydalanuvchilar ro'yxati
 */
users.get("/getUsers", getUsers);

/**
 * @swagger
 * /users/searchUser:
 *   get:
 *     summary: Foydalanuvchilarni qidirish
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Ism, familiya, email yoki telefon bo'yicha qidirish
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           default: first_name_asc
 *     responses:
 *       200:
 *         description: Qidiruv natijalari
 *       400:
 *         description: Noto'g'ri qidiruv parametrlari
 */
users.get(
  "/searchUser",
  validateSchema(searchUserValidationSchema, "query"),
  searchUser
);

/**
 * @swagger
 * /users/getUserById/{id}:
 *   get:
 *     summary: Foydalanuvchini ID bo'yicha olish
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Foydalanuvchi topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Foydalanuvchi topilmadi
 */
users.get("/getUserById/:id", getUserById);

/**
 * @swagger
 * /users/updateUserById/{id}:
 *   put:
 *     summary: Foydalanuvchini yangilash
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               phone_number:
 *                 type: string
 *               birth_date:
 *                 type: string
 *                 format: date
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Foydalanuvchi yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Foydalanuvchi topilmadi
 */
users.put(
  "/updateUserById/:id",
  validateSchema(updateUserValidationSchema),
  updateUser
);

/**
 * @swagger
 * /users/deleteUserById/{id}:
 *   delete:
 *     summary: Foydalanuvchini o'chirish
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Foydalanuvchi o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Foydalanuvchi topilmadi
 */
users.delete("/deleteUserById/:id", deleteUser);

module.exports = { users };
