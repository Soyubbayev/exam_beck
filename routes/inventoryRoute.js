
const { validate } = require("../validation/validate");
const express = require("express");
const router = express.Router();

const {
  createInventory,
  getInventories,
  searchInventory,
  getInventoryById,
  updateInventoryById,
  deleteInventoryById,
} = require("../controllers/inventory.controller");

const {
  createInventoryValidation,
  updateInventoryValidation,
  searchInventoryValidation,
} = require("../validation/inventoryValidation");

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: Product inventory management
 */

/**
 * @swagger
 * /inventories/createInventory:
 *   post:
 *     summary: Create inventory
 *     tags: [Inventory]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - product_id
 *               - warehouse_id
 *               - quantity
 *             properties:
 *               product_id:
 *                 type: string
 *                 example: 6b29611ed19eac8633df1d9b
 *               warehouse_id:
 *                 type: string
 *                 example: 6b296bd6d6cc695ecc38ea6a
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *                 example: 100
 *     responses:
 *       201:
 *         description: Inventory created
 *       400:
 *         description: Validation error
 *       404:
 *         description: Product or warehouse not found
 *       409:
 *         description: Inventory already exists
 */
router.post(
  "/createInventory",
  validate(createInventoryValidation),
  createInventory
);

/**
 * @swagger
 * /inventories/getInventories:
 *   get:
 *     summary: Get all inventories
 *     tags: [Inventory]
 *     responses:
 *       200:
 *         description: Inventories list
 */
router.get("/getInventories", getInventories);

/**
 * @swagger
 * /inventories/searchInventory:
 *   get:
 *     summary: Search inventories
 *     tags: [Inventory]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: product_id
 *         schema:
 *           type: string
 *       - in: query
 *         name: warehouse_id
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
  "/searchInventory",
  validate(searchInventoryValidation, "query"),
  searchInventory
);

/**
 * @swagger
 * /inventories/getInventoryById/{id}:
 *   get:
 *     summary: Get inventory by ID
 *     tags: [Inventory]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Inventory found
 *       404:
 *         description: Inventory not found
 */
router.get("/getInventoryById/:id", getInventoryById);

/**
 * @swagger
 * /inventories/updateInventoryById/{id}:
 *   put:
 *     summary: Update inventory
 *     tags: [Inventory]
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
 *               warehouse_id:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Inventory updated
 *       404:
 *         description: Inventory not found
 */
router.put(
  "/updateInventoryById/:id",
  validate(updateInventoryValidation),
  updateInventoryById
);

/**
 * @swagger
 * /inventories/deleteInventoryById/{id}:
 *   delete:
 *     summary: Delete inventory
 *     tags: [Inventory]
 *     responses:
 *       200:
 *         description: Inventory deleted
 *       404:
 *         description: Inventory not found
 */
router.delete("/deleteInventoryById/:id", deleteInventoryById);

module.exports = { inventories: router };
