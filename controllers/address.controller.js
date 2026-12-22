const { Order } = require("../model/orderSchema");
const mongoose = require("mongoose");
const { Address } = require("../model/addressSchema");
const { User } = require("../model/userSchema");

const postAddress = async (req, res) => {
  try {
    const {
      user_id,
      city,
      district,
      street,
      house_number,
      postal_code,
      is_default,
    } = req.body;

    const user = await User.findById(user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const newAddress = new Address({
      user_id,
      city,
      district,
      street,
      house_number,
      postal_code,
      is_default,
    });

    await newAddress.save();

    return res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: newAddress,
    });
  } catch (error) {
    console.error("Address creation error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating address",
    });
  }
};

const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({})
      .populate("user_id", "first_name last_name email")
      .sort({ _id: -1 });

    return res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve addresses",
    });
  }
};

const getAddressById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const address = await Address.findById(id).populate(
      "user_id",
      "first_name last_name email"
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error("Get address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve address",
    });
  }
};

const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const address = await Address.findById(id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const allowedFields = [
      "city",
      "district",
      "street",
      "house_number",
      "postal_code",
      "is_default",
    ];

    const updates = Object.keys(req.body);

    if (
      updates.length === 0 ||
      updates.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty update fields",
      });
    }

    updates.forEach((field) => {
      address[field] = req.body[field];
    });

    await address.save();

    await address.populate("user_id", "first_name last_name email");

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    });
  } catch (error) {
    console.error("Update address error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update address",
    });
  }
};


const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const address = await Address.findById(id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const order = await Order.exists({ address_id: id });

    if (order) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete address because it is linked to orders",
      });
    }

    await address.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error("Delete address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete address",
    });
  }
};


const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchAddress = async (req, res) => {
  try {
    const {
      search = "",
      user_id,
      city,
      is_default,
      page = 1,
      limit = 10,
      sort = "city_asc",
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const filter = {};

    if (user_id) {
      filter.user_id = user_id;
    }

    if (city) {
      filter.city = {
        $regex: `^${escapeRegex(city.trim())}$`,
        $options: "i",
      };
    }

    if (is_default !== undefined) {
      filter.is_default = is_default;
    }

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { city: searchRegex },
        { district: searchRegex },
        { street: searchRegex },
        { house_number: searchRegex },
        { postal_code: searchRegex },
      ];
    }

    const sortOptions = {
      city_asc: { city: 1 },
      city_desc: { city: -1 },
      district_asc: { district: 1 },
      district_desc: { district: -1 },
    };

    const totalCount = await Address.countDocuments(filter);

    const addresses = await Address.find(filter)
      .populate("user_id", "first_name last_name email")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: addresses.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: addresses,
    });
  } catch (error) {
    console.error("Search addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search addresses",
    });
  }
};

module.exports = {
  postAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  searchAddress,
};
