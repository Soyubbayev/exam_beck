
const mongoose = require("mongoose");
const { Brand } = require("../model/brandSchema");

const postBrand = async (req, res) => {
  try {
    const { name, country, website } = req.body;

    const newBrand = new Brand({
      name,
      country,
      website,
    });

    await newBrand.save();

    return res.status(201).json({
      success: true,
      message: "Brand created successfully",
      data: newBrand,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Brand name already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Brand creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating brand",
    });
  }
};

const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find({}).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: brands.length,
      data: brands,
    });
  } catch (error) {
    console.error("Get brands error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve brands",
    });
  }
};

const getBrandById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID",
      });
    }

    const brand = await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: brand,
    });
  } catch (error) {
    console.error("Get brand error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve brand",
    });
  }
};

const updateBrand = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID",
      });
    }

    const brand = await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    const allowedFields = ["name", "country", "website"];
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
      brand[field] = req.body[field];
    });

    await brand.save();

    return res.status(200).json({
      success: true,
      message: "Brand updated successfully",
      data: brand,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Brand name already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Brand update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update brand",
    });
  }
};

const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID",
      });
    }

    const brand = await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    const linkedProduct = await mongoose.connection
      .collection("products")
      .findOne({ brand_id: brand._id });

    if (linkedProduct) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a brand that is linked to products",
      });
    }

    await brand.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.error("Brand deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete brand",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchBrand = async (req, res) => {
  try {
    const {
      search = "",
      country,
      sort = "name_asc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      country_asc: { country: 1 },
      country_desc: { country: -1 },
    };

    const filter = {};

    if (country) {
      filter.country = {
        $regex: escapeRegex(country.trim()),
        $options: "i",
      };
    }

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { name: searchRegex },
        { country: searchRegex },
        { website: searchRegex },
      ];
    }

    const totalCount = await Brand.countDocuments(filter);

    const brands = await Brand.find(filter)
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: brands.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: brands,
    });
  } catch (error) {
    console.error("Brand search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search brands",
    });
  }
};

module.exports = {
  postBrand,
  getBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  searchBrand,
};
