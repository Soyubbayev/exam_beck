
const mongoose = require("mongoose");
const { Review } = require("../model/reviewSchema");
const { User } = require("../model/userSchema");
const { Product } = require("../model/productSchema");

const postReview = async (req, res) => {
  try {
    const { user_id, product_id, rating, comment } = req.body;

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

    const newReview = new Review({
      user_id,
      product_id,
      rating,
      comment,
      created_at: new Date(),
    });

    await newReview.save();

    await newReview.populate([
      { path: "user_id", select: "first_name last_name email" },
      { path: "product_id", select: "name price" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: newReview,
    });
  } catch (error) {
    console.error("Review creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating review",
    });
  }
};

const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({})
      .populate("user_id", "first_name last_name email")
      .populate("product_id", "name price")
      .sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve reviews",
    });
  }
};

const getReviewById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findById(id)
      .populate("user_id", "first_name last_name email")
      .populate("product_id", "name price");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    console.error("Get review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve review",
    });
  }
};

const updateReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    const allowedFields = [
      "user_id",
      "product_id",
      "rating",
      "comment",
      "created_at",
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

      review.user_id = req.body.user_id;
    }

    if (req.body.product_id !== undefined) {
      const product = await Product.findById(req.body.product_id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      review.product_id = req.body.product_id;
    }

    if (req.body.rating !== undefined) {
      review.rating = req.body.rating;
    }

    if (req.body.comment !== undefined) {
      review.comment = req.body.comment;
    }

    if (req.body.created_at !== undefined) {
      review.created_at = req.body.created_at;
    }

    await review.save();

    await review.populate([
      { path: "user_id", select: "first_name last_name email" },
      { path: "product_id", select: "name price" },
    ]);

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    console.error("Review update error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update review",
    });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const deletedReview = await Review.findByIdAndDelete(id);

    if (!deletedReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Review deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchReview = async (req, res) => {
  try {
    const {
      search = "",
      user_id,
      product_id,
      rating,
      sort = "created_at_desc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      rating_asc: { rating: 1 },
      rating_desc: { rating: -1 },
      created_at_asc: { created_at: 1 },
      created_at_desc: { created_at: -1 },
    };

    const filter = {};

    if (user_id) {
      filter.user_id = user_id;
    }

    if (product_id) {
      filter.product_id = product_id;
    }

    if (rating !== undefined) {
      filter.rating = rating;
    }

    if (search.trim()) {
      filter.comment = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    const totalCount = await Review.countDocuments(filter);

    const reviews = await Review.find(filter)
      .populate("user_id", "first_name last_name email")
      .populate("product_id", "name price")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: reviews,
    });
  } catch (error) {
    console.error("Review search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search reviews",
    });
  }
};

module.exports = {
  postReview,
  getReviews,
  getReviewById,
  updateReview,
  deleteReview,
  searchReview,
};
