const API_URL = 'http://localhost:5005/api';
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function getUserId() {
    let userId = localStorage.getItem('userId');
    if (!userId) {
        userId = `user_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('userId', userId);
    }
    return userId;
}

function updateCartCount() {
    const countElement = document.getElementById('cartCount');
    if (countElement) {
        countElement.textContent = cart.reduce((acc, item) => acc + item.qty, 0);
    }
}

function loadSavedShippingAddress() {
    const saved = localStorage.getItem('shippingAddress');
    if (!saved) return;

    try {
        const data = JSON.parse(saved);
        const addressEl = document.getElementById('shipAddress');
        const cityEl = document.getElementById('shipCity');
        const postalEl = document.getElementById('shipPostalCode');
        const countryEl = document.getElementById('shipCountry');
        if (addressEl) addressEl.value = data.address || '';
        if (cityEl) cityEl.value = data.city || '';
        if (postalEl) postalEl.value = data.postalCode || '';
        if (countryEl) countryEl.value = data.country || '';
    } catch (error) {
        console.error('Error loading shipping address', error);
    }
}

function getShippingAddressFromForm() {
    const addressEl = document.getElementById('shipAddress');
    const cityEl = document.getElementById('shipCity');
    const postalEl = document.getElementById('shipPostalCode');
    const countryEl = document.getElementById('shipCountry');

    if (!addressEl || !cityEl || !postalEl || !countryEl) return null;

    const shippingAddress = {
        address: addressEl.value.trim(),
        city: cityEl.value.trim(),
        postalCode: postalEl.value.trim(),
        country: countryEl.value.trim()
    };

    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.country) {
        return null;
    }

    return shippingAddress;
}

async function fetchProducts(keyword = '') {
    try {
        const url = keyword ? `${API_URL}/products?keyword=${keyword}` : `${API_URL}/products`;
        const response = await fetch(url);
        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error fetching products', error);
    }
}

function displayProducts(products) {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.imageUrl || 'https://via.placeholder.com/150'}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>$${product.price.toFixed(2)}</p>
            <button onclick="addToCart('${product._id}', '${product.name.replace(/'/g, "\\'")}', ${product.price}, '${product.imageUrl || 'https://via.placeholder.com/150'}')" class="btn">Add to Cart</button>
        `;
        grid.appendChild(card);
    });
}

window.addToCart = function(id, name, price, image) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ id, name, price, image, qty: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert(name + ' added to cart!');
}

window.searchProducts = function() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        fetchProducts(searchInput.value);
    }
}

function renderCartItems() {
    const container = document.getElementById('cartContainer');
    const totalEl = document.getElementById('cartTotal');
    const btn = document.getElementById('checkout-button');
    if (!container) return;

    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 2rem;">Your cart is empty.</p>';
        if (totalEl) totalEl.innerText = '';
        if (btn) btn.style.display = 'none';
        return;
    }

    let total = 0;
    cart.forEach(item => {
        total += item.price * item.qty;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" width="80" style="border-radius:8px">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)} x ${item.qty}</p>
            </div>
            <div class="cart-item-action">
                <button class="btn btn-secondary" onclick="decreaseCartItem('${item.id}')">-1</button>
                <button class="btn btn-danger" onclick="removeFromCart('${item.id}')">Remove</button>
            </div>
        `;
        container.appendChild(itemDiv);
    });

    if (totalEl) totalEl.innerText = `Total: $${total.toFixed(2)}`;
    if (btn) btn.style.display = 'inline-block';
}

window.removeFromCart = function(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}

window.decreaseCartItem = function(id) {
    const existingItem = cart.find(item => item.id === id);
    if (!existingItem) return;

    if (existingItem.qty > 1) {
        existingItem.qty -= 1;
    } else {
        cart = cart.filter(item => item.id !== id);
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}

async function fetchAdminProducts() {
    const adminGrid = document.getElementById('adminGrid');
    if (!adminGrid) return;

    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();

        adminGrid.innerHTML = '';

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${product.imageUrl || 'https://via.placeholder.com/150'}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>$${product.price.toFixed(2)}</p>
                <div class="admin-actions">
                    <button class="btn" onclick="startEditProduct('${product._id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteProduct('${product._id}')">Delete</button>
                </div>
            `;
            adminGrid.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching admin products', error);
    }
}

