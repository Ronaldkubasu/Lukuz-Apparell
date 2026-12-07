
let products = [];
let cart = JSON.parse(localStorage.getItem("luzkuzCart")) || [];

// LOAD PRODUCTS FROM BACKEND

async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) throw new Error("Could not load products");

        products = await response.json();
        displayProducts(products);
        updateCart();
    } catch (error) {
        document.getElementById("productGrid").innerHTML =
            "<p>Unable to load products. Please refresh.</p>";
    }
}

// DISPLAY PRODUCTS

function displayProducts(items) {
    const grid = document.getElementById("productGrid");

    if (!items.length) {
        grid.innerHTML = "<p>No products found.</p>";
        return;
    }

    grid.innerHTML = items.map(product => `
        <div class="product-card">
            <img src="${product.image}"
                 alt="${product.name}"
                 onerror="this.src='https://placehold.co/400x400?text=Fashion'">

            <div class="product-info">
                <small>${product.category}</small>
                <h3>${product.name}</h3>
                <div class="price">
                    KSh ${product.price.toLocaleString()}
                </div>
                <button class="add-cart"
                    onclick="addToCart(${product.id})">
                    ADD TO CART
                </button>
            </div>
        </div>
    `).join("");
}

// SEARCH PRODUCTS

function searchProducts() {
    const query = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const results = products.filter(product =>
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );

    displayProducts(results);
}

// CATEGORY FILTER

function filterCategory(category) {
    const results = category === "All"
        ? products
        : products.filter(p => p.category === category);

    displayProducts(results);
}

// SORT PRODUCTS

function sortProducts() {
    const sort = document.getElementById("sortProducts").value;

    let sorted = [...products];

    if (sort === "low") {
        sorted.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        sorted.sort((a, b) => b.price - a.price);
    }

    displayProducts(sorted);
}

// ADD TO CART

function addToCart(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({...product, quantity: 1});
    }

    updateCart();
    alert(product.name + " added to your cart!");
}

// UPDATE CART

function updateCart() {
    localStorage.setItem("luzkuzCart", JSON.stringify(cart));

    const count = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    document.getElementById("cartCount").textContent = count;

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    document.getElementById("cartTotal").textContent =
        total.toLocaleString();

    const container = document.getElementById("cartItems");

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <h4>${item.name}</h4>
                <p>KSh ${item.price.toLocaleString()} × ${item.quantity}</p>
            </div>
            <button onclick="removeFromCart(${item.id})">
                Remove
            </button>
        </div>
    `).join("") || "<p>Your cart is empty.</p>";
}

// REMOVE FROM CART

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// OPEN/CLOSE CART

function toggleCart() {
    document.getElementById("cartPanel").classList.toggle("active");
    document.getElementById("cartOverlay").classList.toggle("active");
}

// CHECKOUT

async function checkout() {
    if (!cart.length) {
        alert("Your shopping cart is empty!");
        return;
    }

    const customerName = prompt("Enter your full name:");
    if (!customerName || !customerName.trim()) return;

    const phone = prompt("Enter your phone number:");
    if (!phone || !phone.trim()) return;

    const address = prompt("Enter your delivery address:");
    if (!address || !address.trim()) return;

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customerName,
                phone,
                address,
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            })
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        alert("Order placed successfully! Order ID: " + result.orderId);

        cart = [];
        updateCart();
        toggleCart();

    } catch (error) {
        alert(error.message || "Unable to place your order.");
    }
}

// NEWSLETTER

function subscribe(event) {
    event.preventDefault();
    alert("Thank you for subscribing to Luzkuz Apparel!");
    event.target.reset();
}

// INITIALIZE WEBSITE

loadProducts();
