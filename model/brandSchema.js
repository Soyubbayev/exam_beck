const { Schema, model } = require("mongoose");

const brandSchema = new Schema(
  {
    name: {
      type: String,
      maxlength: 80,
      required: true,
      trim: true,
      unique: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Brand name cannot be empty",
      },
    },
    country: {
      type: String,
      maxlength: 60,
      trim: true,
    },
    website: {
      type: String,
      maxlength: 120,
      trim: true,
      validate: {
        validator: function (value) {
          return !value || /^https?:\/\/.+\..+/.test(value);
        },
        message: "Website must be a valid URL",
      },
    },
  },
  {
    versionKey: false,
    collection: "brands",
  }
);

const Brand = model("Brand", brandSchema);

module.exports = { Brand };
