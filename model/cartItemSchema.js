
const { Schema, model } = require("mongoose");

const cartItemSchema = new Schema(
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
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a positive integer",
      },
    },
    added_at: {
      type: Date,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "cart_items",
  }
);

cartItemSchema.index({
  user_id: 1,
  product_id: 1,
});

const CartItem = model("CartItem", cartItemSchema);

module.exports = { CartItem };
