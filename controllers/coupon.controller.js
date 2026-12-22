
const mongoose = require("mongoose");
const { Coupon } = require("../model/couponSchema");
const { Order } = require("../model/orderSchema");

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// CREATE COUPON
const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discount_percent,
      valid_from,
      valid_to,
      usage_limit,
      is_active,
    } = req.body;

    const existingCoupon = await Coupon.findOne({
      code: code.trim(),
    });

    if (existingCoupon) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }

    const coupon = await Coupon.create({
      code: code.trim(),
      discount_percent,
      valid_from,
      valid_to,
      usage_limit,
      is_active,
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      data: coupon,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL COUPONS
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ valid_from: -1 });

    return res.status(200).json({
      success: true,
      count: coupons.length,
      data: coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// SEARCH COUPONS
const searchCoupon = async (req, res) => {
  try {
    const {
      search,
      is_active,
      min_discount,
      max_discount,
      page = 1,
      limit = 10,
      sort = "desc",
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      filter.code = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    if (is_active !== undefined) {
      filter.is_active = is_active;
    }

    if (min_discount !== undefined || max_discount !== undefined) {
      filter.discount_percent = {};

      if (min_discount !== undefined) {
        filter.discount_percent.$gte = Number(min_discount);
      }

      if (max_discount !== undefined) {
        filter.discount_percent.$lte = Number(max_discount);
      }
    }

    const currentPage = Number(page);
    const perPage = Number(limit);
    const skip = (currentPage - 1) * perPage;

    const sortOrder = sort === "asc" ? 1 : -1;

    const [coupons, total] = await Promise.all([
      Coupon.find(filter)
        .sort({ valid_from: sortOrder })
        .skip(skip)
        .limit(perPage),

      Coupon.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
      data: coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET COUPON BY ID
const getCouponById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE COUPON
const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    const { code } = req.body;

    if (code !== undefined) {
      const existingCoupon = await Coupon.findOne({
        code: code.trim(),
        _id: { $ne: id },
      });

      if (existingCoupon) {
        return res.status(409).json({
          success: false,
          message: "Coupon code already exists",
        });
      }
    }

    Object.assign(coupon, req.body);

    if (code !== undefined) {
      coupon.code = code.trim();
    }

    await coupon.save();

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      data: coupon,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE COUPON
const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    const linkedOrder = await Order.findOne({
      coupon_id: id,
    });

    if (linkedOrder) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete coupon because it is linked to an order",
      });
    }

    await Coupon.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCoupon,
  getCoupons,
  searchCoupon,
  getCouponById,
  updateCoupon,
  deleteCoupon,
};
