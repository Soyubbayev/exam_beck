const { Router } = require("express");
const categories = Router();

const {
  postCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  searchCategory,
} = require("../controllers/category.controller");

const {
  createCategoryValidationSchema,
  updateCategoryValidationSchema,
  searchCategoryValidationSchema,
} = require("../validation/categoryValidation");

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
 *   - name: Categories
 *     description: Mahsulot kategoriyalarini boshqarish
 */

/**
 * @swagger
 * /categories/createCategory:
 *   post:
 *     summary: Yangi kategoriya yaratish
 *     tags: [Categories]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - slug
 *             properties:
 *               parent_id:
 *                 type: string
 *                 nullable: true
 *               name:
 *                 type: string
 *                 example: Electronics
 *               slug:
 *                 type: string
 *                 example: electronics
 *     responses:
 *       201:
 *         description: Kategoriya yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Ota kategoriya topilmadi
 *       409:
 *         description: Slug mavjud
 */
categories.post(
  "/createCategory",
  validateSchema(createCategoryValidationSchema),
  postCategory
);

/**
 * @swagger
 * /categories/getCategories:
 *   get:
 *     summary: Barcha kategoriyalarni olish
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Kategoriyalar ro'yxati
 */
categories.get("/getCategories", getCategories);

/**
 * @swagger
 * /categories/searchCategory:
 *   get:
 *     summary: Kategoriyalarni qidirish va saralash
 *     tags: [Categories]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: parent_id
 *         schema:
 *           type: string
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
 *           enum: [name_asc, name_desc, slug_asc, slug_desc]
 *     responses:
 *       200:
 *         description: Qidiruv natijalari
 *       400:
 *         description: Noto'g'ri parametrlar
 */
categories.get(
  "/searchCategory",
  validateSchema(searchCategoryValidationSchema, "query"),
  searchCategory
);

/**
 * @swagger
 * /categories/getCategoryById/{id}:
 *   get:
 *     summary: Kategoriyani ID orqali olish
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Kategoriya topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Kategoriya topilmadi
 */
categories.get("/getCategoryById/:id", getCategoryById);

/**
 * @swagger
 * /categories/updateCategoryById/{id}:
 *   put:
 *     summary: Kategoriyani yangilash
 *     tags: [Categories]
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
 *               parent_id:
 *                 type: string
 *                 nullable: true
 *               name:
 *                 type: string
 *               slug:
 *                 type: string
 *     responses:
 *       200:
 *         description: Kategoriya yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Kategoriya topilmadi
 *       409:
 *         description: Slug mavjud
 */
categories.put(
  "/updateCategoryById/:id",
  validateSchema(updateCategoryValidationSchema),
  updateCategory
);

/**
 * @swagger
 * /categories/deleteCategoryById/{id}:
 *   delete:
 *     summary: Kategoriyani o'chirish
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Kategoriya o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Kategoriya topilmadi
 *       409:
 *         description: Kategoriyada bog'langan ma'lumotlar mavjud
 */
categories.delete("/deleteCategoryById/:id", deleteCategory);

module.exports = { categories };
