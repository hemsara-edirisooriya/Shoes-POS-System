
var categories = ["All", "Sneakers", "Running", "Formal", "Sandals"];
var products = [
    { id: 1, name: "Urban Air Sneakers", category: "Sneakers", price: 89.99, stock: 18, image: "assets/img/Urban Air Sneakers.jpg", color: "#a3c4f3", code: "HS-1001", size: "40" },
    { id: 2, name: "Street Runner Pro", category: "Running", price: 74.50, stock: 24,image: "assets/img/Street Runner Pro (2).jpg", color: "#f6a578", code: "HS-1002", size: "41" },
    { id: 3, name: "Classic Leather Oxford", category: "Formal", price: 120.00, stock: 10,image: "assets/img/Classic Leather Oxford.jpg", color: "#c9cdd3", code: "HS-1003", size: "42" },
    { id: 4, name: "Coastal Slide", category: "Sandals", price: 39.99, stock: 30,image: "assets/img/Coastal Slide.jpg", color: "#e9b23a", code: "HS-1004", size: "40" },
    { id: 5, name: "Tempo Sprint", category: "Running", price: 95.25, stock: 15,image: "assets/img/Tempo Sprint.jpg", color: "#b9cdea", code: "HS-1005", size: "43" },
    { id: 6, name: "Everyday Canvas", category: "Sneakers", price: 55.00, stock: 22,image: "assets/img/Everyday Canvas.jpg", color: "#e8a0a0", code: "HS-1006", size: "39" },
    { id: 7, name: "Executive Derby", category: "Formal", price: 135.50, stock: 8,image: "assets/img/Executive Derby.jpg", color: "#8fa9cf", code: "HS-1007", size: "42" },
    { id: 8, name: "Summer Comfort", category: "Sandals", price: 48.75, stock: 26,image: "assets/img/Summer Comfort.jpg", color: "#d98f5a", code: "HS-1008", size: "41" }
];

var cart = [];
var activeCategory = "All";
var selectedCartProductId = null;
var taxRate = 0.02;
var discountRate = 0;
var couponRate = 0;
var orderNumber = 125125;
var displayCurrency = "USD";
var exchangeRate = 300;
var successMessageTimer;

var categoryEl = document.getElementById("cats");
var gridEl = document.getElementById("grid");
var itemsEl = document.getElementById("items");
var paymentDialog = document.getElementById("paymentDialog");
var productDialog = document.getElementById("productDialog");
var printBillEl = document.getElementById("printBill");
var currencySelect = document.getElementById("currencySelect");
var exchangeRateInput = document.getElementById("exchangeRate");
var quantityInput = document.getElementById("quantityInput");
var decreaseQuantityButton = document.getElementById("decreaseQuantity");
var increaseQuantityButton = document.getElementById("increaseQuantity");
var taxInput = document.getElementById("taxInput");
var discountInput = document.getElementById("discountInput");
var couponToggle = document.getElementById("couponToggle");

