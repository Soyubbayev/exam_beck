const { Address } = require("../model/addressSchema");
const { Order } = require("../model/orderSchema");
const { Review } = require("../model/reviewSchema");
const { CartItem } = require("../model/cartItemSchema");
const { User } = require("../model/userSchema");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const postRegister = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      phone_number,
      birth_date,
    } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const newUser = new User({
      first_name,
      last_name,
      email: normalizedEmail,
      phone_number,
      password_hash,
      birth_date,
      is_active: true,
    });

    await newUser.save();

    const userData = newUser.toObject();
    delete userData.password_hash;

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect",
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT_SECRET is missing in environment variables",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone_number: user.phone_number,
        birth_date: user.birth_date,
        is_active: user.is_active,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password_hash")
      .sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id).select("-password_hash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user",
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const {
      first_name,
      last_name,
      email,
      phone_number,
      birth_date,
      password,
      is_active,
    } = req.body;

    if (first_name !== undefined) user.first_name = first_name;
    if (last_name !== undefined) user.last_name = last_name;

    if (email !== undefined) {
      user.email = email.trim().toLowerCase();
    }

    if (phone_number !== undefined) {
      user.phone_number = phone_number;
    }

    if (birth_date !== undefined) {
      user.birth_date = birth_date;
    }

    if (is_active !== undefined) {
      user.is_active = is_active;
    }

    if (password !== undefined) {
      user.password_hash = await bcrypt.hash(password, 10);
    }

    await user.save();

    const userData = user.toObject();
    delete userData.password_hash;

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Update user error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const [address, order, review, cartItem] = await Promise.all([
      Address.exists({ user_id: id }),
      Order.exists({ user_id: id }),
      Review.exists({ user_id: id }),
      CartItem.exists({ user_id: id }),
    ]);

    if (address || order || review || cartItem) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete user because it is linked to other records",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};  

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchUser = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10,
      sort = "first_name_asc",
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      first_name_asc: { first_name: 1 },
      first_name_desc: { first_name: -1 },
      last_name_asc: { last_name: 1 },
      last_name_desc: { last_name: -1 },
      created_at_asc: { created_at: 1 },
      created_at_desc: { created_at: -1 },
    };

    const filter = {};

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { first_name: searchRegex },
        { last_name: searchRegex },
        { email: searchRegex },
        { phone_number: searchRegex },
      ];
    }

    const totalCount = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select("-password_hash")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: users.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: users,
    });
  } catch (error) {
    console.error("Search users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to search users",
    });
  }
};

module.exports = {
  postRegister,
  postLogin,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  searchUser,
};
