
const { Router } = require("express");
const reviews = Router();

const {
  postReview,
  getReviews,
  getReviewById,
  updateReview,
  deleteReview,
  searchReview,
} = require("../controllers/review.controller");

const {
  createReviewValidationSchema,
  updateReviewValidationSchema,
  searchReviewValidationSchema,
} = require("../validation/reviewValidation");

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
 *   - name: Reviews
 *     description: Mahsulot sharhlari va baholarini boshqarish
 */

/**
 * @swagger
 * /reviews/createReview:
 *   post:
 *     summary: Yangi sharh yaratish
 *     tags: [Reviews]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - product_id
 *               - rating
 *             properties:
 *               user_id:
 *                 type: string
 *               product_id:
 *                 type: string
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Sharh yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: User yoki Product topilmadi
 */
reviews.post(
  "/createReview",
  validateSchema(createReviewValidationSchema),
  postReview
);

/**
 * @swagger
 * /reviews/getReviews:
 *   get:
 *     summary: Barcha sharhlarni olish
 *     tags: [Reviews]
 *     responses:
 *       200:
 *         description: Sharhlar ro'yxati
 */
reviews.get("/getReviews", getReviews);

/**
 * @swagger
 * /reviews/searchReview:
 *   get:
 *     summary: Sharhlarni qidirish va filtrlash
 *     tags: [Reviews]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Izoh matni bo'yicha qidirish
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: product_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: rating
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [rating_asc, rating_desc, created_at_asc, created_at_desc]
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
reviews.get(
  "/searchReview",
  validateSchema(searchReviewValidationSchema, "query"),
  searchReview
);

/**
 * @swagger
 * /reviews/getReviewById/{id}:
 *   get:
 *     summary: Sharhni ID orqali olish
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sharh topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Sharh topilmadi
 */
reviews.get("/getReviewById/:id", getReviewById);

/**
 * @swagger
 * /reviews/updateReviewById/{id}:
 *   put:
 *     summary: Sharhni yangilash
 *     tags: [Reviews]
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
 *               user_id:
 *                 type: string
 *               product_id:
 *                 type: string
 *               rating:
 *                 type: integer
 *               comment:
 *                 type: string
 *               created_at:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Sharh yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Sharh topilmadi
 */
reviews.put(
  "/updateReviewById/:id",
  validateSchema(updateReviewValidationSchema),
  updateReview
);

/**
 * @swagger
 * /reviews/deleteReviewById/{id}:
 *   delete:
 *     summary: Sharhni o'chirish
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sharh o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Sharh topilmadi
 */
reviews.delete("/deleteReviewById/:id", deleteReview);

module.exports = { reviews };
