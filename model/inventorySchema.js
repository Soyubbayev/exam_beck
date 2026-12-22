
const { Schema, model } = require("mongoose");

const inventorySchema = new Schema(
  {
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    warehouse_id: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer",
      },
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    collection: "inventories",
  }
);

inventorySchema.index({ product_id: 1, warehouse_id: 1 });

const Inventory = model("Inventory", inventorySchema);

module.exports = { Inventory };
