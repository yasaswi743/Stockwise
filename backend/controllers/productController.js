
const Product = require("../models/Product");

// Validate numeric values
const isValidNumber = (value) =>
    value !== "" &&
    value !== null &&
    value !== undefined &&
    Number.isFinite(Number(value));

// Validate whole numbers
const isValidInteger = (value) =>
    isValidNumber(value) &&
    Number.isInteger(Number(value)) &&
    Number(value) >= 0;

// Add a new product
const addProduct = async (req, res) => {
    try {
        const { name, category, price, quantity, minStockLevel } = req.body;

        // Required field validation
        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof category !== "string" ||
            !category.trim()
        ) {
            return res.status(400).json({
                message: "Name and category are required"
            });
        }

        if (!isValidNumber(price) || Number(price) < 0) {
            return res.status(400).json({
                message: "Price must be a valid non-negative number"
            });
        }

        if (!isValidInteger(quantity)) {
            return res.status(400).json({
                message: "Quantity must be a non-negative whole number"
            });
        }

        if (
            minStockLevel !== undefined &&
            !isValidInteger(minStockLevel)
        ) {
            return res.status(400).json({
                message: "Minimum stock level must be a non-negative whole number"
            });
        }

        const product = new Product({
            name: name.trim(),
            category: category.trim(),
            price: Number(price),
            quantity: Number(quantity),
            ...(minStockLevel !== undefined
                ? { minStockLevel: Number(minStockLevel) }
                : {})
        });

        const savedProduct = await product.save();

        return res.status(201).json({
            message: "Product added successfully",
            product: savedProduct
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid product details",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Failed to add product",
            error: error.message
        });
    }
};

// Get all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        return res.status(200).json(products);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch products",
            error: error.message
        });
    }
};

// Update a product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const allowedFields = [
            "name",
            "category",
            "price",
            "quantity",
            "minStockLevel"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        if (
            updates.name !== undefined &&
            (typeof updates.name !== "string" || !updates.name.trim())
        ) {
            return res.status(400).json({
                message: "Product name cannot be empty"
            });
        }

        if (
            updates.category !== undefined &&
            (typeof updates.category !== "string" || !updates.category.trim())
        ) {
            return res.status(400).json({
                message: "Category cannot be empty"
            });
        }

        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
        }

        if (updates.category !== undefined) {
            updates.category = updates.category.trim();
        }

        if (updates.price !== undefined) {
            if (!isValidNumber(updates.price) || Number(updates.price) < 0) {
                return res.status(400).json({
                    message: "Price must be a valid non-negative number"
                });
            }

            updates.price = Number(updates.price);
        }

        if (updates.quantity !== undefined) {
            if (!isValidInteger(updates.quantity)) {
                return res.status(400).json({
                    message: "Quantity must be a non-negative whole number"
                });
            }

            updates.quantity = Number(updates.quantity);
        }

        if (updates.minStockLevel !== undefined) {
            if (!isValidInteger(updates.minStockLevel)) {
                return res.status(400).json({
                    message: "Minimum stock level must be a non-negative whole number"
                });
            }

            updates.minStockLevel = Number(updates.minStockLevel);
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product updated successfully",
            product: updatedProduct
        });

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid product details",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Failed to update product",
            error: error.message
        });
    }
};

// Delete a product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete product",
            error: error.message
        });
    }
};

module.exports = {
    addProduct,
    getProducts,
    updateProduct,
    deleteProduct
};
