
const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      maxlength: 50,
      required: true,
      trim: true,
      unique: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Tag name cannot be empty",
      },
    },
  },
  {
    versionKey: false,
    collection: "tags",
  }
);

const Tag = mongoose.model("Tag", tagSchema);

module.exports = { Tag };
