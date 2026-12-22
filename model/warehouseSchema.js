
const { Schema, model } = require("mongoose");

const warehouseSchema = new Schema(
  {
    name: {
      type: String,
      maxlength: 80,
      required: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Warehouse name cannot be empty",
      },
    },
    city: {
      type: String,
      maxlength: 60,
      required: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "City cannot be empty",
      },
    },
    address: {
      type: String,
      maxlength: 150,
      trim: true,
    },
    phone_number: {
      type: String,
      maxlength: 20,
      trim: true,
    },
  },
  {
    versionKey: false,
    collection: "warehouses",
  }
);

const Warehouse = model("Warehouse", warehouseSchema);

module.exports = { Warehouse };
