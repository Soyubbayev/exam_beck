
const { Router } = require("express");
const cartItems = Router();

const {
  postCartItem,
  getCartItems,
  getCartItemById,
  updateCartItem,
  deleteCartItem,
  searchCartItem,
} = require("../controllers/cartItem.controller");

const {
  createCartItemValidationSchema,
  updateCartItemValidationSchema,
  searchCartItemValidationSchema,
} = require("../validation/cartItemValidation");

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
 *   - name: CartItems
 *     description: Savatdagi mahsulotlarni boshqarish
 */

/**
 * @swagger
 * /cart-items/createCartItem:
 *   post:
 *     summary: Savatga mahsulot qo'shish
 *     tags: [CartItems]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - product_id
 *               - quantity
 *               - added_at
 *             properties:
 *               user_id:
 *                 type: string
 *               product_id:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 example: 2
 *               added_at:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Savatga mahsulot qo'shildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: User yoki Product topilmadi
 */
cartItems.post(
  "/createCartItem",
  validateSchema(createCartItemValidationSchema),
  postCartItem
);

/**
 * @swagger
 * /cart-items/getCartItems:
 *   get:
 *     summary: Barcha savat yozuvlarini olish
 *     tags: [CartItems]
 *     responses:
 *       200:
 *         description: Savat yozuvlari ro'yxati
 */
cartItems.get("/getCartItems", getCartItems);

/**
 * @swagger
 * /cart-items/searchCartItem:
 *   get:
 *     summary: Savat yozuvlarini qidirish va filtrlash
 *     tags: [CartItems]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: User, Product ID, nom, email yoki quantity bo'yicha qidirish
 *       - in: query
 *         name: user_id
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
 *         name: added_from
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: added_to
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [quantity_asc, quantity_desc, added_at_asc, added_at_desc]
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
cartItems.get(
  "/searchCartItem",
  validateSchema(searchCartItemValidationSchema, "query"),
  searchCartItem
);

/**
 * @swagger
 * /cart-items/getCartItemById/{id}:
 *   get:
 *     summary: Savat yozuvini ID orqali olish
 *     tags: [CartItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Savat yozuvi topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Savat yozuvi topilmadi
 */
cartItems.get("/getCartItemById/:id", getCartItemById);

/**
 * @swagger
 * /cart-items/updateCartItemById/{id}:
 *   put:
 *     summary: Savat yozuvini yangilash
 *     tags: [CartItems]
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
 *               quantity:
 *                 type: integer
 *               added_at:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Savat yozuvi yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Savat yozuvi, User yoki Product topilmadi
 */
cartItems.put(
  "/updateCartItemById/:id",
  validateSchema(updateCartItemValidationSchema),
  updateCartItem
);

/**
 * @swagger
 * /cart-items/deleteCartItemById/{id}:
 *   delete:
 *     summary: Savat yozuvini o'chirish
 *     tags: [CartItems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Savat yozuvi o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Savat yozuvi topilmadi
 */
cartItems.delete("/deleteCartItemById/:id", deleteCartItem);

module.exports = { cartItems };
