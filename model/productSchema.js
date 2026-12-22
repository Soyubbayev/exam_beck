const { Schema, model } = require("mongoose");

const productSchema = new Schema(
  {
    category_id: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    brand_id: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      default: null,
    },
    name: {
      type: String,
      maxlength: 150,
      required: true,
      trim: true,
    },
    description: {
      type: String,
    },
    price: {
      type: Schema.Types.Decimal128,
      required: true,
      validate: {
        validator: function (value) {
          if (!value) return false;

          const price = Number(value.toString());

          return (
            Number.isFinite(price) &&
            price > 0 &&
            /^\d{1,10}(\.\d{1,2})?$/.test(value.toString())
          );
        },
        message: "Price must be positive and have maximum 2 decimal places",
      },
    },
    discount_percent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      validate: {
        validator: Number.isInteger,
        message: "Discount percent must be an integer between 0 and 100",
      },
    },
    is_active: {
      type: Boolean,
      required: true,
    },
    created_at: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "products",
  }
);

const Product = model("Product", productSchema);

module.exports = { Product };
