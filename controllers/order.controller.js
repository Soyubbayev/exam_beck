
const mongoose = require("mongoose");
const { Order } = require("../model/orderSchema");
const { User } = require("../model/userSchema");
const { Address } = require("../model/addressSchema");
const { Coupon } = require("../model/couponSchema");

const postOrder = async (req, res) => {
  try {
    const {
      user_id,
      address_id,
      coupon_id,
      status,
      total_amount,
      ordered_at,
      delivered_at,
    } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const address = await Address.findById(address_id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (address.user_id.toString() !== user_id) {
      return res.status(400).json({
        success: false,
        message: "Address does not belong to this user",
      });
    }

    if (coupon_id) {
      const coupon = await Coupon.findById(coupon_id);

      if (!coupon) {
        return res.status(404).json({
          success: false,
          message: "Coupon not found",
        });
      }
    }

    const newOrder = new Order({
      user_id,
      address_id,
      coupon_id: coupon_id || null,
      status,
      total_amount: mongoose.Types.Decimal128.fromString(
        String(total_amount)
      ),
      ordered_at,
      delivered_at: delivered_at ?? null,
    });

    await newOrder.save();

    await newOrder.populate([
      { path: "user_id", select: "first_name last_name email" },
      { path: "address_id" },
      { path: "coupon_id", select: "code discount_percent" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: newOrder,
    });
  } catch (error) {
    console.error("Order creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating order",
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user_id", "first_name last_name email")
      .populate("address_id")
      .populate("coupon_id", "code discount_percent")
      .sort({ ordered_at: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve orders",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(id)
      .populate("user_id", "first_name last_name email")
      .populate("address_id")
      .populate("coupon_id", "code discount_percent");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve order",
    });
  }
};

const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const allowedFields = [
      "user_id",
      "address_id",
      "coupon_id",
      "status",
      "total_amount",
      "ordered_at",
      "delivered_at",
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

    const nextUserId = req.body.user_id || order.user_id.toString();
    const nextAddressId =
      req.body.address_id || order.address_id.toString();

    if (req.body.user_id !== undefined) {
      const user = await User.findById(req.body.user_id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
    }

    if (req.body.address_id !== undefined) {
      const address = await Address.findById(req.body.address_id);

      if (!address) {
        return res.status(404).json({
          success: false,
          message: "Address not found",
        });
      }
    }

    const address = await Address.findById(nextAddressId);

    if (address.user_id.toString() !== nextUserId) {
      return res.status(400).json({
        success: false,
        message: "Address does not belong to this user",
      });
    }

    if (req.body.coupon_id !== undefined) {
      if (req.body.coupon_id === null) {
        order.coupon_id = null;
      } else {
        const coupon = await Coupon.findById(req.body.coupon_id);

        if (!coupon) {
          return res.status(404).json({
            success: false,
            message: "Coupon not found",
          });
        }

        order.coupon_id = req.body.coupon_id;
      }
    }

    if (req.body.user_id !== undefined) {
      order.user_id = req.body.user_id;
    }

    if (req.body.address_id !== undefined) {
      order.address_id = req.body.address_id;
    }

    if (req.body.status !== undefined) {
      order.status = req.body.status;
    }

    if (req.body.total_amount !== undefined) {
      order.total_amount = mongoose.Types.Decimal128.fromString(
        String(req.body.total_amount)
      );
    }

    if (req.body.ordered_at !== undefined) {
      order.ordered_at = req.body.ordered_at;
    }

    if (req.body.delivered_at !== undefined) {
      order.delivered_at = req.body.delivered_at;
    }

    await order.save();

    await order.populate([
      { path: "user_id", select: "first_name last_name email" },
      { path: "address_id" },
      { path: "coupon_id", select: "code discount_percent" },
    ]);

    return res.status(200).json({
      success: true,
      message: "Order updated successfully",
      data: order,
    });
  } catch (error) {
    console.error("Order update error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update order",
    });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const [orderItem, payment] = await Promise.all([
      mongoose.connection
        .collection("order_items")
        .findOne({ order_id: order._id }),
      mongoose.connection
        .collection("payments")
        .findOne({ order_id: order._id }),
    ]);

    if (orderItem || payment) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete order because it has related records",
      });
    }

    await order.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Order deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete order",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchOrder = async (req, res) => {
  try {
    const {
      search = "",
      user_id,
      address_id,
      coupon_id,
      status,
      min_amount,
      max_amount,
      sort = "ordered_at_desc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      ordered_at_asc: { ordered_at: 1 },
      ordered_at_desc: { ordered_at: -1 },
      total_amount_asc: { total_amount: 1 },
      total_amount_desc: { total_amount: -1 },
      status_asc: { status: 1 },
      status_desc: { status: -1 },
    };

    const filter = {};

    if (user_id) {
      filter.user_id = user_id;
    }

    if (address_id) {
      filter.address_id = address_id;
    }

    if (coupon_id !== undefined) {
      filter.coupon_id = coupon_id;
    }

    if (status) {
      filter.status = {
        $regex: `^${escapeRegex(status.trim())}$`,
        $options: "i",
      };
    }

    if (min_amount !== undefined || max_amount !== undefined) {
      filter.total_amount = {};

      if (min_amount !== undefined) {
        filter.total_amount.$gte =
          mongoose.Types.Decimal128.fromString(String(min_amount));
      }

      if (max_amount !== undefined) {
        filter.total_amount.$lte =
          mongoose.Types.Decimal128.fromString(String(max_amount));
      }
    }

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { status: searchRegex },
      ];

      if (mongoose.isValidObjectId(search.trim())) {
        const searchId = new mongoose.Types.ObjectId(search.trim());

        filter.$or.push(
          { user_id: searchId },
          { address_id: searchId },
          { coupon_id: searchId }
        );
      }
    }

    const totalCount = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate("user_id", "first_name last_name email")
      .populate("address_id")
      .populate("coupon_id", "code discount_percent")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: orders.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: orders,
    });
  } catch (error) {
    console.error("Order search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search orders",
    });
  }
};

module.exports = {
  postOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  searchOrder,
};
