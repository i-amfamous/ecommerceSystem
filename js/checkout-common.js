(function () {
    const CART_STORAGE_KEY = "aurelle-cart";
    const CHECKOUT_STORAGE_KEY = "aurelle-checkout";

    function readCart() {
        try {
            const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
            if (!Array.isArray(savedCart)) return [];

            return savedCart.filter((item) =>
                item &&
                typeof item.name === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isFinite(Number(item.quantity)) &&
                Number(item.quantity) > 0
            ).map((item) => ({
                ...item,
                price: Number(item.price),
                quantity: Math.floor(Number(item.quantity))
            })).filter((item) => item.quantity > 0);
        } catch (error) {
            console.error("Could not read the saved cart.", error);
            return [];
        }
    }

    function clearCart() {
        localStorage.removeItem(CART_STORAGE_KEY);
    }

    function readCheckoutDetails() {
        try {
            const savedDetails = JSON.parse(localStorage.getItem(CHECKOUT_STORAGE_KEY));
            if (!savedDetails || typeof savedDetails !== "object") return null;
            return savedDetails;
        } catch (error) {
            console.error("Could not read checkout details.", error);
            return null;
        }
    }

    function saveCheckoutDetails(details) {
        localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(details));
    }

    function clearCheckoutDetails() {
        localStorage.removeItem(CHECKOUT_STORAGE_KEY);
    }

    function formatPrice(price) {
        return `GH\u20B5 ${Number(price).toFixed(2)}`;
    }

    function getCartSubtotal(cart) {
        return cart.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    function getDeliveryLabel(deliveryFee) {
        return Number(deliveryFee) === 25
            ? "Express delivery \u00B7 1 to 2 business days \u00B7 GH\u20B5 25.00"
            : "Standard delivery \u00B7 3 to 5 business days \u00B7 Free";
    }

    function getPaymentLabel(paymentValue) {
        return paymentValue === "card"
            ? "Debit or credit card (Visa / Mastercard)"
            : "Mobile Money (MTN, Telecel, AT)";
    }

    function renderOrderItems(listElement, cart) {
        listElement.replaceChildren();

        cart.forEach((item) => {
            const row = document.createElement("li");
            row.className = "order-item";

            const image = document.createElement("img");
            image.className = "order-item-image";
            if (typeof item.image === "string" && item.image) {
                image.src = item.image;
            }
            image.alt = item.name;
            image.loading = "lazy";

            const details = document.createElement("div");
            details.className = "order-item-details";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const quantity = document.createElement("p");
            quantity.textContent = `Qty ${item.quantity}`;
            details.append(name, quantity);

            const price = document.createElement("strong");
            price.className = "order-item-price";
            price.textContent = formatPrice(item.price * item.quantity);

            row.append(image, details, price);
            listElement.append(row);
        });
    }

    window.AurelleCheckout = {
        readCart,
        clearCart,
        readCheckoutDetails,
        saveCheckoutDetails,
        clearCheckoutDetails,
        formatPrice,
        getCartSubtotal,
        getDeliveryLabel,
        getPaymentLabel,
        renderOrderItems
    };
})();
