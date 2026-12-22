
const mongoose = require("mongoose");
const { CartItem } = require("../model/cartItemSchema");
const { User } = require("../model/userSchema");
const { Product } = require("../model/productSchema");

const postCartItem = async (req, res) => {
  try {
    const { user_id, product_id, quantity, added_at } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const product = await Product.findById(product_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const newCartItem = new CartItem({
      user_id,
      product_id,
      quantity,
      added_at,
    });

    await newCartItem.save();

    await newCartItem.populate([
      { path: "user_id", select: "first_name last_name email" },
      { path: "product_id", select: "name price" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Cart item created successfully",
      data: newCartItem,
    });
  } catch (error) {
    console.error("Cart item creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating cart item",
    });
  }
};

const getCartItems = async (req, res) => {
  try {
    const cartItems = await CartItem.find({})
      .populate("user_id", "first_name last_name email")
      .populate("product_id", "name price")
      .sort({ added_at: -1 });

    return res.status(200).json({
      success: true,
      count: cartItems.length,
      data: cartItems,
    });
  } catch (error) {
    console.error("Get cart items error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve cart items",
    });
  }
};

const getCartItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const cartItem = await CartItem.findById(id)
      .populate("user_id", "first_name last_name email")
      .populate("product_id", "name price");

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: cartItem,
    });
  } catch (error) {
    console.error("Get cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve cart item",
    });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const cartItem = await CartItem.findById(id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const allowedFields = [
      "user_id",
      "product_id",
      "quantity",
      "added_at",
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

    if (req.body.user_id !== undefined) {
      const user = await User.findById(req.body.user_id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      cartItem.user_id = req.body.user_id;
    }

    if (req.body.product_id !== undefined) {
      const product = await Product.findById(req.body.product_id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      cartItem.product_id = req.body.product_id;
    }

    if (req.body.quantity !== undefined) {
      cartItem.quantity = req.body.quantity;
    }

    if (req.body.added_at !== undefined) {
      cartItem.added_at = req.body.added_at;
    }

    await cartItem.save();

    await cartItem.populate([
      { path: "user_id", select: "first_name last_name email" },
      { path: "product_id", select: "name price" },
    ]);

    return res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      data: cartItem,
    });
  } catch (error) {
    console.error("Cart item update error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update cart item",
    });
  }
};

const deleteCartItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const deletedCartItem = await CartItem.findByIdAndDelete(id);

    if (!deletedCartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cart item deleted successfully",
    });
  } catch (error) {
    console.error("Cart item deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete cart item",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchCartItem = async (req, res) => {
  try {
    const {
      search = "",
      user_id,
      product_id,
      min_quantity,
      max_quantity,
      added_from,
      added_to,
      sort = "added_at_desc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      quantity_asc: { quantity: 1 },
      quantity_desc: { quantity: -1 },
      added_at_asc: { added_at: 1 },
      added_at_desc: { added_at: -1 },
    };

    const filter = {};

    if (user_id) {
      filter.user_id = user_id;
    }

    if (product_id) {
      filter.product_id = product_id;
    }

    if (min_quantity !== undefined || max_quantity !== undefined) {
      filter.quantity = {};

      if (min_quantity !== undefined) {
        filter.quantity.$gte = Number(min_quantity);
      }

      if (max_quantity !== undefined) {
        filter.quantity.$lte = Number(max_quantity);
      }
    }

    if (added_from !== undefined || added_to !== undefined) {
      filter.added_at = {};

      if (added_from !== undefined) {
        filter.added_at.$gte = new Date(added_from);
      }

      if (added_to !== undefined) {
        filter.added_at.$lte = new Date(added_to);
      }
    }

    if (search.trim()) {
      const searchValue = search.trim();
      const searchRegex = {
        $regex: escapeRegex(searchValue),
        $options: "i",
      };

      const searchConditions = [];

      const [matchingUsers, matchingProducts] = await Promise.all([
        User.find({
          $or: [
            { first_name: searchRegex },
            { last_name: searchRegex },
            { email: searchRegex },
          ],
        }).select("_id"),

        Product.find({
          $or: [
            { name: searchRegex },
            { description: searchRegex },
          ],
        }).select("_id"),
      ]);

      if (mongoose.isValidObjectId(searchValue)) {
        const searchId = new mongoose.Types.ObjectId(searchValue);

        searchConditions.push(
          { user_id: searchId },
          { product_id: searchId }
        );
      }

      if (/^\d+$/.test(searchValue)) {
        searchConditions.push({
          quantity: Number(searchValue),
        });
      }

      if (matchingUsers.length > 0) {
        searchConditions.push({
          user_id: { $in: matchingUsers.map((user) => user._id) },
        });
      }

      if (matchingProducts.length > 0) {
        searchConditions.push({
          product_id: {
            $in: matchingProducts.map((product) => product._id),
          },
        });
      }

      if (searchConditions.length === 0) {
        return res.status(200).json({
          success: true,
          count: 0,
          totalCount: 0,
          currentPage,
          totalPages: 0,
          limit: perPage,
          data: [],
        });
      }

      filter.$or = searchConditions;
    }

    const totalCount = await CartItem.countDocuments(filter);

    const cartItems = await CartItem.find(filter)
      .populate("user_id", "first_name last_name email")
      .populate("product_id", "name price")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: cartItems.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: cartItems,
    });
  } catch (error) {
    console.error("Cart item search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search cart items",
    });
  }
};

module.exports = {
  postCartItem,
  getCartItems,
  getCartItemById,
  updateCartItem,
  deleteCartItem,
  searchCartItem,
};
