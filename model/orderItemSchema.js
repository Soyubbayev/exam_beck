
const { Schema, model } = require("mongoose");

const orderItemSchema = new Schema(
  {
    order_id: {
      type: Schema.Types.ObjectId,
      ref: "Order",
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
    unit_price: {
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
        message: "Unit price must be positive and have maximum 2 decimal places",
      },
    },
  },
  {
    versionKey: false,
    collection: "order_items",
  }
);

const OrderItem = model("OrderItem", orderItemSchema);

module.exports = { OrderItem };
