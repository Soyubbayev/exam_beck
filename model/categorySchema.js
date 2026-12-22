
const { Schema, model } = require("mongoose");

const categorySchema = new Schema(
  {
    parent_id: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    name: {
      type: String,
      maxlength: 80,
      required: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Category name cannot be empty",
      },
    },
    slug: {
      type: String,
      maxlength: 80,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Category slug cannot be empty",
      },
    },
  },
  {
    versionKey: false,
    collection: "categories",
  }
);

const Category = model("Category", categorySchema);

module.exports = { Category };
