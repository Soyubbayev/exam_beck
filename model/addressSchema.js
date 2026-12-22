 const { Schema, model } = require("mongoose");

const addressSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    city: {
      type: String,
      required: true,
      maxlength: 60,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "City cannot be empty",
      },
    },
    district: {
      type: String,
      maxlength: 60,
      trim: true,
    },
    street: {
      type: String,
      required: true,
      maxlength: 120,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Street cannot be empty",
      },
    },
    house_number: {
      type: String,
      maxlength: 10,
      trim: true,
    },
    postal_code: {
      type: String,
      maxlength: 10,
      trim: true,
    },
    is_default: {
      type: Boolean,
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "addresses",
  }
);

const Address = model("Address", addressSchema);

module.exports = { Address };
