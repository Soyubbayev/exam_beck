
const { Router } = require("express");
const products = Router();

const {
  postProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProduct,
} = require("../controllers/product.controller");

const {
  createProductValidationSchema,
  updateProductValidationSchema,
  searchProductValidationSchema,
} = require("../validation/productValidation");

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
 *   - name: Products
 *     description: Mahsulotlarni boshqarish API
 */

/**
 * @swagger
 * /products/createProduct:
 *   post:
 *     summary: Yangi mahsulot yaratish
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category_id
 *               - name
 *               - price
 *               - discount_percent
 *               - is_active
 *             properties:
 *               category_id:
 *                 type: string
 *               brand_id:
 *                 type: string
 *                 nullable: true
 *               name:
 *                 type: string
 *                 example: Samsung Galaxy S25
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *                 example: 1250.50
 *               discount_percent:
 *                 type: integer
 *                 example: 10
 *               is_active:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Mahsulot yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Category yoki Brand topilmadi
 */
products.post(
  "/createProduct",
  validateSchema(createProductValidationSchema),
  postProduct
);

/**
 * @swagger
 * /products/getProducts:
 *   get:
 *     summary: Barcha mahsulotlarni olish
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Mahsulotlar ro'yxati
 */
products.get("/getProducts", getProducts);

/**
 * @swagger
 * /products/searchProduct:
 *   get:
 *     summary: Mahsulotlarni qidirish, filtrlash va saralash
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Mahsulot nomi yoki tavsifi bo'yicha qidirish
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: brand_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: min_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: max_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [name_asc, name_desc, price_asc, price_desc, created_at_asc, created_at_desc]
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
 *         description: Noto'g'ri qidiruv parametrlari
 */
products.get(
  "/searchProduct",
  validateSchema(searchProductValidationSchema, "query"),
  searchProduct
);

/**
 * @swagger
 * /products/getProductById/{id}:
 *   get:
 *     summary: Mahsulotni ID orqali olish
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mahsulot topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Mahsulot topilmadi
 */
products.get("/getProductById/:id", getProductById);

/**
 * @swagger
 * /products/updateProductById/{id}:
 *   put:
 *     summary: Mahsulotni yangilash
 *     tags: [Products]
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
 *               category_id:
 *                 type: string
 *               brand_id:
 *                 type: string
 *                 nullable: true
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               discount_percent:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Mahsulot yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Mahsulot, Category yoki Brand topilmadi
 */
products.put(
  "/updateProductById/:id",
  validateSchema(updateProductValidationSchema),
  updateProduct
);

/**
 * @swagger
 * /products/deleteProductById/{id}:
 *   delete:
 *     summary: Mahsulotni o'chirish
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Mahsulot o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Mahsulot topilmadi
 *       409:
 *         description: Mahsulot boshqa yozuvlarga bog'langan
 */
products.delete("/deleteProductById/:id", deleteProduct);

module.exports = { products };