function money(value) {
    var displayedValue = toDisplayCurrency(value);
    var formattedValue = displayedValue.toLocaleString("en", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    return displayCurrency === "LKR" ? "Rs. " + formattedValue : "$" + formattedValue;
}

function toDisplayCurrency(value) {
    return displayCurrency === "LKR" ? value * exchangeRate : value;
}

function toBaseCurrency(value) {
    return displayCurrency === "LKR" ? value / exchangeRate : value;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

function getIconHTML(product) {
    if (product.image) {
        return '<img class="product-photo" src="' + encodeURI(product.image) + '" alt="' + escapeHTML(product.name) + '">';
    }

    var illustration;
    if (product.category === "Sandals") {
        illustration = '<path d="M92 177c7-23 13-65 12-106-1-18 17-28 31-16 20 17 38 39 61 47 28 10 54 7 70 27 9 11 8 30-7 38-37 20-112 28-167 26z" fill="' + product.color + '" stroke="#f4f0ff" stroke-width="7" stroke-linejoin="round"/><path d="m122 65 37 81m42-50-19 56m-13-59 28 14" fill="none" stroke="#f4f0ff" stroke-width="10" stroke-linecap="round"/>';
    } else if (product.category === "Formal") {
        illustration = '<path d="M43 160c28-5 61-20 85-46l36-38c12-12 30-11 38 4l21 39c15 15 33 23 48 30 18 8 26 21 17 35-8 12-24 17-45 18H79c-32 0-48-13-46-27 1-8 4-12 10-15z" fill="' + product.color + '" stroke="#f4f0ff" stroke-width="7" stroke-linejoin="round"/><path d="m173 88 16 22 33 17m-36-14-26 7m35 0-25 8" fill="none" stroke="#f4f0ff" stroke-width="6" stroke-linecap="round"/>';
    } else {
        illustration = '<path d="M42 157c28-6 59-21 82-45l37-39c12-12 29-10 38 5l20 38c13 14 31 22 48 29 18 7 28 20 19 35-7 13-24 18-46 18H79c-32 0-49-13-47-27 1-7 4-11 10-14z" fill="' + product.color + '" stroke="#f4f0ff" stroke-width="7" stroke-linejoin="round"/><path d="m102 132 64-46m-45 56 68-48m-46 58 69-49" fill="none" stroke="#f4f0ff" stroke-width="7" stroke-linecap="round"/><path d="M43 176c55 12 156 14 235 1" fill="none" stroke="#bf8dff" stroke-width="7" stroke-linecap="round"/>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 230"><ellipse cx="153" cy="194" rx="117" ry="14" fill="#000" opacity=".3"/>' + illustration + '</svg>';
    return '<img src="data:image/svg+xml,' + encodeURIComponent(svg) + '" alt="' + escapeHTML(product.name) + ' shoe illustration">';
}

function renderCategories() {
    categoryEl.innerHTML = "";
    categories.forEach(function(category) {
        var button = document.createElement("button");
        var count = category === "All"
            ? products.length
            : products.filter(function(product) { return product.category === category; }).length;
        button.type = "button";
        button.className = "cat" + (category === activeCategory ? " on" : "");
        button.innerHTML = "<small>" + category + "</small><b>" + count + "</b>";
        button.addEventListener("click", function() {
            activeCategory = category;
            renderCategories();
            renderProducts();
        });
        categoryEl.appendChild(button);
    });
}

function renderProducts() {
    gridEl.innerHTML = "";
    var visibleProducts = activeCategory === "All"
        ? products
        : products.filter(function(product) { return product.category === activeCategory; });

    visibleProducts.forEach(function(product) {
        var card = document.createElement("article");
        card.className = "p";
        card.innerHTML =
            '<div class="img" style="background:' + product.color + '">' + getIconHTML(product) + "</div>" +
            '<div class="product-title"><h3>' + escapeHTML(product.name) + '</h3><button class="delete-product" type="button" aria-label="Delete ' + escapeHTML(product.name) + '" title="Delete product">×</button></div>' +
            "<small>Code: " + escapeHTML(product.code) + "</small>" +
            "<small>Available: " + product.stock + "</small>" +
            '<div class="product-card-footer"><div class="pr">' + money(product.price) + "</div><span>SIZE " + escapeHTML(product.size) + "</span></div>";
        card.addEventListener("click", function() { addToCart(product.id); });
        card.querySelector(".delete-product").addEventListener("click", function(event) {
            event.stopPropagation();
            deleteProduct(product.id);
        });
        gridEl.appendChild(card);
    });
}

function addToCart(productId) {
    var product = products.find(function(item) { return item.id === productId; });
    if (!product || product.stock < 1) return;
    var existing = cart.find(function(item) { return item.id === productId; });
    if (existing) {
        if (existing.quantity < product.stock) existing.quantity++;
    } else {
        cart.push({ id: product.id, quantity: 1 });
    }
    selectedCartProductId = productId;
    renderCart();
}

function changeQuantity(productId, amount) {
    var product = products.find(function(item) { return item.id === productId; });
    var item = cart.find(function(entry) { return entry.id === productId; });
    if (!product || !item) return;
    selectedCartProductId = productId;
    item.quantity += amount;
    if (item.quantity > product.stock) item.quantity = product.stock;
    if (item.quantity <= 0) {
        cart = cart.filter(function(entry) { return entry.id !== productId; });
        selectedCartProductId = cart.length ? cart[cart.length - 1].id : null;
    }
    renderCart();
}

function setSelectedQuantity(value) {
    var entry = cart.find(function(item) { return item.id === selectedCartProductId; });
    var product = products.find(function(item) { return item.id === selectedCartProductId; });
    var quantity = Number(value);
    if (!entry || !product || !Number.isInteger(quantity) || quantity < 1) return false;
    entry.quantity = Math.min(quantity, product.stock);
    renderCart();
    return true;
}

function adjustSelectedQuantity(amount) {
    if (selectedCartProductId === null) return;
    changeQuantity(selectedCartProductId, amount);
}

function getTotals() {
    var subtotal = cart.reduce(function(sum, item) {
        var product = products.find(function(entry) { return entry.id === item.id; });
        return sum + product.price * item.quantity;
    }, 0);
    var discount = subtotal * Math.min(discountRate + couponRate, 1);
    var taxable = subtotal - discount;
    var tax = taxable * taxRate;
    return { subtotal: subtotal, discount: discount, tax: tax, total: taxable + tax };
}

function renderCart() {
    itemsEl.innerHTML = "";
    if (!cart.length) {
        itemsEl.innerHTML = '<div class="empty-cart">No items in this order</div>';
    }

    cart.forEach(function(entry) {
        var product = products.find(function(item) { return item.id === entry.id; });
        var line = document.createElement("div");
        line.className = "it" + (entry.id === selectedCartProductId ? " selected" : "");
        line.innerHTML =
            '<div class="th" style="background:' + product.color + '">' + getIconHTML(product) + "</div>" +
            "<div>" + escapeHTML(product.name) + "<br>" +
            "<small>Code: " + escapeHTML(product.code) + " · Size: " + escapeHTML(product.size) + " · Qty: " + entry.quantity + "</small></div>" +
            '<div class="it-actions">' +
            '<button type="button" data-action="minus" aria-label="Decrease quantity">−</button>' +
            "<b>" + money(product.price * entry.quantity) + "</b>" +
            '<button type="button" data-action="plus" aria-label="Increase quantity">+</button>' +
            "</div>";
        line.querySelector('[data-action="minus"]').addEventListener("click", function() { changeQuantity(entry.id, -1); });
        line.querySelector('[data-action="plus"]').addEventListener("click", function() { changeQuantity(entry.id, 1); });
        line.addEventListener("click", function(event) {
            if (event.target.closest("button")) return;
            selectedCartProductId = entry.id;
            renderCart();
        });
        itemsEl.appendChild(line);
    });

    var selectedEntry = cart.find(function(entry) { return entry.id === selectedCartProductId; });
    var selectedProduct = products.find(function(product) { return product.id === selectedCartProductId; });
    quantityInput.disabled = !selectedEntry;
    decreaseQuantityButton.disabled = !selectedEntry;
    increaseQuantityButton.disabled = !selectedEntry || selectedEntry.quantity >= selectedProduct.stock;
    quantityInput.value = selectedEntry ? selectedEntry.quantity : "";
    document.getElementById("selectedProductName").textContent =
        selectedProduct ? selectedProduct.name : "Select an item";

    var totals = getTotals();
    document.getElementById("subtotal").textContent = money(totals.subtotal);
    document.getElementById("discount").textContent = money(totals.discount);
    document.getElementById("tax").textContent = money(totals.tax);
    document.getElementById("total").textContent = money(totals.total);
    document.getElementById("discountLabel").textContent =
        "Discount (" + (Math.min(discountRate + couponRate, 1) * 100).toFixed(0) + "%)";
    document.getElementById("taxLabel").textContent =
        "Tax (" + (taxRate * 100).toFixed(0) + "%)";
}

function updateCurrencyLabels() {
    document.getElementById("productPriceCurrency").textContent =
        displayCurrency === "LKR" ? "LKR · Rs." : "USD · $";
    document.getElementById("paymentAmount").textContent =
        cart.length ? "Total: " + money(getTotals().total) : "";
    updateChange();
}

function deleteProduct(productId) {
    var product = products.find(function(item) { return item.id === productId; });
    if (!product) return;
    var hasCartItem = cart.some(function(item) { return item.id === productId; });
    var message = 'Delete "' + product.name + '" from the product list?';
    if (hasCartItem) message += " It will also be removed from the current order.";
    if (!window.confirm(message)) return;
    products = products.filter(function(item) { return item.id !== productId; });
    cart = cart.filter(function(item) { return item.id !== productId; });
    if (selectedCartProductId === productId) {
        selectedCartProductId = cart.length ? cart[cart.length - 1].id : null;
    }
    renderCategories();
    renderProducts();
    renderCart();
}

function showSuccessMessage() {
    var message = document.getElementById("successMessage");
    window.clearTimeout(successMessageTimer);
    message.classList.add("visible");
    message.setAttribute("aria-hidden", "false");
    successMessageTimer = window.setTimeout(function() {
        message.classList.remove("visible");
        message.setAttribute("aria-hidden", "true");
    }, 4200);
}

function openPayment() {
    var totals = getTotals();
    if (!cart.length) {
        window.alert("Add at least one item before payment.");
        return;
    }
    document.getElementById("paymentAmount").textContent = "Total: " + money(totals.total);
    document.getElementById("cashReceived").value =
        toDisplayCurrency(totals.total).toFixed(2);
    updateChange();
    paymentDialog.showModal();
}

function updateChange() {
    var totals = getTotals();
    var received = parseFloat(document.getElementById("cashReceived").value) || 0;
    document.getElementById("changeAmount").textContent =
        "Change: " + money(Math.max(0, toBaseCurrency(received) - totals.total));
}

function renderPrintBill(orderNo) {
    var totals = getTotals();
    var rows = cart.map(function(entry) {
        var product = products.find(function(item) { return item.id === entry.id; });
        return "<tr>" +
            "<td>" + escapeHTML(product.name) + "<br><small>" +
            escapeHTML(product.code) + " · Size " + escapeHTML(product.size) + "</small></td>" +
            "<td>" + entry.quantity + "</td>" +
            "<td>" + money(product.price) + "</td>" +
            "<td>" + money(product.price * entry.quantity) + "</td>" +
            "</tr>";
    }).join("");

    printBillEl.innerHTML =
        "<h1>HEM.Shoes</h1>" +
        "<div>Order: " + orderNo + "</div>" +
        "<div>Date: " + new Date().toLocaleString() + "</div>" +
        "<table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>" +
        "<tbody>" + rows + "</tbody></table>" +
        '<div class="print-total">' +
        "<div><span>Subtotal</span><b>" + money(totals.subtotal) + "</b></div>" +
        "<div><span>Discount</span><b>" + money(totals.discount) + "</b></div>" +
        "<div><span>Tax</span><b>" + money(totals.tax) + "</b></div>" +
        "<div><span>Total</span><b>" + money(totals.total) + "</b></div>" +
        "</div><p>Thank you for your purchase!</p>";
}

function printCurrentBill() {
    if (!cart.length) {
        window.alert("Add at least one item before printing a bill.");
        return;
    }
    renderPrintBill(orderNumber);
    window.print();
}

decreaseQuantityButton.addEventListener("click", function() {
    adjustSelectedQuantity(-1);
});
increaseQuantityButton.addEventListener("click", function() {
    adjustSelectedQuantity(1);
});
quantityInput.addEventListener("input", function() {
    if (quantityInput.value !== "" && quantityInput.validity.valid) {
        setSelectedQuantity(quantityInput.valueAsNumber);
    }
});
quantityInput.addEventListener("change", function() {
    if (!quantityInput.validity.valid || !setSelectedQuantity(quantityInput.valueAsNumber)) {
        renderCart();
    }
});
quantityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        if (!quantityInput.validity.valid || !setSelectedQuantity(quantityInput.valueAsNumber)) {
            renderCart();
        }
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        adjustSelectedQuantity(1);
    } else if (event.key === "ArrowDown") {
        event.preventDefault();
        adjustSelectedQuantity(-1);
    }
});

