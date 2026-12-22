
const mongoose = require("mongoose");
const { ProductTag } = require("../model/productTagSchema");
const { Product } = require("../model/productSchema");
const { Tag } = require("../model/tagSchema");

// CREATE
const createProductTag = async (req, res) => {
  try {
    const { product_id, tag_id } = req.body;

    if (!mongoose.Types.ObjectId.isValid(product_id) ||
        !mongoose.Types.ObjectId.isValid(tag_id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product_id or tag_id",
      });
    }

    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const tag = await Tag.findById(tag_id);
    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    const existing = await ProductTag.findOne({ product_id, tag_id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This tag is already linked to this product",
      });
    }

    const productTag = await ProductTag.create({ product_id, tag_id });

    return res.status(201).json({
      success: true,
      message: "Product tag created successfully",
      data: productTag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL
const getProductTags = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const productTags = await ProductTag.find()
      .populate("product_id")
      .populate("tag_id")
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await ProductTag.countDocuments();

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: productTags,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// SEARCH
const searchProductTag = async (req, res) => {
  try {
    const { product_id, tag_id } = req.query;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const filter = {};

    if (product_id) filter.product_id = product_id;
    if (tag_id) filter.tag_id = tag_id;

    const productTags = await ProductTag.find(filter)
      .populate("product_id")
      .populate("tag_id")
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await ProductTag.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: productTags,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET BY ID
const getProductTagById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ProductTag ID",
      });
    }

    const productTag = await ProductTag.findById(id)
      .populate("product_id")
      .populate("tag_id");

    if (!productTag) {
      return res.status(404).json({
        success: false,
        message: "ProductTag not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: productTag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE
const updateProductTagById = async (req, res) => {
  try {
    const { id } = req.params;
    const { product_id, tag_id } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ProductTag ID",
      });
    }

    const productTag = await ProductTag.findById(id);

    if (!productTag) {
      return res.status(404).json({
        success: false,
        message: "ProductTag not found",
      });
    }

    const newProductId = product_id || productTag.product_id.toString();
    const newTagId = tag_id || productTag.tag_id.toString();

    if (!mongoose.Types.ObjectId.isValid(newProductId) ||
        !mongoose.Types.ObjectId.isValid(newTagId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product_id or tag_id",
      });
    }

    const product = await Product.findById(newProductId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const tag = await Tag.findById(newTagId);
    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    const duplicate = await ProductTag.findOne({
      _id: { $ne: id },
      product_id: newProductId,
      tag_id: newTagId,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This tag is already linked to this product",
      });
    }

    productTag.product_id = newProductId;
    productTag.tag_id = newTagId;

    await productTag.save();

    return res.status(200).json({
      success: true,
      message: "ProductTag updated successfully",
      data: productTag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE
const deleteProductTagById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ProductTag ID",
      });
    }

    const productTag = await ProductTag.findByIdAndDelete(id);

    if (!productTag) {
      return res.status(404).json({
        success: false,
        message: "ProductTag not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "ProductTag deleted successfully",
      data: productTag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProductTag,
  getProductTags,
  searchProductTag,
  getProductTagById,
  updateProductTagById,
  deleteProductTagById,
};
