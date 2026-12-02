
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    vendor: {
        type: String,
        required: true
    },
    qty: {
        type: Number,
        required: true
    },
    dispatched: {
        type: Number,
        default: 0
    },
    returned: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        default: "In Progress"
    }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
