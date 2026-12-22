
const { Schema, model } = require("mongoose");

const paymentSchema = new Schema(
  {
    order_id: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    amount: {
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
        message: "Amount must be positive and have at most 2 decimal places",
      },
    },
    method: {
      type: String,
      maxlength: 20,
      required: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Payment method cannot be empty",
      },
    },
    status: {
      type: String,
      maxlength: 20,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Payment status cannot be empty",
      },
    },
    transaction_code: {
      type: String,
      maxlength: 64,
      trim: true,
    },
    paid_at: {
      type: Date,
    },
  },
  {
    versionKey: false,
    collection: "payments",
  }
);

const Payment = model("Payment", paymentSchema);

module.exports = { Payment };
