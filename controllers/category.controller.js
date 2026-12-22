
const mongoose = require("mongoose");
const { Category } = require("../model/categorySchema");

const postCategory = async (req, res) => {
  try {
    const { parent_id, name, slug } = req.body;

    if (parent_id) {
      const parent = await Category.findById(parent_id);

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent category not found",
        });
      }
    }

    const newCategory = new Category({
      parent_id: parent_id || null,
      name,
      slug,
    });

    await newCategory.save();

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: newCategory,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category slug already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Category creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating category",
    });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({})
      .populate("parent_id", "name slug")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve categories",
    });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id).populate(
      "parent_id",
      "name slug"
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error("Get category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve category",
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const { parent_id, name, slug } = req.body;

    if (parent_id !== undefined) {
      if (parent_id !== null) {
        if (!mongoose.isValidObjectId(parent_id)) {
          return res.status(400).json({
            success: false,
            message: "Invalid parent category ID",
          });
        }

        const parent = await Category.findById(parent_id);

        if (!parent) {
          return res.status(404).json({
            success: false,
            message: "Parent category not found",
          });
        }

        let ancestorId = parent._id;

        while (ancestorId) {
          if (ancestorId.toString() === category._id.toString()) {
            return res.status(400).json({
              success: false,
              message: "Circular category relationship is not allowed",
            });
          }

          const ancestor = await Category.findById(ancestorId).select(
            "parent_id"
          );

          ancestorId = ancestor ? ancestor.parent_id : null;
        }
      }

      category.parent_id = parent_id;
    }

    if (name !== undefined) {
      category.name = name;
    }

    if (slug !== undefined) {
      category.slug = slug;
    }

    await category.save();

    await category.populate("parent_id", "name slug");

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category slug already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Category update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const childCategory = await Category.exists({
      parent_id: category._id,
    });

    if (childCategory) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a category that has child categories",
      });
    }

    const product = await mongoose.connection
      .collection("products")
      .findOne({ category_id: category._id });

    if (product) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a category that has products",
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Category deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category",
    });
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchCategory = async (req, res) => {
  try {
    const {
      search = "",
      parent_id,
      sort = "name_asc",
      page = 1,
      limit = 10,
    } = req.validatedQuery || req.query;

    const currentPage = Number(page);
    const perPage = Number(limit);

    const sortOptions = {
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      slug_asc: { slug: 1 },
      slug_desc: { slug: -1 },
    };

    const filter = {};

    if (parent_id) {
      filter.parent_id = parent_id;
    }

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { name: searchRegex },
        { slug: searchRegex },
      ];
    }

    const totalCount = await Category.countDocuments(filter);

    const categories = await Category.find(filter)
      .populate("parent_id", "name slug")
      .sort(sortOptions[sort])
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      count: categories.length,
      totalCount,
      currentPage,
      totalPages: Math.ceil(totalCount / perPage),
      limit: perPage,
      data: categories,
    });
  } catch (error) {
    console.error("Category search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search categories",
    });
  }
};

module.exports = {
  postCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  searchCategory,
};
