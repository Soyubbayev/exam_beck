
const { Router } = require("express");
const coupons = Router();

const {
  createCoupon,
  getCoupons,
  searchCoupon,
  getCouponById,
  updateCoupon,
  deleteCoupon,
} = require("../controllers/coupon.controller");

const {
  createCouponValidationSchema,
  updateCouponValidationSchema,
  searchCouponValidationSchema,
} = require("../validation/couponValidation");

const validateSchema = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(
    req.method === "GET" ? req.query : req.body,
    {
      abortEarly: false,
      convert: true,
    }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details.map((detail) => detail.message),
    });
  }

  if (req.method === "GET") {
    req.query = value;
  } else {
    req.body = value;
  }

  next();
};

/**
 * @swagger
 * tags:
 *   name: Coupons
 *   description: Coupon management
 */

/**
 * @swagger
 * /coupons/createCoupon:
 *   post:
 *     summary: Create a coupon
 *     tags: [Coupons]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discount_percent
 *               - valid_from
 *               - valid_to
 *               - is_active
 *             properties:
 *               code:
 *                 type: string
 *                 example: SALE20
 *               discount_percent:
 *                 type: number
 *                 example: 20
 *               valid_from:
 *                 type: string
 *                 format: date-time
 *               valid_to:
 *                 type: string
 *                 format: date-time
 *               usage_limit:
 *                 type: integer
 *                 example: 100
 *               is_active:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Coupon created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Coupon code already exists
 */
coupons.post(
  "/createCoupon",
  validateSchema(createCouponValidationSchema),
  createCoupon
);

/**
 * @swagger
 * /coupons/getCoupons:
 *   get:
 *     summary: Get all coupons
 *     tags: [Coupons]
 *     responses:
 *       200:
 *         description: List of coupons
 */
coupons.get("/getCoupons", getCoupons);

/**
 * @swagger
 * /coupons/searchCoupon:
 *   get:
 *     summary: Search coupons
 *     tags: [Coupons]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: min_discount
 *         schema:
 *           type: number
 *       - in: query
 *         name: max_discount
 *         schema:
 *           type: number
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
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Search results
 *       400:
 *         description: Validation error
 */
coupons.get(
  "/searchCoupon",
  validateSchema(searchCouponValidationSchema),
  searchCoupon
);

/**
 * @swagger
 * /coupons/getCouponById/{id}:
 *   get:
 *     summary: Get coupon by ID
 *     tags: [Coupons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Coupon found
 *       404:
 *         description: Coupon not found
 */
coupons.get("/getCouponById/:id", getCouponById);

/**
 * @swagger
 * /coupons/updateCouponById/{id}:
 *   put:
 *     summary: Update coupon
 *     tags: [Coupons]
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
 *               code:
 *                 type: string
 *               discount_percent:
 *                 type: number
 *               valid_from:
 *                 type: string
 *                 format: date-time
 *               valid_to:
 *                 type: string
 *                 format: date-time
 *               usage_limit:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Coupon updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Coupon not found
 */
coupons.put(
  "/updateCouponById/:id",
  validateSchema(updateCouponValidationSchema),
  updateCoupon
);

/**
 * @swagger
 * /coupons/deleteCouponById/{id}:
 *   delete:
 *     summary: Delete coupon
 *     tags: [Coupons]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Coupon deleted
 *       400:
 *         description: Coupon is linked to an order
 *       404:
 *         description: Coupon not found
 */
coupons.delete("/deleteCouponById/:id", deleteCoupon);

module.exports = { coupons };
