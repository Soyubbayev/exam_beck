
const { validate } = require("../validation/validate");
const express = require("express");
const router = express.Router();

const {
  createWarehouse,
  getWarehouses,
  searchWarehouse,
  getWarehouseById,
  updateWarehouseById,
  deleteWarehouseById,
} = require("../controllers/warehouse.controller");

const {
  createWarehouseValidation,
  updateWarehouseValidation,
  searchWarehouseValidation,
} = require("../validation/warehouseValidation");

/**
 * @swagger
 * tags:
 *   name: Warehouses
 *   description: Warehouse management
 */

/**
 * @swagger
 * /warehouses/createWarehouse:
 *   post:
 *     summary: Create a warehouse
 *     tags: [Warehouses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - city
 *             properties:
 *               name:
 *                 type: string
 *                 example: Asosiy ombor
 *               city:
 *                 type: string
 *                 example: Toshkent
 *               address:
 *                 type: string
 *                 example: Amir Temur ko'chasi 10
 *               phone_number:
 *                 type: string
 *                 example: "+998901234567"
 *     responses:
 *       201:
 *         description: Warehouse created
 *       400:
 *         description: Validation error
 */
router.post(
  "/createWarehouse",
  validate(createWarehouseValidation),
  createWarehouse
);

/**
 * @swagger
 * /warehouses/getWarehouses:
 *   get:
 *     summary: Get all warehouses
 *     tags: [Warehouses]
 *     responses:
 *       200:
 *         description: List of warehouses
 */
router.get("/getWarehouses", getWarehouses);

/**
 * @swagger
 * /warehouses/searchWarehouse:
 *   get:
 *     summary: Search warehouses
 *     tags: [Warehouses]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Search results
 */
router.get(
  "/searchWarehouse",
  validate(searchWarehouseValidation, "query"),
  searchWarehouse
);

/**
 * @swagger
 * /warehouses/getWarehouseById/{id}:
 *   get:
 *     summary: Get warehouse by ID
 *     tags: [Warehouses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Warehouse found
 *       404:
 *         description: Warehouse not found
 */
router.get("/getWarehouseById/:id", getWarehouseById);

/**
 * @swagger
 * /warehouses/updateWarehouseById/{id}:
 *   put:
 *     summary: Update warehouse
 *     tags: [Warehouses]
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
 *               name:
 *                 type: string
 *               city:
 *                 type: string
 *               address:
 *                 type: string
 *               phone_number:
 *                 type: string
 *     responses:
 *       200:
 *         description: Warehouse updated
 *       404:
 *         description: Warehouse not found
 */
router.put(
  "/updateWarehouseById/:id",
  validate(updateWarehouseValidation),
  updateWarehouseById
);

/**
 * @swagger
 * /warehouses/deleteWarehouseById/{id}:
 *   delete:
 *     summary: Delete warehouse
 *     tags: [Warehouses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Warehouse deleted
 *       404:
 *         description: Warehouse not found
 */
router.delete("/deleteWarehouseById/:id", deleteWarehouseById);

module.exports = { warehouses: router };
