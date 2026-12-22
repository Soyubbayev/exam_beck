
const mongoose = require("mongoose");
const { Payment } = require("../model/paymentSchema");
const { Order } = require("../model/orderSchema");

const postPayment = async (req, res) => {
  try {
    const {
      order_id,
      amount,
      method,
      status,
      transaction_code,
      paid_at,
    } = req.body;

    const order = await Order.findById(order_id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const newPayment = new Payment({
      order_id,
      amount: mongoose.Types.Decimal128.fromString(String(amount)),
      method,
      status,
      transaction_code,
      paid_at,
    });

    await newPayment.save();

    await newPayment.populate("order_id");

    return res.status(201).json({
      success: true,
      message: "Payment created successfully",
      data: newPayment,
    });
  } catch (error) {
    console.error("Payment creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating payment",
    });
  }
};

const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate("order_id")
      .sort({ paid_at: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve payments",
    });
  }
};

const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const payment = await Payment.findById(id).populate("order_id");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    console.error("Get payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve payment",
    });
  }
};

const updatePayment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const payment = await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    const allowedFields = [
      "order_id",
      "amount",
      "method",
      "status",
      "transaction_code",
      "paid_at",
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

      payment.order_id = req.body.order_id;
    }

    if (req.body.amount !== undefined) {
      payment.amount = mongoose.Types.Decimal128.fromString(
        String(req.body.amount)
      );
    }

    if (req.body.method !== undefined) {
      payment.method = req.body.method;
    }

    if (req.body.status !== undefined) {
      payment.status = req.body.status;
    }

    if (req.body.transaction_code !== undefined) {
      payment.transaction_code = req.body.transaction_code;
    }

    if (req.body.paid_at !== undefined) {
      payment.paid_at = req.body.paid_at;
    }

    await payment.save();

    await payment.populate("order_id");

    return res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Payment update error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update payment",
    });
  }
};

const deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const deletedPayment = await Payment.findByIdAndDelete(id);

    if (!deletedPayment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (error) {
    console.error("Payment deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete payment",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchPayment = async (req, res) => {
  try {
    const {
      search = "",
      order_id,
      method,
      status,
      min_amount,
      max_amount,
      sort = "paid_at_desc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      amount_asc: { amount: 1 },
      amount_desc: { amount: -1 },
      paid_at_asc: { paid_at: 1 },
      paid_at_desc: { paid_at: -1 },
      status_asc: { status: 1 },
      status_desc: { status: -1 },
    };

    const filter = {};

    if (order_id) {
      filter.order_id = order_id;
    }

    if (method) {
      filter.method = {
        $regex: `^${escapeRegex(method.trim())}$`,
        $options: "i",
      };
    }

    if (status) {
      filter.status = {
        $regex: `^${escapeRegex(status.trim())}$`,
        $options: "i",
      };
    }

    if (min_amount !== undefined || max_amount !== undefined) {
      filter.amount = {};

      if (min_amount !== undefined) {
        filter.amount.$gte =
          mongoose.Types.Decimal128.fromString(String(min_amount));
      }

      if (max_amount !== undefined) {
        filter.amount.$lte =
          mongoose.Types.Decimal128.fromString(String(max_amount));
      }
    }

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { method: searchRegex },
        { status: searchRegex },
        { transaction_code: searchRegex },
      ];

      if (mongoose.isValidObjectId(search.trim())) {
        filter.$or.push({
          order_id: new mongoose.Types.ObjectId(search.trim()),
        });
      }
    }

    const totalCount = await Payment.countDocuments(filter);

    const payments = await Payment.find(filter)
      .populate("order_id")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: payments.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: payments,
    });
  } catch (error) {
    console.error("Payment search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search payments",
    });
  }
};

module.exports = {
  postPayment,
  getPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
  searchPayment,
};
