
const mongoose = require("mongoose");
const { Inventory } = require("../model/inventorySchema");
const { Product } = require("../model/productSchema");
const { Warehouse } = require("../model/warehouseSchema");

// Create inventory
const createInventory = async (req, res) => {
  try {
    const { product_id, warehouse_id, quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(product_id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product_id",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(warehouse_id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid warehouse_id",
      });
    }

    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const warehouse = await Warehouse.findById(warehouse_id);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    const existingInventory = await Inventory.findOne({
      product_id,
      warehouse_id,
    });

    if (existingInventory) {
      return res.status(409).json({
        success: false,
        message: "This product already exists in this warehouse",
      });
    }

    const inventory = await Inventory.create({
      product_id,
      warehouse_id,
      quantity,
    });

    return res.status(201).json({
      success: true,
      message: "Inventory created successfully",
      data: inventory,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all inventories
const getInventories = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [inventories, total] = await Promise.all([
      Inventory.find()
        .populate("product_id")
        .populate("warehouse_id")
        .skip(skip)
        .limit(limit)
        .sort({ updated_at: -1 }),
      Inventory.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: inventories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search inventories
const searchInventory = async (req, res) => {
  try {
    const { search, product_id, warehouse_id } = req.query;

    const filter = {};

    if (product_id) filter.product_id = product_id;
    if (warehouse_id) filter.warehouse_id = warehouse_id;

    if (search) {
      const products = await Product.find({
        name: { $regex: search, $options: "i" },
      }).select("_id");

      const warehouses = await Warehouse.find({
        name: { $regex: search, $options: "i" },
      }).select("_id");

      filter.$or = [
        { product_id: { $in: products.map((item) => item._id) } },
        { warehouse_id: { $in: warehouses.map((item) => item._id) } },
      ];
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [inventories, total] = await Promise.all([
      Inventory.find(filter)
        .populate("product_id")
        .populate("warehouse_id")
        .skip(skip)
        .limit(limit)
        .sort({ updated_at: -1 }),
      Inventory.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: inventories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get inventory by ID
const getInventoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const inventory = await Inventory.findById(id)
      .populate("product_id")
      .populate("warehouse_id");

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update inventory
const updateInventoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const { product_id, warehouse_id } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    if (product_id) {
      if (!mongoose.Types.ObjectId.isValid(product_id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product_id",
        });
      }

      const product = await Product.findById(product_id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }
    }

    if (warehouse_id) {
      if (!mongoose.Types.ObjectId.isValid(warehouse_id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid warehouse_id",
        });
      }

      const warehouse = await Warehouse.findById(warehouse_id);
      if (!warehouse) {
        return res.status(404).json({
          success: false,
          message: "Warehouse not found",
        });
      }
    }

    const inventory = await Inventory.findById(id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    const nextProductId = product_id || inventory.product_id;
    const nextWarehouseId = warehouse_id || inventory.warehouse_id;

    const duplicate = await Inventory.findOne({
      _id: { $ne: id },
      product_id: nextProductId,
      warehouse_id: nextWarehouseId,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This product already exists in this warehouse",
      });
    }

    Object.assign(inventory, req.body);
    inventory.updated_at = new Date();

    await inventory.save();

    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully",
      data: inventory,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete inventory
const deleteInventoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory ID",
      });
    }

    const inventory = await Inventory.findByIdAndDelete(id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createInventory,
  getInventories,
  searchInventory,
  getInventoryById,
  updateInventoryById,
  deleteInventoryById,
};
