const CART_STORAGE_KEY = "aurelle-cart";

// SELECTING MY HTML IDS AND CLASSES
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
        if (!Array.isArray(savedCart)) return [];

        return savedCart.map((item) => ({
            ...item,
            price: Number(item.price),
            quantity: Number(item.quantity)
        })).filter((item) =>
            Number.isFinite(item.price) &&
            Number.isFinite(item.quantity) &&
            item.quantity > 0
        );
    } catch {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(price) {
    const numericPrice = Number(price);
    return `GH\u20B5 ${(Number.isFinite(numericPrice) ? numericPrice : 0).toFixed(2)}`;
}

function renderCart() {
    const itemCount = cart.reduce((total, item) => total + Number(item.quantity), 0);
    const subtotal = cart.reduce((total, item) =>
        total + Number(item.price) * Number(item.quantity), 0);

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
        price.textContent = `${formatPrice(item.price)} × ${item.quantity} = ${formatPrice(item.price * item.quantity)}`;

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

const CATEGORY_META = {
    all: {
        heading: "Featured Products",
        subtitle: "Explore our selected fashion pieces."
    },
    bags: {
        heading: "Bags",
        subtitle: "Handbags, totes, backpacks, and everyday carry."
    },
    shoes: {
        heading: "Shoes",
        subtitle: "Sneakers, loafers, heels, and boots for every step."
    },
    clothing: {
        heading: "Clothing",
        subtitle: "Tailored silhouettes and everyday wardrobe staples."
    },
    accessories: {
        heading: "Accessories",
        subtitle: "Watches, jewelry, eyewear, and finishing details."
    }
};

let allProducts = [];
let activeCategory = "all";

function normalizeCategory(value) {
    const cleaned = String(value || "").replace(/^#/, "").trim().toLowerCase();
    if (cleaned === "clothings") return "clothing";
    return Object.prototype.hasOwnProperty.call(CATEGORY_META, cleaned) ? cleaned : "all";
}

function getCategoryFromLocation() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("category")) {
        return normalizeCategory(params.get("category"));
    }
    return normalizeCategory(window.location.hash);
}

function bindProductGridActions(container) {
    if (!container || container.dataset.cartBound === "true") return;
    container.dataset.cartBound = "true";

    container.addEventListener("click", (event) => {
        const button = event.target.closest(".product-card button");
        if (!button) return;

        const card = button.closest(".product-card");
        if (!card) return;

        const name = card.querySelector("h3").textContent.trim();
        const priceText = card.querySelector("strong").textContent;
        const price = Number(priceText.replace(/[^0-9.]/g, ""));
        const image = card.querySelector("img").src;
        const id = card.dataset.productId;
        const existingItem = cart.find((item) => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price: Number(price), image, quantity: 1 });
        }

        saveCart();
        renderCart();
        openCart();

        button.textContent = "Added";
        window.setTimeout(() => {
            button.textContent = "Add to Cart";
        }, 1000);
    });
}

function renderProducts(category = "all") {
    const container = document.querySelector(".products-container");
    if (!container) return;

    activeCategory = normalizeCategory(category);

    const heading = document.querySelector("#products-heading");
    const subtitle = document.querySelector("#products-subtitle");
    const meta = CATEGORY_META[activeCategory] || CATEGORY_META.all;
    if (heading) heading.textContent = meta.heading;
    if (subtitle) subtitle.textContent = meta.subtitle;

    document.querySelectorAll(".category-filter").forEach((button) => {
        const isSelected = button.dataset.category === activeCategory;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });

    const visibleProducts = activeCategory === "all"
        ? allProducts
        : allProducts.filter((product) => product.category === activeCategory);

    container.replaceChildren();

    if (visibleProducts.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No products available in this category yet.";
        container.append(empty);
        return;
    }

    visibleProducts.forEach((product) => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.dataset.productId = `product-${product.id}`;
        card.dataset.category = product.category;

        const image = document.createElement("img");
        image.src = product.resolvedImage;
        image.alt = product.name;
        image.loading = "lazy";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description;

        const price = document.createElement("strong");
        price.textContent = formatPrice(product.price);

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Add to Cart";

        card.append(image, name, description, price, button);
        container.append(card);
    });

    bindProductGridActions(container);
}

