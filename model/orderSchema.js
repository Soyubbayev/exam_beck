
const { Schema, model } = require("mongoose");

const orderSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    address_id: {
      type: Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    },
    coupon_id: {
      type: Schema.Types.ObjectId,
      ref: "Coupon",
      default: null,
    },
    status: {
      type: String,
      maxlength: 20,
      required: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Status cannot be empty",
      },
    },
    total_amount: {
      type: Schema.Types.Decimal128,
      required: true,
      validate: {
        validator: function (value) {
          if (!value) return false;

          const amount = value.toString();

          return (
            /^\d{1,10}(\.\d{1,2})?$/.test(amount) &&
            Number(amount) > 0
          );
        },
        message: "Total amount must be positive and have at most 2 decimal places",
      },
    },
    ordered_at: {
      type: Date,
      required: true,
    },
    delivered_at: {
      type: Date,
      default: null,
      validate: {
        validator: function (value) {
          return value === null || !this.ordered_at || value >= this.ordered_at;
        },
        message: "Delivered date cannot be earlier than ordered date",
      },
    },
  },
  {
    versionKey: false,
    collection: "orders",
  }
);

const Order = model("Order", orderSchema);

module.exports = { Order };
