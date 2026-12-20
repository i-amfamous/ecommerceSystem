const {
    readCart,
    readCheckoutDetails,
    saveCheckoutDetails,
    formatPrice,
    getCartSubtotal,
    renderOrderItems
} = window.AurelleCheckout;

const checkoutForm = document.querySelector("#checkout-form");
const checkoutLayout = document.querySelector("#checkout-layout");
const orderItems = document.querySelector("#order-items");
const emptyCartMessage = document.querySelector("#empty-cart-message");
const orderTotals = document.querySelector("#order-totals");
const editBagLink = document.querySelector("#edit-bag-link");
const itemCount = document.querySelector("#item-count");
const subtotalElement = document.querySelector("#subtotal");
const deliveryCostElement = document.querySelector("#delivery-cost");
const orderTotalElement = document.querySelector("#order-total");
const placeOrderButton = document.querySelector("#place-order-button");

function prefillCheckoutForm(details) {
    if (!details) return;

    const textFields = ["name", "email", "phone", "address", "city", "region"];
    textFields.forEach((fieldName) => {
        const input = checkoutForm.elements[fieldName];
        if (input && typeof details[fieldName] === "string") {
            input.value = details[fieldName];
        }
    });

    ["delivery", "payment"].forEach((groupName) => {
        if (typeof details[groupName] === "string") {
            const radio = checkoutForm.querySelector(
                `input[name="${groupName}"][value="${CSS.escape(details[groupName])}"]`
            );
            if (radio) radio.checked = true;
        }
    });
}

function updateDeliveryTotal(subtotal) {
    const selectedDelivery = checkoutForm.querySelector('input[name="delivery"]:checked');
    const deliveryFee = selectedDelivery ? Number(selectedDelivery.value) : 0;

    deliveryCostElement.textContent = deliveryFee === 0 ? "Free" : formatPrice(deliveryFee);
    orderTotalElement.textContent = formatPrice(subtotal + deliveryFee);
}

function renderOrderSummary(cart) {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = getCartSubtotal(cart);
    const isEmpty = cart.length === 0;

    itemCount.textContent = `(${count})`;
    renderOrderItems(orderItems, cart);

    checkoutLayout.classList.toggle("checkout-layout-empty", isEmpty);
    checkoutForm.hidden = isEmpty;
    emptyCartMessage.hidden = !isEmpty;
    orderItems.hidden = isEmpty;
    orderTotals.hidden = isEmpty;
    editBagLink.hidden = isEmpty;
    placeOrderButton.disabled = isEmpty;

    subtotalElement.textContent = formatPrice(subtotal);
    updateDeliveryTotal(subtotal);
}

const cart = readCart();
const cartSubtotal = getCartSubtotal(cart);
prefillCheckoutForm(readCheckoutDetails());
renderOrderSummary(cart);

checkoutForm.addEventListener("change", (event) => {
    if (event.target.name === "delivery") {
        updateDeliveryTotal(cartSubtotal);
    }
});

checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (cart.length === 0 || !checkoutForm.reportValidity()) return;

    const formData = new FormData(checkoutForm);
    saveCheckoutDetails({
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
        address: String(formData.get("address") || "").trim(),
        city: String(formData.get("city") || "").trim(),
        region: String(formData.get("region") || "").trim(),
        delivery: String(formData.get("delivery") || "0"),
        payment: String(formData.get("payment") || "mobile-money")
    });

    window.location.href = "./review.html";
});
