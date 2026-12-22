
const mongoose = require("mongoose");
const { Tag } = require("../model/tagSchema");
const { ProductTag } = require("../model/productTagSchema");

// Create tag
const createTag = async (req, res) => {
  try {
    const { name } = req.body;

    const existingTag = await Tag.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
    });

    if (existingTag) {
      return res.status(409).json({
        success: false,
        message: "Tag already exists",
      });
    }

    const tag = await Tag.create({ name });

    return res.status(201).json({
      success: true,
      message: "Tag created successfully",
      data: tag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all tags
const getTags = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [tags, total] = await Promise.all([
      Tag.find()
        .skip(skip)
        .limit(limit)
        .sort({ name: 1 }),
      Tag.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: tags,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search tags
const searchTag = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [tags, total] = await Promise.all([
      Tag.find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ name: 1 }),
      Tag.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: tags,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get tag by ID
const getTagById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tag ID",
      });
    }

    const tag = await Tag.findById(id);

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: tag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update tag
const updateTagById = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tag ID",
      });
    }

    const tag = await Tag.findById(id);

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    if (name) {
      const existingTag = await Tag.findOne({
        _id: { $ne: id },
        name: { $regex: `^${name}$`, $options: "i" },
      });

      if (existingTag) {
        return res.status(409).json({
          success: false,
          message: "Tag name already exists",
        });
      }
    }

    Object.assign(tag, req.body);
    await tag.save();

    return res.status(200).json({
      success: true,
      message: "Tag updated successfully",
      data: tag,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete tag
const deleteTagById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tag ID",
      });
    }

    const tag = await Tag.findById(id);

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    const linkedProductTag = await ProductTag.findOne({
      tag_id: id,
    });

    if (linkedProductTag) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete tag because it is linked to products",
      });
    }

    await Tag.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Tag deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTag,
  getTags,
  searchTag,
  getTagById,
  updateTagById,
  deleteTagById,
};
