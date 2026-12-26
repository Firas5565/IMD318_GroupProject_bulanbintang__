// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", function () {
        navigation.classList.toggle("show");

        const isOpen = navigation.classList.contains("show");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";
    });
}


// Swipeable collection image galleries

document.querySelectorAll(".swipe-gallery").forEach(function (gallery) {
    const track = gallery.querySelector(".swipe-gallery-track");
    const slides = track.querySelectorAll("img");

    function moveGallery(direction) {
        const currentIndex = Math.round(track.scrollLeft / track.clientWidth);
        const nextIndex = (currentIndex + direction + slides.length) % slides.length;
        track.scrollTo({
            left: nextIndex * track.clientWidth,
            behavior: "smooth"
        });
    }

    gallery.querySelector(".swipe-gallery-prev").addEventListener("click", function () {
        moveGallery(-1);
    });
    gallery.querySelector(".swipe-gallery-next").addEventListener("click", function () {
        moveGallery(1);
    });

    track.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            moveGallery(-1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            moveGallery(1);
        }
    });
});


// SEDONDON COLOUR EXPLORER

const colourButtons = document.querySelectorAll(".colour-button");
const selectedColour = document.getElementById("selected-colour");
const colourDescription = document.getElementById("colour-description");
const colourImage = document.getElementById("colour-image");

const colourData = {
    Green: {
        description: "Green is a fresh and elegant choice for your family celebration.",
        image: "images/collections/green-preview.png"
    },

    Blue: {
        description: "Blue is a calm and classic choice for a coordinated family look.",
        image: "images/collections/blue-preview.png"
    },

    Purple: {
        description: "Purple brings a graceful touch to your Raya celebration.",
        image: "images/collections/purple-preview.png"
    }
};

colourButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const colour = button.dataset.colour;
        const selected = colourData[colour];

        if (selectedColour && colourDescription && colourImage && selected) {
            selectedColour.textContent = colour + " Collection";
            colourDescription.textContent = selected.description;
            colourImage.src = selected.image;
            colourImage.alt = colour + " outfit collection preview";

            document.getElementById("colour-result").scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});


// COLLECTION SHOP AND DEMO CHECKOUT

const cartItems = [];
const cartList = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartEmpty = document.getElementById("cart-empty");
const cartTotals = document.getElementById("cart-totals");
const checkoutForm = document.getElementById("checkout-form");
const orderMessage = document.getElementById("order-message");
const deliveryFee = 10;

function formatPrice(amount) {
    return new Intl.NumberFormat("en-MY", {
        style: "currency",
        currency: "MYR"
    }).format(amount);
}

function renderCart() {
    if (!cartList || !cartCount || !cartEmpty || !cartTotals || !checkoutForm) {
        return;
    }

    cartList.replaceChildren();
    const itemCount = cartItems.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);
    const subtotal = cartItems.reduce(function (total, item) {
        return total + item.price * item.quantity;
    }, 0);

    cartItems.forEach(function (item, index) {
        const row = document.createElement("li");
        const description = document.createElement("span");
        const removeButton = document.createElement("button");

        description.textContent = item.name + " — " + item.colour + ", size " +
            item.size + " × " + item.quantity + " — " +
            formatPrice(item.price * item.quantity);
        removeButton.type = "button";
        removeButton.className = "remove-item";
        removeButton.dataset.index = index;
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", "Remove " + item.name + " from cart");

        row.append(description, removeButton);
        cartList.appendChild(row);
    });

    cartCount.textContent = "(" + itemCount + ")";
    cartEmpty.hidden = itemCount > 0;
    cartTotals.hidden = itemCount === 0;
    checkoutForm.hidden = itemCount === 0;

    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");
    if (subtotalElement && totalElement) {
        subtotalElement.textContent = formatPrice(subtotal);
        totalElement.textContent = formatPrice(subtotal + (itemCount ? deliveryFee : 0));
    }
}

document.querySelectorAll(".add-to-cart").forEach(function (button) {
    button.addEventListener("click", function () {
        const productCard = button.closest(".product-card");
        const sizeSelect = productCard && productCard.querySelector(".product-size");
        const colourSelect = productCard && productCard.querySelector(".product-colour");
        const quantitySelect = productCard && productCard.querySelector(".product-quantity");

        if (!productCard || !sizeSelect || !colourSelect || !quantitySelect) {
            return;
        }
        if (!sizeSelect.value || !colourSelect.value) {
            (sizeSelect.value ? colourSelect : sizeSelect).focus();
            orderMessage.textContent = "Please choose a size and colour first.";
            return;
        }

        const item = {
            name: productCard.dataset.product,
            price: Number(productCard.dataset.price),
            size: sizeSelect.value,
            colour: colourSelect.value,
            quantity: Number(quantitySelect.value)
        };
        const existingItem = cartItems.find(function (cartItem) {
            return cartItem.name === item.name &&
                cartItem.size === item.size &&
                cartItem.colour === item.colour;
        });

        if (existingItem) {
            existingItem.quantity += item.quantity;
        } else {
            cartItems.push(item);
        }

        orderMessage.textContent = item.name + " added to your cart.";
        renderCart();
    });
});

if (cartList) {
    cartList.addEventListener("click", function (event) {
        const removeButton = event.target.closest(".remove-item");
        if (!removeButton) {
            return;
        }

        cartItems.splice(Number(removeButton.dataset.index), 1);
        orderMessage.textContent = "";
        renderCart();
    });
}

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (cartItems.length === 0) {
            return;
        }

        const customerName = new FormData(checkoutForm).get("name");
        const paymentMethod = new FormData(checkoutForm).get("payment");
        const total = cartItems.reduce(function (sum, item) {
            return sum + item.price * item.quantity;
        }, deliveryFee);

        cartItems.length = 0;
        checkoutForm.reset();
        renderCart();
        orderMessage.textContent = "Demo order placed for " + customerName +
            ". Payment method: " + paymentMethod + ". Order total: " +
            formatPrice(total) + ". No payment was processed.";
    });
}

renderCart();