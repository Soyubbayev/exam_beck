
const { Router } = require("express");
const brands = Router();

const {
  postBrand,
  getBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  searchBrand,
} = require("../controllers/brand.controller");

const {
  brandValidationSchema,
  updateBrandValidationSchema,
  searchBrandValidationSchema,
} = require("../validation/brandValidation");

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
 *   - name: Brands
 *     description: Brendlarni boshqarish API
 */

/**
 * @swagger
 * /brands/createBrand:
 *   post:
 *     summary: Yangi brend yaratish
 *     tags: [Brands]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Samsung
 *               country:
 *                 type: string
 *                 example: South Korea
 *               website:
 *                 type: string
 *                 example: https://www.samsung.com
 *     responses:
 *       201:
 *         description: Brend yaratildi
 *       400:
 *         description: Validation xatosi
 */
brands.post(
  "/createBrand",
  validateSchema(brandValidationSchema),
  postBrand
);

/**
 * @swagger
 * /brands/getBrands:
 *   get:
 *     summary: Barcha brendlarni olish
 *     tags: [Brands]
 *     responses:
 *       200:
 *         description: Brendlar ro'yxati
 */
brands.get("/getBrands", getBrands);

/**
 * @swagger
 * /brands/searchBrand:
 *   get:
 *     summary: Brendlarni qidirish va filtrlash
 *     tags: [Brands]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Brend nomi, mamlakati yoki sayti bo'yicha qidirish
 *       - in: query
 *         name: country
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [name_asc, name_desc, country_asc, country_desc]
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
 *     responses:
 *       200:
 *         description: Qidiruv natijalari
 *       400:
 *         description: Noto'g'ri parametrlar
 */
brands.get(
  "/searchBrand",
  validateSchema(searchBrandValidationSchema, "query"),
  searchBrand
);

/**
 * @swagger
 * /brands/getBrandById/{id}:
 *   get:
 *     summary: Brendni ID orqali olish
 *     tags: [Brands]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Brend topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Brend topilmadi
 */
brands.get("/getBrandById/:id", getBrandById);

/**
 * @swagger
 * /brands/updateBrandById/{id}:
 *   put:
 *     summary: Brendni yangilash
 *     tags: [Brands]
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
 *               name:
 *                 type: string
 *               country:
 *                 type: string
 *               website:
 *                 type: string
 *     responses:
 *       200:
 *         description: Brend yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Brend topilmadi
 */
brands.put(
  "/updateBrandById/:id",
  validateSchema(updateBrandValidationSchema),
  updateBrand
);

/**
 * @swagger
 * /brands/deleteBrandById/{id}:
 *   delete:
 *     summary: Brendni o'chirish
 *     tags: [Brands]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Brend o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Brend topilmadi
 *       409:
 *         description: Brend mahsulotlarga bog'langan
 */
brands.delete("/deleteBrandById/:id", deleteBrand);

module.exports = { brands };
