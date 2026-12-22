
const { Router } = require("express");
const addresses = Router();

const {
  postAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  searchAddress,
} = require("../controllers/address.controller");

const {
  createAddressValidationSchema,
  updateAddressValidationSchema,
  searchAddressValidationSchema,
} = require("../validation/addressValidation");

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
 *   - name: Addresses
 *     description: Foydalanuvchi manzillarini boshqarish
 */

/**
 * @swagger
 * /addresses/createAddress:
 *   post:
 *     summary: Yangi manzil yaratish
 *     tags: [Addresses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - city
 *               - street
 *               - is_default
 *             properties:
 *               user_id:
 *                 type: string
 *               city:
 *                 type: string
 *               district:
 *                 type: string
 *               street:
 *                 type: string
 *               house_number:
 *                 type: string
 *               postal_code:
 *                 type: string
 *               is_default:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Manzil yaratildi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: User topilmadi
 */
addresses.post(
  "/createAddress",
  validateSchema(createAddressValidationSchema),
  postAddress
);

/**
 * @swagger
 * /addresses/getAddresses:
 *   get:
 *     summary: Barcha manzillarni olish
 *     tags: [Addresses]
 *     responses:
 *       200:
 *         description: Manzillar ro'yxati
 */
addresses.get("/getAddresses", getAddresses);

/**
 * @swagger
 * /addresses/searchAddress:
 *   get:
 *     summary: Manzillarni qidirish va filtrlash
 *     tags: [Addresses]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: is_default
 *         schema:
 *           type: boolean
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
 *           enum: [city_asc, city_desc, district_asc, district_desc]
 *     responses:
 *       200:
 *         description: Qidiruv natijalari
 *       400:
 *         description: Noto'g'ri parametrlar
 */
addresses.get(
  "/searchAddress",
  validateSchema(searchAddressValidationSchema, "query"),
  searchAddress
);

/**
 * @swagger
 * /addresses/getAddressById/{id}:
 *   get:
 *     summary: Manzilni ID orqali olish
 *     tags: [Addresses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Manzil topildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Manzil topilmadi
 */
addresses.get("/getAddressById/:id", getAddressById);

/**
 * @swagger
 * /addresses/updateAddressById/{id}:
 *   put:
 *     summary: Manzilni yangilash
 *     tags: [Addresses]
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
 *               city:
 *                 type: string
 *               district:
 *                 type: string
 *               street:
 *                 type: string
 *               house_number:
 *                 type: string
 *               postal_code:
 *                 type: string
 *               is_default:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Manzil yangilandi
 *       400:
 *         description: Validation xatosi
 *       404:
 *         description: Manzil topilmadi
 */
addresses.put(
  "/updateAddressById/:id",
  validateSchema(updateAddressValidationSchema),
  updateAddress
);

/**
 * @swagger
 * /addresses/deleteAddressById/{id}:
 *   delete:
 *     summary: Manzilni o'chirish
 *     tags: [Addresses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Manzil o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Manzil topilmadi
 */
addresses.delete("/deleteAddressById/:id", deleteAddress);

module.exports = { addresses };
