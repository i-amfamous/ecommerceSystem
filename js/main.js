const CART_STORAGE_KEY = "aurelle-cart";

const cartTrigger = document.querySelector("#cart-trigger");
const cartPanel = document.querySelector("#cart-panel");
const cartBackdrop = document.querySelector("#cart-backdrop");
const cartClose = document.querySelector("#cart-close");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-panel-footer");
const cartCount = document.querySelector("#cart-count");
const cartItemTotal = document.querySelector("#cart-item-total");
const cartSubtotal = document.querySelector("#cart-subtotal");

let cart = loadCart();

function loadCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
        return Array.isArray(savedCart) ? savedCart : [];
    } catch {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(price) {
    return `GH\u20B5 ${price.toFixed(2)}`;
}

function renderCart() {
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

    cartCount.textContent = itemCount;
    cartTrigger.setAttribute(
        "aria-label",
        `Open shopping cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
    );
    cartItemTotal.textContent = `(${itemCount})`;
    cartSubtotal.textContent = formatPrice(subtotal);

    const isEmpty = cart.length === 0;
    cartEmpty.hidden = !isEmpty;
    cartFooter.hidden = isEmpty;
    cartItems.replaceChildren();

    cart.forEach((item) => {
        const listItem = document.createElement("li");
        listItem.className = "cart-item";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = formatPrice(item.price);

        details.append(name, price);

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.className = "cart-quantity-button";
        decreaseButton.dataset.action = "decrease";
        decreaseButton.dataset.id = item.id;
        decreaseButton.setAttribute("aria-label", `Decrease ${item.name} quantity`);
        decreaseButton.textContent = "\u2212";

        const quantity = document.createElement("span");
        quantity.className = "cart-item-quantity";
        quantity.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.className = "cart-quantity-button";
        increaseButton.dataset.action = "increase";
        increaseButton.dataset.id = item.id;
        increaseButton.setAttribute("aria-label", `Increase ${item.name} quantity`);
        increaseButton.textContent = "+";

        controls.append(decreaseButton, quantity, increaseButton);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "cart-remove";
        removeButton.dataset.action = "remove";
        removeButton.dataset.id = item.id;
        removeButton.textContent = "Remove";

        actions.append(controls, removeButton);
        listItem.append(image, details, actions);
        cartItems.append(listItem);
    });
}

function openCart() {
    cartBackdrop.hidden = false;
    cartPanel.hidden = false;
    document.body.classList.add("cart-open");
    cartTrigger.setAttribute("aria-expanded", "true");
    cartClose.focus();
}

function closeCart() {
    cartBackdrop.hidden = true;
    cartPanel.hidden = true;
    document.body.classList.remove("cart-open");
    cartTrigger.setAttribute("aria-expanded", "false");
    cartTrigger.focus();
}

cartTrigger.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !cartPanel.hidden) {
        closeCart();
    }
});

cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const item = cart.find((cartItem) => cartItem.id === button.dataset.id);
    if (!item) return;

    if (button.dataset.action === "increase") {
        item.quantity += 1;
    } else if (button.dataset.action === "decrease") {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            cart = cart.filter((cartItem) => cartItem.id !== item.id);
        }
    } else if (button.dataset.action === "remove") {
        cart = cart.filter((cartItem) => cartItem.id !== item.id);
    }

    saveCart();
    renderCart();
});

document.querySelectorAll(".product-card").forEach((card) => {
    const button = card.querySelector("button");
    if (!button) return;

    button.addEventListener("click", () => {
        const name = card.querySelector("h3").textContent.trim();
        const priceText = card.querySelector("p").textContent;
        const price = Number(priceText.replace(/[^0-9.]/g, ""));
        const image = new URL(card.querySelector("img").getAttribute("src"), document.baseURI).href;
        const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const existingItem = cart.find((item) => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, image, quantity: 1 });
        }

        saveCart();
        renderCart();
        openCart();

        button.textContent = "Added";
        window.setTimeout(() => {
            button.textContent = "Add to Cart";
        }, 1000);
    });
});

document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
        const menuToggle = document.querySelector("#menu-toggle");
        if (menuToggle) menuToggle.checked = false;
    });
});

renderCart();
