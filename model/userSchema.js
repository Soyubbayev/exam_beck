
const { Schema, model } = require("mongoose");

const userSchema = new Schema(
  {
    first_name: {
      type: String,
      required: true,
      maxlength: 50,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "First name cannot be empty",
      },
    },
    last_name: {
      type: String,
      required: true,
      maxlength: 50,
      trim: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Last name cannot be empty",
      },
    },
    email: {
      type: String,
      required: true,
      unique: true,
      maxlength: 120,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone_number: {
      type: String,
      maxlength: 20,
      trim: true,
    },
    password_hash: {
      type: String,
      required: true,
      maxlength: 255,
      validate: {
        validator: function (value) {
          return value.trim().length > 0;
        },
        message: "Password hash cannot be empty",
      },
    },
    birth_date: {
      type: Date,
      validate: {
        validator: function (value) {
          return !value || value <= new Date();
        },
        message: "Birth date cannot be in the future",
      },
    },
    is_active: {
      type: Boolean,
      required: true,
    },
    created_at: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    versionKey: false,
  }
);

const User = model("User", userSchema);

module.exports = { User };
