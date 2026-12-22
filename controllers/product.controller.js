
const mongoose = require("mongoose");
const { Product } = require("../model/productSchema");
const { Category } = require("../model/categorySchema");
const { Brand } = require("../model/brandSchema");

const postProduct = async (req, res) => {
  try {
    const {
      category_id,
      brand_id,
      name,
      description,
      price,
      discount_percent,
      is_active,
    } = req.body;

    const category = await Category.findById(category_id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (brand_id) {
      const brand = await Brand.findById(brand_id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: "Brand not found",
        });
      }
    }

    const newProduct = new Product({
      category_id,
      brand_id: brand_id || null,
      name,
      description,
      price: mongoose.Types.Decimal128.fromString(String(price)),
      discount_percent,
      is_active,
    });

    await newProduct.save();

    await newProduct.populate([
      { path: "category_id", select: "name slug" },
      { path: "brand_id", select: "name country website" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: newProduct,
    });
  } catch (error) {
    console.error("Product creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating product",
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await Product.find({})
      .populate("category_id", "name slug")
      .populate("brand_id", "name country website")
      .sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve products",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id)
      .populate("category_id", "name slug")
      .populate("brand_id", "name country website");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve product",
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const allowedFields = [
      "category_id",
      "brand_id",
      "name",
      "description",
      "price",
      "discount_percent",
      "is_active",
    ];

    const updates = Object.keys(req.body);

    if (
      updates.length === 0 ||
      updates.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty update fields",
      });
    }

    if (req.body.category_id !== undefined) {
      const category = await Category.findById(req.body.category_id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      product.category_id = req.body.category_id;
    }

    if (req.body.brand_id !== undefined) {
      if (req.body.brand_id === null) {
        product.brand_id = null;
      } else {
        const brand = await Brand.findById(req.body.brand_id);

        if (!brand) {
          return res.status(404).json({
            success: false,
            message: "Brand not found",
          });
        }

        product.brand_id = req.body.brand_id;
      }
    }

    if (req.body.name !== undefined) {
      product.name = req.body.name;
    }

    if (req.body.description !== undefined) {
      product.description = req.body.description;
    }

    if (req.body.price !== undefined) {
      product.price = mongoose.Types.Decimal128.fromString(
        String(req.body.price)
      );
    }

    if (req.body.discount_percent !== undefined) {
      product.discount_percent = req.body.discount_percent;
    }

    if (req.body.is_active !== undefined) {
      product.is_active = req.body.is_active;
    }

    await product.save();

    await product.populate([
      { path: "category_id", select: "name slug" },
      { path: "brand_id", select: "name country website" },
    ]);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    console.error("Product update error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const relatedCollections = [
      "reviews",
      "order_items",
      "cart_items",
      "inventories",
      "product_tags",
    ];

    const relatedRecords = await Promise.all(
      relatedCollections.map((collectionName) =>
        mongoose.connection
          .collection(collectionName)
          .findOne({ product_id: product._id })
      )
    );

    if (relatedRecords.some((record) => record !== null)) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete product because it is linked to other records",
      });
    }

    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Product deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchProduct = async (req, res) => {
  try {
    const {
      search = "",
      category_id,
      brand_id,
      is_active,
      min_price,
      max_price,
      sort = "created_at_desc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      created_at_asc: { created_at: 1 },
      created_at_desc: { created_at: -1 },
    };

    const filter = {};

    if (category_id) {
      filter.category_id = category_id;
    }

    if (brand_id) {
      filter.brand_id = brand_id;
    }

    if (is_active !== undefined) {
      filter.is_active = is_active;
    }

    if (min_price !== undefined || max_price !== undefined) {
      filter.price = {};

      if (min_price !== undefined) {
        filter.price.$gte = mongoose.Types.Decimal128.fromString(
          String(min_price)
        );
      }

      if (max_price !== undefined) {
        filter.price.$lte = mongoose.Types.Decimal128.fromString(
          String(max_price)
        );
      }
    }

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
      ];
    }

    const totalCount = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate("category_id", "name slug")
      .populate("brand_id", "name country website")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: products.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: products,
    });
  } catch (error) {
    console.error("Product search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search products",
    });
  }
};

module.exports = {
  postProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProduct,
};
