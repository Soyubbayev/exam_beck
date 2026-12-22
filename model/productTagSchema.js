
const { Schema, model } = require("mongoose");

const productTagSchema = new Schema(
  {
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    tag_id: {
      type: Schema.Types.ObjectId,
      ref: "Tag",
      required: true,
    },
  },
  {
    versionKey: false,
    collection: "product_tags",
  }
);

productTagSchema.index({ product_id: 1, tag_id: 1 });

const ProductTag = model("ProductTag", productTagSchema);

module.exports = { ProductTag };
