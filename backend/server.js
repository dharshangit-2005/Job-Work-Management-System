
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Order = require("./models/Order");
console.log("Main DB State:", mongoose.connection.readyState);
console.log("Order DB State:", Order.db.readyState);

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connection.on("connected", () => {
    console.log("MongoDB Connected! State:", mongoose.connection.readyState);
});

mongoose.connection.on("error", (err) => {
    console.log("MongoDB Error:", err.message);
});

mongoose.connection.on("disconnected", () => {
    console.log("MongoDB Disconnected!");
});
mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    family: 4
})
.then(() => {
    console.log("MongoDB Connected Successfully!");
})
.catch(err => {
    console.log("Connection Failed:", err);
});

// Test API
app.get("/", (req, res) => {
    res.send("Job Work Management Backend is Running!");
});

// Get all orders
app.get("/api/orders", async (req, res) => {
    console.log("ORDERS API CALLED");
    try {
        console.log("MongoDB Ready State:", mongoose.connection.readyState);
        const orders = await Order.find();
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add new order
app.post("/api/orders", async (req, res) => {
    try {
        const order = new Order(req.body);
        const savedOrder = await order.save();
        res.status(201).json(savedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
