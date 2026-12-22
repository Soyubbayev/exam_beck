
const { Schema, model } = require("mongoose");

const couponSchema = new Schema(
  {
    code: {
      type: String,
      maxlength: 30,
      required: true,
      unique: true,
      trim: true,
    },
    discount_percent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      validate: {
        validator: Number.isInteger,
        message: "Discount percent must be an integer",
      },
    },
    valid_from: {
      type: Date,
      required: true,
    },
    valid_to: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return value > this.valid_from;
        },
        message: "Valid_to must be later than valid_from",
      },
    },
    usage_limit: {
      type: Number,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Usage limit must be a non-negative integer",
      },
    },
    is_active: {
      type: Boolean,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "coupons",
  }
);

const Coupon = model("Coupon", couponSchema);

module.exports = { Coupon };
