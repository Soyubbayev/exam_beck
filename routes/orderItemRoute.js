
const { Router } = require("express");
const orderItems = Router();

const {
  postOrderItem,
  getOrderItems,
  getOrderItemById,
  updateOrderItem,
  deleteOrderItem,
  searchOrderItem,
} = require("../controllers/orderItem.controller");

const {
  createOrderItemValidationSchema,
  updateOrderItemValidationSchema,
  searchOrderItemValidationSchema,
} = require("../validation/orderItemValidation");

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
 *   - name: OrderItems
 *     description: Buyurtma mahsulotlarini boshqarish API
 */

/**
 * @swagger
 * /order-items/createOrderItem:
 *   post:
 *     summary: Buyurtmaga mahsulot qo'shish
 *     tags: [OrderItems]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_id
 *               - product_id
 *               - quantity
 *               - unit_price
 *             properties:
 *               order_id:
 *                 type: string
 *               product_id:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 example: 2
 *               unit_price:
 *                 type: number
 *                 example: 150000.50
 *     responses:
 *       201:
 *         description: Order item yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Order yoki Product topilmadi
 */
orderItems.post(
  "/createOrderItem",
  validateSchema(createOrderItemValidationSchema),
  postOrderItem
);

/**
 * @swagger
 * /order-items/getOrderItems:
 *   get:
 *     summary: Barcha order itemlarni olish
 *     tags: [OrderItems]
 *     responses:
 *       200:
 *         description: Order itemlar ro'yxati
 */
orderItems.get("/getOrderItems", getOrderItems);

/**
 * @swagger
 * /order-items/searchOrderItem:
 *   get:
 *     summary: Order itemlarni qidirish va filtrlash
 *     tags: [OrderItems]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Order ID, Product ID yoki quantity bo'yicha qidirish
 *       - in: query
 *         name: order_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: product_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: min_quantity
 *         schema:
 *           type: integer
 *       - in: query
 *         name: max_quantity
 *         schema:
 *           type: integer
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
 *           enum: [quantity_asc, quantity_desc, unit_price_asc, unit_price_desc]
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
orderItems.get(
  "/searchOrderItem",
  validateSchema(searchOrderItemValidationSchema, "query"),
  searchOrderItem
);

/**
 * @swagger
 * /order-items/getOrderItemById/{id}:
 *   get:
 *     summary: Order itemni ID orqali olish
 *     tags: [OrderItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order item topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Order item topilmadi
 */
orderItems.get("/getOrderItemById/:id", getOrderItemById);

/**
 * @swagger
 * /order-items/updateOrderItemById/{id}:
 *   put:
 *     summary: Order itemni yangilash
 *     tags: [OrderItems]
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
 *               order_id:
 *                 type: string
 *               product_id:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               unit_price:
 *                 type: number
 *     responses:
 *       200:
 *         description: Order item yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Order item, Order yoki Product topilmadi
 */
orderItems.put(
  "/updateOrderItemById/:id",
  validateSchema(updateOrderItemValidationSchema),
  updateOrderItem
);

/**
 * @swagger
 * /order-items/deleteOrderItemById/{id}:
 *   delete:
 *     summary: Order itemni o'chirish
 *     tags: [OrderItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order item o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Order item topilmadi
 */
orderItems.delete("/deleteOrderItemById/:id", deleteOrderItem);

module.exports = { orderItems };