function bindPercentageInput(input, getRate, setRate) {
    function applyValue() {
        var value = input.value.trim() ? Number(input.value) : NaN;
        if (!Number.isFinite(value) || value < 0 || value > 100) return false;
        setRate(value / 100);
        renderCart();
        return true;
    }

    input.addEventListener("input", applyValue);
    input.addEventListener("change", function() {
        if (!applyValue()) input.value = (getRate() * 100).toString();
    });
}

bindPercentageInput(taxInput, function() { return taxRate; }, function(rate) {
    taxRate = rate;
});
bindPercentageInput(discountInput, function() { return discountRate; }, function(rate) {
    discountRate = rate;
});

couponToggle.addEventListener("click", function() {
    couponRate = couponRate ? 0 : 0.05;
    couponToggle.setAttribute("aria-pressed", couponRate ? "true" : "false");
    couponToggle.textContent = couponRate ? "✓ 5% coupon applied" : "◇ Apply 5% coupon";
    renderCart();
});

document.getElementById("paymentMethod").addEventListener("change", function(event) {
    document.getElementById("cashField").style.display =
        event.target.value === "Cash" ? "grid" : "none";
});
document.getElementById("cashReceived").addEventListener("input", updateChange);
document.getElementById("openPaymentButton").addEventListener("click", openPayment);

