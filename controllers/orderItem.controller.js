
const mongoose = require("mongoose");
const { OrderItem } = require("../model/orderItemSchema");
const { Order } = require("../model/orderSchema");
const { Product } = require("../model/productSchema");

const postOrderItem = async (req, res) => {
  try {
    const { order_id, product_id, quantity, unit_price } = req.body;

    const order = await Order.findById(order_id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const product = await Product.findById(product_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const newOrderItem = new OrderItem({
      order_id,
      product_id,
      quantity,
      unit_price: mongoose.Types.Decimal128.fromString(
        String(unit_price)
      ),
    });

    await newOrderItem.save();

    await newOrderItem.populate([
      { path: "order_id" },
      { path: "product_id", select: "name price" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Order item created successfully",
      data: newOrderItem,
    });
  } catch (error) {
    console.error("Order item creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating order item",
    });
  }
};

const getOrderItems = async (req, res) => {
  try {
    const orderItems = await OrderItem.find({})
      .populate("order_id")
      .populate("product_id", "name price")
      .sort({ _id: -1 });

    return res.status(200).json({
      success: true,
      count: orderItems.length,
      data: orderItems,
    });
  } catch (error) {
    console.error("Get order items error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve order items",
    });
  }
};

const getOrderItemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order item ID",
      });
    }

    const orderItem = await OrderItem.findById(id)
      .populate("order_id")
      .populate("product_id", "name price");

    if (!orderItem) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: orderItem,
    });
  } catch (error) {
    console.error("Get order item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve order item",
    });
  }
};

const updateOrderItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order item ID",
      });
    }

    const orderItem = await OrderItem.findById(id);

    if (!orderItem) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    const allowedFields = [
      "order_id",
      "product_id",
      "quantity",
      "unit_price",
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

    if (req.body.order_id !== undefined) {
      const order = await Order.findById(req.body.order_id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      orderItem.order_id = req.body.order_id;
    }

    if (req.body.product_id !== undefined) {
      const product = await Product.findById(req.body.product_id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      orderItem.product_id = req.body.product_id;
    }

    if (req.body.quantity !== undefined) {
      orderItem.quantity = req.body.quantity;
    }

    if (req.body.unit_price !== undefined) {
      orderItem.unit_price = mongoose.Types.Decimal128.fromString(
        String(req.body.unit_price)
      );
    }

    await orderItem.save();

    await orderItem.populate([
      { path: "order_id" },
      { path: "product_id", select: "name price" },
    ]);

    return res.status(200).json({
      success: true,
      message: "Order item updated successfully",
      data: orderItem,
    });
  } catch (error) {
    console.error("Order item update error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update order item",
    });
  }
};

const deleteOrderItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order item ID",
      });
    }

    const deletedOrderItem = await OrderItem.findByIdAndDelete(id);

    if (!deletedOrderItem) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order item deleted successfully",
    });
  } catch (error) {
    console.error("Order item deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete order item",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchOrderItem = async (req, res) => {
  try {
    const {
      search = "",
      order_id,
      product_id,
      min_quantity,
      max_quantity,
      min_price,
      max_price,
      sort = "quantity_asc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      quantity_asc: { quantity: 1 },
      quantity_desc: { quantity: -1 },
      unit_price_asc: { unit_price: 1 },
      unit_price_desc: { unit_price: -1 },
    };

    const filter = {};

    if (order_id) {
      filter.order_id = order_id;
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

    if (min_price !== undefined || max_price !== undefined) {
      filter.unit_price = {};

      if (min_price !== undefined) {
        filter.unit_price.$gte =
          mongoose.Types.Decimal128.fromString(String(min_price));
      }

      if (max_price !== undefined) {
        filter.unit_price.$lte =
          mongoose.Types.Decimal128.fromString(String(max_price));
      }
    }

    if (search.trim()) {
      const searchValue = search.trim();
      const searchConditions = [];

      if (mongoose.isValidObjectId(searchValue)) {
        const searchId = new mongoose.Types.ObjectId(searchValue);

        searchConditions.push(
          { order_id: searchId },
          { product_id: searchId }
        );
      }

      if (/^\d+$/.test(searchValue)) {
        searchConditions.push({
          quantity: Number(searchValue),
        });
      }

      if (searchConditions.length > 0) {
        filter.$or = searchConditions;
      } else {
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
    }

    const totalCount = await OrderItem.countDocuments(filter);

    const orderItems = await OrderItem.find(filter)
      .populate("order_id")
      .populate("product_id", "name price")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: orderItems.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: orderItems,
    });
  } catch (error) {
    console.error("Order item search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search order items",
    });
  }
};

module.exports = {
  postOrderItem,
  getOrderItems,
  getOrderItemById,
  updateOrderItem,
  deleteOrderItem,
  searchOrderItem,
};
