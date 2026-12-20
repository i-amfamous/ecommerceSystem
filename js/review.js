const {
    readCart,
    clearCart,
    readCheckoutDetails,
    clearCheckoutDetails,
    formatPrice,
    getCartSubtotal,
    getDeliveryLabel,
    getPaymentLabel,
    renderOrderItems
} = window.AurelleCheckout;

const reviewIntro = document.querySelector("#review-intro");
const reviewLayout = document.querySelector("#review-layout");
const reviewDetails = document.querySelector("#review-details");
const contactReviewCard = document.querySelector("#contact-review-card");
const methodReviewCard = document.querySelector("#method-review-card");
const missingDetailsNotice = document.querySelector("#missing-details-notice");
const confirmOrderButton = document.querySelector("#confirm-order-button");
const reviewStepBadge = document.querySelector("#review-step-badge");

const orderItems = document.querySelector("#order-items");
const emptyCartMessage = document.querySelector("#empty-cart-message");
const orderTotals = document.querySelector("#order-totals");
const editBagLink = document.querySelector("#edit-bag-link");
const itemCount = document.querySelector("#item-count");
const subtotalElement = document.querySelector("#subtotal");
const deliveryCostElement = document.querySelector("#delivery-cost");
const orderTotalElement = document.querySelector("#order-total");

const confirmationCard = document.querySelector("#confirmation-card");
const orderReferenceElement = document.querySelector("#order-reference");
const confirmedDate = document.querySelector("#confirmed-date");
const confirmedName = document.querySelector("#confirmed-name");
const confirmedAddress = document.querySelector("#confirmed-address");
const confirmedDelivery = document.querySelector("#confirmed-delivery");
const confirmedPayment = document.querySelector("#confirmed-payment");
const confirmedTotal = document.querySelector("#confirmed-total");
const confirmedItems = document.querySelector("#confirmed-items");
const printReceiptButton = document.querySelector("#print-receipt-button");

const receiptReference = document.querySelector("#receipt-reference");
const receiptDate = document.querySelector("#receipt-date");
const receiptName = document.querySelector("#receipt-name");
const receiptEmail = document.querySelector("#receipt-email");
const receiptPhone = document.querySelector("#receipt-phone");
const receiptAddress = document.querySelector("#receipt-address");
const receiptDelivery = document.querySelector("#receipt-delivery");
const receiptPayment = document.querySelector("#receipt-payment");
const receiptItemsBody = document.querySelector("#receipt-items-body");
const receiptSubtotal = document.querySelector("#receipt-subtotal");
const receiptDeliveryCost = document.querySelector("#receipt-delivery-cost");
const receiptTotal = document.querySelector("#receipt-total");

function formatFullAddress(details) {
    return [details.address, details.city, details.region].filter(Boolean).join(", ");
}

function populateReviewDetails(details) {
    const hasDetails = Boolean(details && details.name && details.email && details.address);

    missingDetailsNotice.hidden = hasDetails;
    contactReviewCard.hidden = !hasDetails;
    methodReviewCard.hidden = !hasDetails;
    confirmOrderButton.disabled = !hasDetails;

    if (!hasDetails) return;

    document.querySelector("#review-name").textContent = details.name;
    document.querySelector("#review-email").textContent = details.email;
    document.querySelector("#review-phone").textContent = details.phone;
    document.querySelector("#review-address").textContent = formatFullAddress(details);
    document.querySelector("#review-delivery").textContent = getDeliveryLabel(details.delivery);
    document.querySelector("#review-payment").textContent = getPaymentLabel(details.payment);
}

function renderSummary(cart, details) {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = getCartSubtotal(cart);
    const deliveryFee = details ? Number(details.delivery || 0) : 0;
    const isEmpty = cart.length === 0;

    itemCount.textContent = `(${count})`;
    renderOrderItems(orderItems, cart);

    reviewLayout.classList.toggle("checkout-layout-empty", isEmpty);
    reviewDetails.hidden = isEmpty;
    emptyCartMessage.hidden = !isEmpty;
    orderItems.hidden = isEmpty;
    orderTotals.hidden = isEmpty;
    editBagLink.hidden = isEmpty;

    if (isEmpty) {
        confirmOrderButton.disabled = true;
    }

    subtotalElement.textContent = formatPrice(subtotal);
    deliveryCostElement.textContent = deliveryFee === 0 ? "Free" : formatPrice(deliveryFee);
    orderTotalElement.textContent = formatPrice(subtotal + deliveryFee);
}

function createOrderReference() {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `AUR-2026-${suffix}`;
}

function renderReceiptTable(cart) {
    receiptItemsBody.replaceChildren();

    cart.forEach((item) => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const qtyCell = document.createElement("td");
        qtyCell.className = "num";
        qtyCell.textContent = String(item.quantity);

        const unitCell = document.createElement("td");
        unitCell.className = "num";
        unitCell.textContent = formatPrice(item.price);

        const lineCell = document.createElement("td");
        lineCell.className = "num";
        lineCell.textContent = formatPrice(item.price * item.quantity);

        row.append(nameCell, qtyCell, unitCell, lineCell);
        receiptItemsBody.append(row);
    });
}

function showConfirmation(cart, details) {
    const subtotal = getCartSubtotal(cart);
    const deliveryFee = Number(details.delivery || 0);
    const total = subtotal + deliveryFee;
    const reference = createOrderReference();
    const formattedDate = new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
    const fullAddress = formatFullAddress(details);
    const deliveryText = getDeliveryLabel(details.delivery);
    const paymentText = getPaymentLabel(details.payment);

    orderReferenceElement.textContent = reference;
    confirmedDate.textContent = formattedDate;
    confirmedName.textContent = `${details.name} (${details.phone})`;
    confirmedAddress.textContent = fullAddress;
    confirmedDelivery.textContent = deliveryText;
    confirmedPayment.textContent = paymentText;
    confirmedTotal.textContent = formatPrice(total);
    renderOrderItems(confirmedItems, cart);

    receiptReference.textContent = reference;
    receiptDate.textContent = formattedDate;
    receiptName.textContent = details.name;
    receiptEmail.textContent = details.email;
    receiptPhone.textContent = details.phone;
    receiptAddress.textContent = fullAddress;
    receiptDelivery.textContent = deliveryText;
    receiptPayment.textContent = paymentText;
    receiptSubtotal.textContent = formatPrice(subtotal);
    receiptDeliveryCost.textContent = deliveryFee === 0 ? "Free" : formatPrice(deliveryFee);
    receiptTotal.textContent = formatPrice(total);
    renderReceiptTable(cart);

    reviewIntro.hidden = true;
    reviewLayout.hidden = true;
    confirmationCard.hidden = false;

    reviewStepBadge.classList.remove("progress-step-active");
    reviewStepBadge.classList.add("progress-step-done");
    reviewStepBadge.querySelector("span").textContent = "\u2713";

    clearCart();
    clearCheckoutDetails();
}

const cart = readCart();
const details = readCheckoutDetails();

populateReviewDetails(details);
renderSummary(cart, details);

confirmOrderButton.addEventListener("click", () => {
    if (cart.length === 0 || !details) return;
    showConfirmation(cart, details);
});

if (printReceiptButton) {
    printReceiptButton.addEventListener("click", () => {
        window.print();
    });
}