function selectCategory(category, { scrollToProducts = false, updateHash = false } = {}) {
    const normalized = normalizeCategory(category);
    renderProducts(normalized);

    if (updateHash) {
        const nextHash = normalized === "all" ? "#products-section" : `#${normalized}`;
        if (window.location.hash !== nextHash) {
            history.replaceState(null, "", nextHash);
        }
    }

    if (scrollToProducts) {
        const productsSection = document.querySelector("#products-section");
        if (productsSection) {
            productsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }
}

function deduplicateById(items, category, jsonUrl) {
    const seen = new Set();
    return items.reduce((list, product) => {
        if (!product || seen.has(product.id)) return list;
        seen.add(product.id);
        list.push({
            ...product,
            category,
            resolvedImage: new URL(product.image, jsonUrl).href
        });
        return list;
    }, []);
}

async function loadProducts() {
    const container = document.querySelector(".products-container");
    if (!container) return;

    try {
        const script = document.querySelector('script[src$="/js/main.js"], script[src="js/main.js"]');
        const jsonUrl = script
            ? new URL("products.json", script.src)
            : new URL("js/products.json", document.baseURI);
        const response = await fetch(jsonUrl);
        if (!response.ok) throw new Error("Could not load products.");

        const data = await response.json();
        allProducts = [
            ...deduplicateById(data.bags || [], "bags", jsonUrl),
            ...deduplicateById(data.shoes || [], "shoes", jsonUrl),
            ...deduplicateById(data.clothings || [], "clothing", jsonUrl),
            ...deduplicateById(data.accessories || [], "accessories", jsonUrl)
        ];

        const initialCategory = getCategoryFromLocation();
        renderProducts(initialCategory);

        if (initialCategory !== "all") {
            const productsSection = document.querySelector("#products-section");
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }
    } catch (error) {
        container.textContent = "Products could not be loaded.";
        console.error(error);
    }
}

document.querySelectorAll('#category-container .category-card[data-category]').forEach((card) => {
    card.addEventListener("click", (event) => {
        event.preventDefault();
        selectCategory(card.dataset.category, { scrollToProducts: true, updateHash: true });
    });
});

document.querySelectorAll(".category-filter[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
        selectCategory(button.dataset.category, { updateHash: true });
    });
});

window.addEventListener("hashchange", () => {
    const hashCategory = normalizeCategory(window.location.hash);
    if (window.location.hash === "#products-section") {
        selectCategory("all");
        return;
    }
    if (hashCategory !== "all") {
        selectCategory(hashCategory, { scrollToProducts: true });
    }
});

document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
        const menuToggle = document.querySelector("#menu-toggle");
        if (menuToggle) menuToggle.checked = false;
    });
});

const newsletterForm = document.querySelector("#newsletter-form");
const newsletterStatus = document.querySelector("#newsletter-status");

if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!newsletterForm.reportValidity()) return;

        newsletterStatus.textContent = "Thank you for subscribing to Aurelle updates.";
        newsletterStatus.hidden = false;
        newsletterForm.reset();
    });
}

function initReviewsCarousel() {
    const carousel = document.querySelector("#reviews-carousel");
    const track = document.querySelector("#reviews-track");
    const dotsContainer = document.querySelector("#reviews-dots");
    const prevButton = document.querySelector("#reviews-prev");
    const nextButton = document.querySelector("#reviews-next");
    if (!carousel || !track || !dotsContainer) return;

    const originalCards = Array.from(track.querySelectorAll(".review-card"));
    const total = originalCards.length;
    if (total === 0) return;

    // Clone leading cards so forward looping wraps without jumping backwards.
    const cloneCount = Math.min(3, total);
    for (let i = 0; i < cloneCount; i += 1) {
        const clone = originalCards[i].cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.append(clone);
    }

    const dotButtons = originalCards.map((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "review-dot";
        dot.setAttribute("aria-label", `Show review ${index + 1}`);
        dot.addEventListener("click", () => {
            goToSlide(index);
            restartAutoplay();
        });
        dotsContainer.append(dot);
        return dot;
    });

    let currentIndex = 0;
    let autoplayTimer = null;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function getStepWidth() {
        const firstCard = track.querySelector(".review-card");
        if (!firstCard) return 0;
        const gap = parseFloat(window.getComputedStyle(track).gap) || 0;
        return firstCard.getBoundingClientRect().width + gap;
    }

    function updateDots(activeIndex) {
        const normalized = ((activeIndex % total) + total) % total;
        dotButtons.forEach((dot, idx) => {
            const isActive = idx === normalized;
            dot.classList.toggle("is-active", isActive);
            dot.setAttribute("aria-current", isActive ? "true" : "false");
        });
    }

    function applyTransform(animate = true) {
        track.style.transition = animate ? "" : "none";
        track.style.transform = `translateX(-${currentIndex * getStepWidth()}px)`;
        updateDots(currentIndex);
    }

    function goToSlide(nextIndex, animate = true) {
        currentIndex = nextIndex;
        applyTransform(animate);
    }

    function nextSlide() {
        if (currentIndex >= total) {
            currentIndex = 0;
            applyTransform(false);
            track.getBoundingClientRect();
        }
        goToSlide(currentIndex + 1, true);
    }

    function prevSlide() {
        if (currentIndex <= 0) {
            currentIndex = total;
            applyTransform(false);
            track.getBoundingClientRect();
        }
        goToSlide(currentIndex - 1, true);
    }

    track.addEventListener("transitionend", () => {
        if (currentIndex >= total) {
            currentIndex = currentIndex % total;
            applyTransform(false);
        }
    });

    function stopAutoplay() {
        if (autoplayTimer) {
            window.clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    function startAutoplay() {
        if (prefersReducedMotion || autoplayTimer) return;
        autoplayTimer = window.setInterval(nextSlide, 3600);
    }

    function restartAutoplay() {
        stopAutoplay();
        startAutoplay();
    }

    if (prevButton) {
        prevButton.addEventListener("click", () => {
            prevSlide();
            restartAutoplay();
        });
    }

    if (nextButton) {
        nextButton.addEventListener("click", () => {
            nextSlide();
            restartAutoplay();
        });
    }

    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);
    carousel.addEventListener("focusin", stopAutoplay);
    carousel.addEventListener("focusout", startAutoplay);
    window.addEventListener("resize", () => applyTransform(false));

    applyTransform(false);
    startAutoplay();
}

renderCart();
initReviewsCarousel();
loadProducts();
