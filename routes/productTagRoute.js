
const express = require("express");
const router = express.Router();

const {
  createProductTag,
  getProductTags,
  searchProductTag,
  getProductTagById,
  updateProductTagById,
  deleteProductTagById,
} = require("../controllers/productTag.controller");

const {
  createProductTagValidation,
  updateProductTagValidation,
  searchProductTagValidation,
} = require("../validation/productTagValidation");

const { validate } = require("../validation/validate");

/**
 * @swagger
 * tags:
 *   name: ProductTags
 *   description: Product and Tag relationship management
 */

/**
 * @swagger
 * /product-tags/createProductTag:
 *   post:
 *     summary: Create product tag
 *     tags: [ProductTags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - product_id
 *               - tag_id
 *             properties:
 *               product_id:
 *                 type: string
 *               tag_id:
 *                 type: string
 *     responses:
 *       201:
 *         description: ProductTag created
 */
router.post(
  "/createProductTag",
  validate(createProductTagValidation),
  createProductTag
);

/**
 * @swagger
 * /product-tags/getProductTags:
 *   get:
 *     summary: Get all product tags
 *     tags: [ProductTags]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: ProductTag list
 */
router.get("/getProductTags", getProductTags);

/**
 * @swagger
 * /product-tags/searchProductTag:
 *   get:
 *     summary: Search product tags
 *     tags: [ProductTags]
 *     parameters:
 *       - in: query
 *         name: product_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: tag_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Search results
 */
router.get(
  "/searchProductTag",
  validate(searchProductTagValidation, "query"),
  searchProductTag
);

/**
 * @swagger
 * /product-tags/getProductTagById/{id}:
 *   get:
 *     summary: Get product tag by ID
 *     tags: [ProductTags]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: ProductTag found
 *       404:
 *         description: ProductTag not found
 */
router.get("/getProductTagById/:id", getProductTagById);

/**
 * @swagger
 * /product-tags/updateProductTagById/{id}:
 *   put:
 *     summary: Update product tag
 *     tags: [ProductTags]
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
 *               product_id:
 *                 type: string
 *               tag_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: ProductTag updated
 */
router.put(
  "/updateProductTagById/:id",
  validate(updateProductTagValidation),
  updateProductTagById
);

/**
 * @swagger
 * /product-tags/deleteProductTagById/{id}:
 *   delete:
 *     summary: Delete product tag
 *     tags: [ProductTags]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: ProductTag deleted
 *       404:
 *         description: ProductTag not found
 */
router.delete("/deleteProductTagById/:id", deleteProductTagById);

module.exports = { productTags: router };