document.getElementById("paymentForm").addEventListener("submit", function(event) {
    event.preventDefault();
    var method = document.getElementById("paymentMethod").value;
    var totals = getTotals();
    var received = parseFloat(document.getElementById("cashReceived").value) || 0;
    var cashDue = Number(toDisplayCurrency(totals.total).toFixed(2));
    if (method === "Cash" && received < cashDue) {
        document.getElementById("changeAmount").textContent = "Cash received is less than the total.";
        return;
    }
    var completedOrder = orderNumber;
    renderPrintBill(completedOrder);
    cart.forEach(function(entry) {
        var product = products.find(function(item) { return item.id === entry.id; });
        product.stock -= entry.quantity;
    });
    paymentDialog.close();
    clearOrder(true);
    renderProducts();
    window.print();
    showSuccessMessage();
});

function clearOrder(incrementOrder) {
    cart = [];
    selectedCartProductId = null;
    discountRate = 0;
    couponRate = 0;
    taxRate = 0.02;
    taxInput.value = "2";
    discountInput.value = "0";
    couponToggle.setAttribute("aria-pressed", "false");
    couponToggle.textContent = "◇ Apply 5% coupon";
    if (incrementOrder) {
        orderNumber++;
        document.getElementById("orderNo").textContent = "Order No: " + orderNumber;
    }
    renderCart();
}

