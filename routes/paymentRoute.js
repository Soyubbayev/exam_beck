
const { Router } = require("express");
const payments = Router();

const {
  postPayment,
  getPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
  searchPayment,
} = require("../controllers/payment.controller");

const {
  createPaymentValidationSchema,
  updatePaymentValidationSchema,
  searchPaymentValidationSchema,
} = require("../validation/paymentValidation");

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
 *   - name: Payments
 *     description: To'lovlarni boshqarish API
 */

/**
 * @swagger
 * /payments/createPayment:
 *   post:
 *     summary: Yangi to'lov yaratish
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_id
 *               - amount
 *               - method
 *             properties:
 *               order_id:
 *                 type: string
 *               amount:
 *                 type: number
 *                 example: 150000.50
 *               method:
 *                 type: string
 *                 example: card
 *               status:
 *                 type: string
 *                 nullable: true
 *                 example: completed
 *               transaction_code:
 *                 type: string
 *               paid_at:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: To'lov yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Buyurtma topilmadi
 */
payments.post(
  "/createPayment",
  validateSchema(createPaymentValidationSchema),
  postPayment
);

/**
 * @swagger
 * /payments/getPayments:
 *   get:
 *     summary: Barcha to'lovlarni olish
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: To'lovlar ro'yxati
 */
payments.get("/getPayments", getPayments);

/**
 * @swagger
 * /payments/searchPayment:
 *   get:
 *     summary: To'lovlarni qidirish va filtrlash
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Method, status yoki transaction_code bo'yicha qidirish
 *       - in: query
 *         name: order_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: method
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
 *           enum: [amount_asc, amount_desc, paid_at_asc, paid_at_desc, status_asc, status_desc]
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
payments.get(
  "/searchPayment",
  validateSchema(searchPaymentValidationSchema, "query"),
  searchPayment
);

/**
 * @swagger
 * /payments/getPaymentById/{id}:
 *   get:
 *     summary: To'lovni ID orqali olish
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: To'lov topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: To'lov topilmadi
 */
payments.get("/getPaymentById/:id", getPaymentById);

/**
 * @swagger
 * /payments/updatePaymentById/{id}:
 *   put:
 *     summary: To'lovni yangilash
 *     tags: [Payments]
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
 *               amount:
 *                 type: number
 *               method:
 *                 type: string
 *               status:
 *                 type: string
 *                 nullable: true
 *               transaction_code:
 *                 type: string
 *               paid_at:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: To'lov yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: To'lov yoki buyurtma topilmadi
 */
payments.put(
  "/updatePaymentById/:id",
  validateSchema(updatePaymentValidationSchema),
  updatePayment
);

/**
 * @swagger
 * /payments/deletePaymentById/{id}:
 *   delete:
 *     summary: To'lovni o'chirish
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: To'lov o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: To'lov topilmadi
 */
payments.delete("/deletePaymentById/:id", deletePayment);

module.exports = { payments };
