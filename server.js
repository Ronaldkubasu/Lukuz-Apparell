
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

// PRODUCT DATABASE (DEMO DATA)

const products = [
    {
        id: 1,
        name: "Classic White Sneakers",
        category: "Sneakers",
        price: 3500,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
    },
    {
        id: 2,
        name: "Premium Black Hoodie",
        category: "Clothing",
        price: 2800,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600"
    },
    {
        id: 3,
        name: "Men's Casual Shoes",
        category: "Shoes",
        price: 4200,
        image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600"
    },
    {
        id: 4,
        name: "Classic Denim Jacket",
        category: "Clothing",
        price: 4500,
        image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600"
    },
    {
        id: 5,
        name: "Sport Running Sneakers",
        category: "Sneakers",
        price: 5000,
        image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600"
    },
    {
        id: 6,
        name: "Women's Fashion Dress",
        category: "Clothing",
        price: 3200,
        image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600"
    },
    {
        id: 7,
        name: "Leather Formal Shoes",
        category: "Shoes",
        price: 5500,
        image: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600"
    },
    {
        id: 8,
        name: "Urban Streetwear T-Shirt",
        category: "Clothing",
        price: 1500,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600"
    }
];

// DEMO ORDER STORAGE
// Orders disappear when the server restarts.

const orders = [];

// GET ALL PRODUCTS

app.get("/api/products", (req, res) => {
    res.json(products);
});

// GET SINGLE PRODUCT

app.get("/api/products/:id", (req, res) => {
    const product = products.find(
        p => p.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// CREATE CUSTOMER ORDER

app.post("/api/orders", (req, res) => {
    const { customerName, phone, address, items } = req.body;

    if (
        typeof customerName !== "string" ||
        !customerName.trim() ||
        typeof phone !== "string" ||
        !phone.trim() ||
        typeof address !== "string" ||
        !address.trim() ||
        !Array.isArray(items) ||
        items.length === 0 ||
        items.length > 50
    ) {
        return res.status(400).json({
            message: "Please provide valid customer and order details."
        });
    }

    let total = 0;
    const orderItems = [];

    for (const item of items) {
        const product = products.find(
            p => p.id === Number(item.productId)
        );

        const quantity = Number(item.quantity);

        if (
            !product ||
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > 100
        ) {
            return res.status(400).json({
                message: "Invalid product or quantity."
            });
        }

        total += product.price * quantity;

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity
        });
    }

    const order = {
        orderId: "LUZ-" + Date.now(),
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        items: orderItems,
        total,
        currency: "KES",
        status: "Pending",
        createdAt: new Date().toISOString()
    };

    orders.push(order);

    console.log("NEW ORDER:", order);

    res.status(201).json({
        message: "Order placed successfully",
        orderId: order.orderId,
        total: order.total
    });
});

// VIEW ALL ORDERS (DEVELOPMENT ONLY)

app.get("/api/orders", (req, res) => {
    res.json(orders);
});

// START SERVER

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("LUZKUZ APPAREL IS RUNNING");
    console.log("Website: http://localhost:" + PORT);
    console.log("--------------------------------");
});
