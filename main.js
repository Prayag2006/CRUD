let products = [];
let cart = [];
let editId = null;

const cartIcon = document.getElementById('cartIcon');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.querySelector('.cart-count');
const productsContainer = document.getElementById('productsContainer');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const submitProduct = document.getElementById('submitProduct');

// ---- LOCAL STORAGE HELPERS ----
function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}

function loadProducts() {
    const stored = localStorage.getItem("products");
    if (stored) {
        products = JSON.parse(stored);
    } else {
        // initial default products
        products = [
            { id: 1, name: "Nike Air Max 270", description: "Ultra-comfortable sneakers.", price: 129.99, originalPrice: 159.99, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=60" },
            { id: 2, name: "Adidas Ultraboost 22", description: "Boost your running game.", price: 149.99, originalPrice: 179.99, image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=500&q=60" },
            { id: 3, name: "Puma RS-X Reinvention", description: "Bold design with comfort.", price: 119.99, originalPrice: 139.99, image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=500&q=60" }
        ];
    }
}

function init() {
    loadProducts();
    renderProducts();
    updateCartUI();

    cartIcon.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartSidebar);
    overlay.addEventListener('click', closeCartSidebar);
    searchInput.addEventListener('input', handleSearch);
    submitProduct.addEventListener('click', addOrUpdateProduct);
}

// ---- RENDER PRODUCTS ----
function renderProducts(list = products) {
    productsContainer.innerHTML = '';

    list.forEach(product => {
        const discount = calculateDiscount(product.originalPrice, product.price);
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    <span class="current-price">$${product.price.toFixed(2)}</span>
                    <span class="original-price">$${product.originalPrice.toFixed(2)}</span>
                    ${discount > 0 ? `<span class="discount">${discount}% OFF</span>` : ''}
                </div>
                <div class="product-actions">
                    <button class="add-to-cart" data-id="${product.id}"><i class="fas fa-shopping-cart"></i> Add</button>
                    <button class="btn btn-sm btn-warning edit" onclick="editProduct(${product.id})">Edit</button>
                    <button class="btn btn-sm btn-danger delete" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </div>
        `;
        productsContainer.appendChild(card);
    });

    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => addToCart(parseInt(btn.dataset.id)));
    });
}

function calculateDiscount(original, current) {
    return Math.round(((original - current) / original) * 100);
}

// ---- CART ----
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    cartCount.textContent = cart.reduce((sum, i) => sum + i.quantity, 0);
    cartItems.innerHTML = '';
    let total = 0;
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart-message">Your cart is empty</div>';
    } else {
        cart.forEach(item => {
            total += item.price * item.quantity;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <img src="${item.image}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</div>
                </div>
                <div class="cart-item-remove" onclick="removeFromCart(${item.id})"><i class="fas fa-times"></i></div>
            `;
            cartItems.appendChild(div);
        });
    }
    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    updateCartUI();
}

function openCart() {
    cartSidebar.classList.add('open');
    overlay.classList.add('active');
}
function closeCartSidebar() {
    cartSidebar.classList.remove('open');
    overlay.classList.remove('active');
}

// ---- SEARCH ----
function handleSearch() {
    const q = searchInput.value.toLowerCase();
    searchResults.innerHTML = '';
    const filtered = products.filter(p => p.name.toLowerCase().includes(q));
    if (filtered.length === 0) {
        searchResults.innerHTML = '<div class="search-item">No products found</div>';
        return;
    }
    filtered.forEach(p => {
        const div = document.createElement('div');
        div.className = 'search-item';
        div.textContent = p.name;
        div.onclick = () => {
            searchInput.value = '';
            renderProducts([p]); // show single product
        };
        searchResults.appendChild(div);
    });
}

// ---- ADD OR EDIT ----
function addOrUpdateProduct() {
    const name = document.getElementById('productName').value;
    const desc = document.getElementById('productDescription').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const image = document.getElementById('productImage').value;

    if (!name || !desc || !price || !image) {
        alert('Fill all fields');
        return;
    }

    if (editId) {
        // update
        const prod = products.find(p => p.id === editId);
        prod.name = name;
        prod.description = desc;
        prod.price = price;
        prod.originalPrice = price * 1.2;
        prod.image = image;
        editId = null;
    } else {
        // new
        const newProduct = {
            id: Date.now(),
            name,
            description: desc,
            price,
            originalPrice: price * 1.2,
            image
        };
        products.push(newProduct);
    }

    saveProducts();
    renderProducts();
    document.getElementById('addProductForm').reset();
    bootstrap.Modal.getInstance(document.getElementById('addProductModal')).hide();
}

function editProduct(id) {
    const p = products.find(prod => prod.id === id);
    if (!p) return;
    editId = id;
    document.getElementById('productName').value = p.name;
    document.getElementById('productDescription').value = p.description;
    document.getElementById('productPrice').value = p.price;
    document.getElementById('productImage').value = p.image;
    new bootstrap.Modal(document.getElementById('addProductModal')).show();
}

// ---- SORTING ----
const sortSelect = document.getElementById('sortSelect');

if (sortSelect) {
    sortSelect.addEventListener('change', () => {
        let sorted = [...products];
        if (sortSelect.value === 'low-high') {
            sorted.sort((a, b) => a.price - b.price);
        } else if (sortSelect.value === 'high-low') {
            sorted.sort((a, b) => b.price - a.price);
        }
        renderProducts(sorted);
    });
}


function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    products = products.filter(p => p.id !== id);
    saveProducts();
    renderProducts();
}

// ✅ Expose functions for inline onclick
window.deleteProduct = deleteProduct;
window.editProduct = editProduct;
window.removeFromCart = removeFromCart;

document.addEventListener('DOMContentLoaded', init);