window.startEditProduct = function(id) {
    window.location.href = `admin-edit.html?id=${id}`;
}

window.deleteProduct = async function(id) {
    try {
        const response = await fetch(`${API_URL}/products/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchAdminProducts();
            if (document.getElementById('productGrid')) {
                fetchProducts();
            }
        }
    } catch (error) {
        console.error('Error deleting product', error);
    }
}

async function loadEditProductScreen() {
    const editForm = document.getElementById('editProductForm');
    if (!editForm) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) {
        alert('Product id is missing.');
        window.location.href = 'admin.html';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${id}`);
        if (!response.ok) {
            alert('Product not found.');
            window.location.href = 'admin.html';
            return;
        }

        const product = await response.json();
        document.getElementById('editName').value = product.name;
        document.getElementById('editDescription').value = product.description;
        document.getElementById('editPrice').value = product.price;
        document.getElementById('editImageUrl').value = product.imageUrl;
        document.getElementById('editCategory').value = product.category;
        document.getElementById('editStockCount').value = product.stockCount;

        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('editName').value,
                description: document.getElementById('editDescription').value,
                price: Number(document.getElementById('editPrice').value),
                imageUrl: document.getElementById('editImageUrl').value,
                category: document.getElementById('editCategory').value,
                stockCount: Number(document.getElementById('editStockCount').value)
            };

            const saveBtn = document.getElementById('saveEditBtn');
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.textContent = 'Saving...';
            }

            const updateResponse = await fetch(`${API_URL}/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (updateResponse.ok) {
                alert('Product updated successfully!');
                window.location.href = 'admin.html';
            } else {
                alert('Failed to update product.');
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.textContent = 'Save Changes';
                }
            }
        });
    } catch (error) {
        console.error('Error loading edit screen', error);
    }
}

async function handleStripeCheckout() {
    if (cart.length === 0) return alert('Cart is empty');

    const shippingAddress = getShippingAddressFromForm();
    if (!shippingAddress) {
        alert('Please fill in all shipping address fields.');
        return;
    }

    localStorage.setItem('shippingAddress', JSON.stringify(shippingAddress));

    const btn = document.getElementById('checkout-button');
    btn.innerText = 'Redirecting to Stripe...';
    btn.disabled = true;

    const itemsPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    localStorage.setItem('pendingOrder', JSON.stringify({
        userId: getUserId(),
        orderItems: cart.map(item => ({
            name: item.name,
            qty: item.qty,
            image: item.image,
            price: item.price,
            product: item.id
        })),
        shippingAddress,
        paymentMethod: 'Stripe',
        itemsPrice,
        taxPrice: 0,
        shippingPrice: 0,
        totalPrice: itemsPrice
    }));

    try {
        const response = await fetch(`${API_URL}/payment/create-checkout-session`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: cart })
        });
        const data = await response.json();
        
        if (data.url) {
            window.location.href = data.url;
        } else {
            console.error('No session', data);
            alert('Checkout session failed');
            btn.innerText = 'Checkout via Stripe';
            btn.disabled = false;
        }
    } catch (error) {
        console.error('Checkout error:', error);
        btn.innerText = 'Checkout via Stripe';
        btn.disabled = false;
    }
}

async function createOrderFromPendingPayment() {
    if (!window.location.pathname.includes('success.html')) return;

    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    const pendingOrder = localStorage.getItem('pendingOrder');
    if (!pendingOrder || !sessionId) {
        localStorage.removeItem('cart');
        cart = [];
        updateCartCount();
        return;
    }

    const processedKey = `orderProcessed_${sessionId}`;
    if (localStorage.getItem(processedKey) === 'true') {
        localStorage.removeItem('cart');
        cart = [];
        updateCartCount();
        return;
    }

    try {
        const payload = JSON.parse(pendingOrder);

        const sessionResponse = await fetch(`${API_URL}/payment/checkout-session/${sessionId}`);
        const sessionData = await sessionResponse.json();

        payload.stripeSessionId = sessionId;
        payload.customerEmail = (sessionData.customerEmail || '').toLowerCase();
        payload.paymentResult = {
            id: sessionData.id,
            status: sessionData.paymentStatus,
            email_address: sessionData.customerEmail || ''
        };

        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            localStorage.setItem(processedKey, 'true');
            if (payload.customerEmail) {
                localStorage.setItem('lastOrderEmail', payload.customerEmail);
            }
            localStorage.removeItem('pendingOrder');
            localStorage.removeItem('cart');
            cart = [];
            updateCartCount();
        }
    } catch (error) {
        console.error('Error creating order after Stripe success', error);
    }
}

async function fetchMyOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;

    try {
        const response = await fetch(`${API_URL}/orders/myorders/${getUserId()}`);
        const orders = await response.json();

        if (!orders.length) {
            ordersList.innerHTML = '<p>No orders history found.</p>';
            return;
        }

        ordersList.innerHTML = '';
        orders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'cart-item';
            const itemsHtml = order.orderItems
                .map(item => `<li>${item.name} x ${item.qty} - $${(item.price * item.qty).toFixed(2)}</li>`)
                .join('');

            orderCard.innerHTML = `
                <div class="cart-item-details">
                    <h4>Order #${order._id}</h4>
                    <p>Total: $${order.totalPrice.toFixed(2)} | ${new Date(order.createdAt).toLocaleString()}</p>
                    <p>Ship to: ${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}</p>
                    <ul>${itemsHtml}</ul>
                </div>
            `;
            ordersList.appendChild(orderCard);
        });
    } catch (error) {
        console.error('Error fetching orders', error);
    }
}

async function fetchOrdersByEmail(email) {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;

    try {
        const response = await fetch(`${API_URL}/orders/by-email/${encodeURIComponent(email)}`);
        const orders = await response.json();

        if (!orders.length) {
            ordersList.innerHTML = '<p>No orders found for this email.</p>';
            return;
        }

        ordersList.innerHTML = '';
        orders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'cart-item';
            const itemsHtml = order.orderItems
                .map(item => `<li>${item.name} x ${item.qty} - $${(item.price * item.qty).toFixed(2)}</li>`)
                .join('');

            orderCard.innerHTML = `
                <div class="cart-item-details">
                    <h4>Order #${order._id}</h4>
                    <p>Email: ${order.customerEmail} | Total: $${order.totalPrice.toFixed(2)} | ${new Date(order.createdAt).toLocaleString()}</p>
                    <p>Ship to: ${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}</p>
                    <ul>${itemsHtml}</ul>
                </div>
            `;
            ordersList.appendChild(orderCard);
        });
    } catch (error) {
        console.error('Error fetching orders by email', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();

    if (document.getElementById('productGrid')) {
        fetchProducts();
    }

    if (document.getElementById('cartContainer')) {
        renderCartItems();
        loadSavedShippingAddress();
    }

    if (document.getElementById('adminGrid')) {
        fetchAdminProducts();
    }
    
    const checkoutBtn = document.getElementById('checkout-button');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleStripeCheckout);
    }

    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const product = {
                name: document.getElementById('addName').value,
                description: document.getElementById('addDescription').value,
                price: Number(document.getElementById('addPrice').value),
                imageUrl: document.getElementById('addImageUrl').value,
                category: document.getElementById('addCategory').value,
                stockCount: Number(document.getElementById('addStockCount').value)
            };
            try {
                const res = await fetch(`${API_URL}/products`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(product)
                });
                if(res.ok) {
                    alert('Product added successfully!');
                    addProductForm.reset();
                    fetchAdminProducts();
                    if (document.getElementById('productGrid')) {
                        fetchProducts();
                    }
                }
            } catch(err) {
                console.error(err);
            }
        });
    }
    
    if (window.location.pathname.includes('success.html')) {
        createOrderFromPendingPayment();
    }

    if (document.getElementById('ordersList')) {
        fetchMyOrders();

        const ordersEmailForm = document.getElementById('ordersEmailForm');
        const ordersEmailInput = document.getElementById('ordersEmail');
        const lastOrderEmail = localStorage.getItem('lastOrderEmail');
        if (ordersEmailInput && lastOrderEmail) {
            ordersEmailInput.value = lastOrderEmail;
        }

        if (ordersEmailForm) {
            ordersEmailForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = ordersEmailInput.value.trim().toLowerCase();
                if (!email) return;
                fetchOrdersByEmail(email);
            });
        }
    }

    loadEditProductScreen();
});