const mongoose = require("mongoose");
const { Warehouse } = require("../model/warehouseSchema");
const { Inventory } = require("../model/inventorySchema");

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// CREATE WAREHOUSE
const createWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Warehouse created successfully",
      data: warehouse,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL WAREHOUSES
const getWarehouses = async (req, res) => {
  try {
    const warehouses = await Warehouse.find().sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: warehouses.length,
      data: warehouses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// SEARCH WAREHOUSES
const searchWarehouse = async (req, res) => {
  try {
    const {
      search,
      city,
      page = 1,
      limit = 10,
      sort = "asc",
    } = req.validatedQuery || req.query;

    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");

      filter.$or = [
        { name: regex },
        { city: regex },
        { address: regex },
        { phone_number: regex },
      ];
    }

    if (city) {
      filter.city = {
        $regex: escapeRegex(city),
        $options: "i",
      };
    }

    const currentPage = Number(page);
    const perPage = Number(limit);
    const sortOrder = sort === "desc" ? -1 : 1;

    const [warehouses, total] = await Promise.all([
      Warehouse.find(filter)
        .sort({ name: sortOrder })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),
      Warehouse.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
      data: warehouses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET WAREHOUSE BY ID
const getWarehouseById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid warehouse ID",
      });
    }

    const warehouse = await Warehouse.findById(id);

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: warehouse,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE WAREHOUSE
const updateWarehouseById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid warehouse ID",
      });
    }

    const warehouse = await Warehouse.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Warehouse updated successfully",
      data: warehouse,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE WAREHOUSE
const deleteWarehouseById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid warehouse ID",
      });
    }

    const warehouse = await Warehouse.findById(id);

    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    const linkedInventory = await Inventory.findOne({
      warehouse_id: id,
    });

    if (linkedInventory) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete warehouse because it is linked to inventory",
      });
    }

    await Warehouse.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Warehouse deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createWarehouse,
  getWarehouses,
  searchWarehouse,
  getWarehouseById,
  updateWarehouseById,
  deleteWarehouseById,
};
