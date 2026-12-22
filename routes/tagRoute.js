
const express = require("express");
const router = express.Router();

const {
  createTag,
  getTags,
  searchTag,
  getTagById,
  updateTagById,
  deleteTagById,
} = require("../controllers/tag.controller");

const {
  createTagValidation,
  updateTagValidation,
  searchTagValidation,
} = require("../validation/tagValidation");

const { validate } = require("../validation/validate");

/**
 * @swagger
 * tags:
 *   name: Tag
 *   description: Tag management
 */

/**
 * @swagger
 * /tags/createTag:
 *   post:
 *     summary: Create a tag
 *     tags: [Tag]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tag created successfully
 */
router.post(
  "/createTag",
  validate(createTagValidation),
  createTag
);

/**
 * @swagger
 * /tags/getTags:
 *   get:
 *     summary: Get all tags
 *     tags: [Tag]
 *     responses:
 *       200:
 *         description: Tags list
 */
router.get("/getTags", getTags);

/**
 * @swagger
 * /tags/searchTag:
 *   get:
 *     summary: Search tags
 *     tags: [Tag]
 *     parameters:
 *       - in: query
 *         name: search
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
  "/searchTag",
  validate(searchTagValidation, "query"),
  searchTag
);

/**
 * @swagger
 * /tags/getTagById/{id}:
 *   get:
 *     summary: Get tag by ID
 *     tags: [Tag]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tag found
 *       404:
 *         description: Tag not found
 */
router.get("/getTagById/:id", getTagById);

/**
 * @swagger
 * /tags/updateTagById/{id}:
 *   put:
 *     summary: Update tag
 *     tags: [Tag]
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
 *     responses:
 *       200:
 *         description: Tag updated successfully
 */
router.put(
  "/updateTagById/:id",
  validate(updateTagValidation),
  updateTagById
);

/**
 * @swagger
 * /tags/deleteTagById/{id}:
 *   delete:
 *     summary: Delete tag
 *     tags: [Tag]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tag deleted successfully
 */
router.delete("/deleteTagById/:id", deleteTagById);

module.exports = { tags: router };
