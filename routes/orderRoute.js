
const { Router } = require("express");
const orders = Router();

const {
  postOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  searchOrder,
} = require("../controllers/order.controller");

const {
  createOrderValidationSchema,
  updateOrderValidationSchema,
  searchOrderValidationSchema,
} = require("../validation/orderValidation");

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
 *   - name: Orders
 *     description: Buyurtmalarni boshqarish API
 */

/**
 * @swagger
 * /orders/createOrder:
 *   post:
 *     summary: Yangi buyurtma yaratish
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - address_id
 *               - status
 *               - total_amount
 *               - ordered_at
 *             properties:
 *               user_id:
 *                 type: string
 *               address_id:
 *                 type: string
 *               coupon_id:
 *                 type: string
 *                 nullable: true
 *               status:
 *                 type: string
 *                 example: pending
 *               total_amount:
 *                 type: number
 *                 example: 150000.50
 *               ordered_at:
 *                 type: string
 *                 format: date-time
 *               delivered_at:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *     responses:
 *       201:
 *         description: Buyurtma yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: User, Address yoki Coupon topilmadi
 */
orders.post(
  "/createOrder",
  validateSchema(createOrderValidationSchema),
  postOrder
);

/**
 * @swagger
 * /orders/getOrders:
 *   get:
 *     summary: Barcha buyurtmalarni olish
 *     tags: [Orders]
 *     responses:
 *       200:
 *         description: Buyurtmalar ro'yxati
 */
orders.get("/getOrders", getOrders);

/**
 * @swagger
 * /orders/searchOrder:
 *   get:
 *     summary: Buyurtmalarni qidirish va filtrlash
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Status yoki bog'langan ID bo'yicha qidirish
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: address_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: coupon_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: min_amount
 *         schema:
 *           type: number
 *       - in: query
 *         name: max_amount
 *         schema:
 *           type: number
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [ordered_at_asc, ordered_at_desc, total_amount_asc, total_amount_desc, status_asc, status_desc]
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
orders.get(
  "/searchOrder",
  validateSchema(searchOrderValidationSchema, "query"),
  searchOrder
);

/**
 * @swagger
 * /orders/getOrderById/{id}:
 *   get:
 *     summary: Buyurtmani ID orqali olish
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Buyurtma topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Buyurtma topilmadi
 */
orders.get("/getOrderById/:id", getOrderById);

/**
 * @swagger
 * /orders/updateOrderById/{id}:
 *   put:
 *     summary: Buyurtmani yangilash
 *     tags: [Orders]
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
 *               address_id:
 *                 type: string
 *               coupon_id:
 *                 type: string
 *                 nullable: true
 *               status:
 *                 type: string
 *               total_amount:
 *                 type: number
 *               ordered_at:
 *                 type: string
 *                 format: date-time
 *               delivered_at:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Buyurtma yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Buyurtma yoki bog'langan ma'lumot topilmadi
 */
orders.put(
  "/updateOrderById/:id",
  validateSchema(updateOrderValidationSchema),
  updateOrder
);

/**
 * @swagger
 * /orders/deleteOrderById/{id}:
 *   delete:
 *     summary: Buyurtmani o'chirish
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Buyurtma o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Buyurtma topilmadi
 *       409:
 *         description: Buyurtmada bog'langan yozuvlar mavjud
 */
orders.delete("/deleteOrderById/:id", deleteOrder);

module.exports = { orders };