document.getElementById("clearOrder").addEventListener("click", function() {
    clearOrder(false);
});
document.getElementById("refundButton").addEventListener("click", function() {
    if (!cart.length) {
        window.alert("There are no items to refund.");
        return;
    }
    if (window.confirm("Refund the entire current order?")) clearOrder(true);
});
document.getElementById("printBillButton").addEventListener("click", printCurrentBill);
document.getElementById("endSessionButton").addEventListener("click", function() {
    window.alert("Session ended.");
});

function populateProductCategories() {
    var select = document.getElementById("productCategory");
    select.innerHTML = "";
    categories.filter(function(category) { return category !== "All"; }).forEach(function(category) {
        var option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
}

document.getElementById("addProductButton").addEventListener("click", function() {
    populateProductCategories();
    document.getElementById("productForm").reset();
    productDialog.showModal();
});

document.getElementById("closeProductDialog").addEventListener("click", function() {
    productDialog.close();
});

document.getElementById("productForm").addEventListener("submit", function(event) {
    event.preventDefault();
    var name = document.getElementById("productName").value.trim();
    var category = document.getElementById("productCategory").value;
    var price = toBaseCurrency(parseFloat(document.getElementById("productPrice").value));
    var stock = parseInt(document.getElementById("productStock").value, 10);
    var size = document.getElementById("productSize").value.trim();
    var code = document.getElementById("productCode").value.trim();

    if (!name || !size || !code || !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(stock) || stock <= 0) {
        window.alert("Please enter valid product details.");
        return;
    }

    products.push({
        id: products.length ? Math.max.apply(null, products.map(function(product) { return product.id; })) + 1 : 1,
        name: name,
        category: category,
        price: price,
        stock: stock,
        color: "#d9d5ef",
        code: code,
        size: size
    });
    activeCategory = "All";
    renderCategories();
    renderProducts();
    productDialog.close();
    window.alert("Product added successfully.");
});

currencySelect.addEventListener("change", function() {
    displayCurrency = currencySelect.value;
    renderProducts();
    renderCart();
    updateCurrencyLabels();
    if (paymentDialog.open) {
        var total = getTotals().total;
        document.getElementById("cashReceived").value =
            toDisplayCurrency(total).toFixed(2);
        updateChange();
    }
});

exchangeRateInput.addEventListener("change", function() {
    var rate = parseFloat(exchangeRateInput.value);
    if (!Number.isFinite(rate) || rate <= 0) {
        exchangeRateInput.value = exchangeRate;
        window.alert("Enter an exchange rate greater than zero.");
        return;
    }
    exchangeRate = rate;
    renderProducts();
    renderCart();
    updateCurrencyLabels();
    if (paymentDialog.open) {
        document.getElementById("cashReceived").value =
            toDisplayCurrency(getTotals().total).toFixed(2);
        updateChange();
    }
});

document.getElementById("fullscreenButton").addEventListener("click", function() {
    if (document.fullscreenElement) {
        document.exitFullscreen();
        return;
    }
    if (!document.documentElement.requestFullscreen) {
        window.alert("Fullscreen mode is not available in this browser.");
        return;
    }
    document.documentElement.requestFullscreen().catch(function() {
        window.alert("Fullscreen mode could not be enabled. Please check your browser permissions.");
    });
});

document.addEventListener("fullscreenchange", function() {
    var button = document.getElementById("fullscreenButton");
    var isFullscreen = Boolean(document.fullscreenElement);
    button.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
    button.querySelector("span").textContent = isFullscreen ? "Exit fullscreen" : "Fullscreen";
});

renderCategories();
renderProducts();
renderCart();
