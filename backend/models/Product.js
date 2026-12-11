
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true,
        minlength: [2, "Name must contain at least 2 characters"]
    },
    category: {
        type: String,
        required: [true, "Category is required"],
        trim: true
    },
    price: {
        type: Number,
        required: [true, "Price is required"],
        min: [0, "Price cannot be negative"]
    },
    quantity: {
        type: Number,
        required: [true, "Quantity is required"],
        min: [0, "Quantity cannot be negative"],
        validate: {
            validator: Number.isInteger,
            message: "Quantity must be a whole number"
        }
    },
    minStockLevel: {
        type: Number,
        default: 5,
        min: [0, "Minimum stock level cannot be negative"],
        validate: {
            validator: Number.isInteger,
            message: "Minimum stock level must be a whole number"
        }
    }
}, {
    timestamps: true
});
module.exports = mongoose.model("Product", productSchema);