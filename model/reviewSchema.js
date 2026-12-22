
const { Schema, model } = require("mongoose");

const reviewSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be an integer between 1 and 5",
      },
    },
    comment: {
      type: String,
    },
    created_at: {
      type: Date,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "reviews",
  }
);

const Review = model("Review", reviewSchema);

module.exports = { Review };
