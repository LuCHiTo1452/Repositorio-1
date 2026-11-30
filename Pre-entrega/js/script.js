let shoppingCard = JSON.parse(localStorage.getItem("shoppingCard")) || [];
const countElement = document.getElementById("count");

function formatPrice(price) {
    return `$ ${Number(price).toLocaleString("es-AR")}`;
}
function updateCount() {
    const totalProducts = shoppingCard.reduce((total, product) => {
        return total + Number(product.quantity || 0);
    }, 0);

    if (countElement) {
        countElement.textContent = totalProducts;
    }
    localStorage.setItem("productCount", totalProducts);
}

function saveCart() {
    localStorage.setItem("shoppingCard", JSON.stringify(shoppingCard));
    updateCount();
}
function calculateTotal() {
    return shoppingCard.reduce((total, product) => {
        return total + Number(product.price) * Number(product.quantity);
    }, 0);
}
updateCount();
const productContainer = document.getElementById("product-container");
const loadingMessage = document.getElementById("loading-message");
async function getProducts() {
    try {
        const response = await fetch("../data/products.json");

        if (!response.ok) {
            throw new Error("No se pudieron obtener los productos");
        }

        const products = await response.json();

        showProducts(products);

    } catch (error) {
        console.error("Error al cargar productos:", error);
        if (loadingMessage) {
            loadingMessage.textContent =
                "No se pudieron cargar los productos.";
        }
    }
}
function showProducts(products) {
    if (!productContainer) {
        return;
    }

    productContainer.innerHTML = "";
    const fragment = document.createDocumentFragment();
    products.forEach(product => {
        const card = document.createElement("article");
        card.classList.add("product-card");

        card.innerHTML = `
            <img
                src="${product.thumbnail}"
                alt="${product.title}"
                class="product-img"
                loading="lazy"
            >
            <div class="product-content">
                <span class="product-category">
                    ${product.category}
                </span>

                <h2 class="product-title">
                    ${product.title}
                </h2>

                <p class="product-description">
                    ${product.description}
                </p>

                <p class="product-price">
                    Precio: ${formatPrice(product.price)}
                </p>

                <button
                    class="product-button"
                    data-id="${product.id}"
                    type="button"
                >
                    Agregar al carrito
                </button>

            </div>
        `;
        fragment.appendChild(card);
    });
    productContainer.appendChild(fragment);
}o
if (productContainer) {
    getProducts();
}

if (productContainer) {
    productContainer.addEventListener("click", async function (event) {
        const button = event.target.closest(".product-button");
        if (!button) {
            return;
        }

        const productId = Number(button.dataset.id);
        const productCard = button.closest(".product-card");
        const title = productCard
            .querySelector(".product-title")
            .textContent.trim();

        const priceText = productCard
            .querySelector(".product-price")
            .textContent;
        const price = Number(priceText.replace(/[^\d]/g, ""));
        const image = productCard
            .querySelector(".product-img")
            .src;

        const existingProduct = shoppingCard.find(product => {
            return Number(product.id) === productId;
        });
        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            const newProduct = {
                id: productId,
                title: title,
                price: price,
                thumbnail: image,
                quantity: 1
            };
            shoppingCard.push(newProduct);
        }
        saveCart();
        alert("Producto agregado al carrito");
    });
}
const cartProducts = document.getElementById("cart-products");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");
function updateCart() {
    if (!cartProducts || !cartTotal || !checkoutButton) {
        return;
    }
    cartProducts.innerHTML = "";

    if (shoppingCard.length === 0) {
        cartProducts.innerHTML = `
            <p>Tu carrito está vacío.</p>
            <a href="./productos.html">Ver productos</a>
        `;
        cartTotal.textContent = formatPrice(0);
        checkoutButton.disabled = true;
        localStorage.setItem("productCount", 0);
        return;
    }

    checkoutButton.disabled = false;
    shoppingCard.forEach(product => {
        const cartItem = document.createElement("article");
        cartItem.classList.add("carrito-producto");
        cartItem.innerHTML = `
            <img
                src="${product.thumbnail}"
                alt="${product.title}"
                class="carrito-img"
            >
            <div class="carrito-info">
                <h2>${product.title}</h2>
                <p>Precio: ${formatPrice(product.price)}</p>
                <div class="carrito-cantidad">

                    <button
                        class="quantity-button"
                        data-id="${product.id}"
                        data-action="decrease"
                        type="button"
                        aria-label="Disminuir cantidad"
                    >
                        -
                    </button>
                    <span>${product.quantity}</span>
                    <button
                        class="quantity-button"
                        data-id="${product.id}"
                        data-action="increase"
                        type="button"
                        aria-label="Aumentar cantidad"
                    >
                        +
                    </button>
                </div>
                <p>
                    Subtotal:
                    ${formatPrice(product.price * product.quantity)}
                </p>

                <button
                    class="remove-button"
                    data-id="${product.id}"
                    type="button"
                >
                    Eliminar
                </button>

            </div>
        `;
        cartProducts.appendChild(cartItem);
    });
    cartTotal.textContent = formatPrice(calculateTotal());
    updateCount();
}
if (cartProducts) {
    cartProducts.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (!button) {
            return;
        }
        const productId = Number(button.dataset.id);

        if (!productId) {
            return;
        }
        const product = shoppingCard.find(item => {
            return Number(item.id) === productId;
        });
        if (!product) {
            return;
        }
        if (button.classList.contains("quantity-button")) {
            const action = button.dataset.action;

            if (action === "increase") {
                product.quantity++;
            }
            if (action === "decrease") {
                product.quantity--;

                if (product.quantity <= 0) {
                    shoppingCard = shoppingCard.filter(item => {
                        return Number(item.id) !== productId;
                    });
                }
            }
            saveCart();
            updateCart();
        }
        if (button.classList.contains("remove-button")) {
            shoppingCard = shoppingCard.filter(item => {
                return Number(item.id) !== productId;
            });

            saveCart();
            updateCart();
        }
    });
}

if (checkoutButton) {
    checkoutButton.addEventListener("click", function () {
        if (shoppingCard.length === 0) {
            return;
        }
        const confirmPurchase = confirm(
            `¿Querés confirmar la compra por ${formatPrice(calculateTotal())}?`
        );
        if (confirmPurchase) {
            alert("¡Compra realizada con éxito!");
            shoppingCard = [];

            localStorage.setItem(
                "shoppingCard",
                JSON.stringify(shoppingCard)
            );
            localStorage.setItem("productCount", 0);
            updateCart();
        }
    });
}
if (cartProducts) {
    updateCart();
}
const contactForm = document.getElementById("contact-form");
const nameInput = document.getElementById("nombre");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("mensaje");
const formMessage = document.getElementById("form-message");
if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        formMessage.textContent = "";

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();
        if (name === "") {
            event.preventDefault();
            formMessage.textContent =
                "Por favor, ingresá tu nombre.";

            nameInput.focus();

            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            event.preventDefault();

            formMessage.textContent =
                "Ingresá un correo electrónico válido.";
            emailInput.focus();
            return;
        }
        if (message === "") {
            event.preventDefault();

            formMessage.textContent =
                "Por favor, escribí un mensaje.";
            messageInput.focus();
            return;
        }
        formMessage.textContent =
            "Datos correctos. Enviando mensaje...";
    });
}