"use strict";

const PHONE_MARKUP = `
    <div class="device-body">
        <div class="camera-island">
            <i class="lens"></i>
            <i class="lens"></i>
            <i class="lens"></i>
            <i class="flash"></i>
        </div>
        <div class="screen">
            <div class="screen-time">09:41</div>
            <div class="screen-date">Friday, November 27</div>
        </div>
    </div>
`;

const PHONE_COLORS = {
    silver: { name: "Titanium Silver", base: "#b7c4d2", dark: "#6e7c90" },
    black: { name: "Midnight Black", base: "#4b5262", dark: "#141923" },
    blue: { name: "Arctic Blue", base: "#7da8dd", dark: "#305483" },
    violet: { name: "Cosmic Violet", base: "#aa99d6", dark: "#51416e" }
};

const STORAGE_PRICES = {
    "256GB": 1199,
    "512GB": 1399,
    "1TB": 1599
};

const VIEW_ORDER = ["back", "side", "front"];

const state = {
    color: "silver",
    view: "back",
    storage: "256GB"
};

const elements = {
    viewerPhone: document.getElementById("viewerPhone"),
    viewerStage: document.getElementById("viewerStage"),
    colorName: document.getElementById("colorName"),
    price: document.getElementById("price"),
    configuration: document.getElementById("configuration"),
    preorderButton: document.getElementById("preorderButton"),
    newsletterForm: document.getElementById("newsletterForm"),
    toast: document.getElementById("toast"),
    menuToggle: document.getElementById("menuToggle"),
    navLinks: document.getElementById("navLinks"),
    heroPhone: document.getElementById("heroPhone")
};


function renderPrice() {
    const formattedPrice = STORAGE_PRICES[state.storage].toLocaleString("en-US");
    const selectedColor = PHONE_COLORS[state.color].name;

    elements.price.textContent = `$${formattedPrice}`;
    elements.configuration.textContent =
        `VYRO X1 Ultra · ${state.storage} · ${selectedColor}`;
}

function markSelected(buttonSelector, attribute, selectedValue, activeClass) {
    document.querySelectorAll(buttonSelector).forEach((button) => {
        const isSelected = button.dataset[attribute] === selectedValue;

        button.classList.toggle(activeClass, isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
}

function selectColor(colorKey) {
    const color = PHONE_COLORS[colorKey];
    if (!color) return;

    state.color = colorKey;
    document.documentElement.style.setProperty("--device", color.base);
    document.documentElement.style.setProperty("--device-dark", color.dark);
    elements.colorName.textContent = color.name;

    markSelected(".swatch", "color", colorKey, "selected");
    renderPrice();
}

function selectStorage(storageSize) {
    if (!(storageSize in STORAGE_PRICES)) return;

    state.storage = storageSize;
    markSelected(".storage-button", "storage", storageSize, "active");
    renderPrice();
}

function selectView(view) {
    if (!VIEW_ORDER.includes(view)) return;

    state.view = view;
    elements.viewerPhone.classList.remove(...VIEW_ORDER);
    elements.viewerPhone.classList.add(view);

    const transforms = {
        front: "rotateY(0deg) rotateZ(0deg) scale(1.1)",
        side: "rotateY(18deg) rotateZ(-4deg) scale(1.1)",
        back: "rotateY(-19deg) rotateZ(-5deg) scale(1.1)"
    };

    elements.viewerPhone.style.transform = transforms[view];
    markSelected(".view-button", "view", view, "active");
}

function setupViewerDragging() {
    let dragStart = null;

    elements.viewerStage.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;

        dragStart = event.clientX;
        elements.viewerStage.setPointerCapture(event.pointerId);
    });

    elements.viewerStage.addEventListener("pointerup", (event) => {
        if (dragStart === null) return;

        const delta = event.clientX - dragStart;
        dragStart = null;
        if (Math.abs(delta) <= 30) return;

        const currentIndex = VIEW_ORDER.indexOf(state.view);
        const direction = delta < 0 ? 1 : 2;
        selectView(VIEW_ORDER[(currentIndex + direction) % VIEW_ORDER.length]);
    });

    elements.viewerStage.addEventListener("pointercancel", () => {
        dragStart = null;
    });
}

let toastTimeout;

function showNotification(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        elements.toast.classList.remove("show");
    }, 4500);
}

function setupDemoActions() {
    elements.preorderButton.addEventListener("click", () => {
        const price = STORAGE_PRICES[state.storage].toLocaleString("en-US");
        const colorName = PHONE_COLORS[state.color].name;

        showNotification(
            `Demo reservation: VYRO X1 Ultra ${state.storage} in ${colorName} — $${price}. No order was placed.`
        );
    });

    elements.newsletterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        showNotification("Demo only: subscription preview confirmed. No email was sent or stored.");
        event.target.reset();
    });
}

function closeMobileMenu() {
    elements.navLinks.classList.remove("open");
    elements.menuToggle.setAttribute("aria-expanded", "false");
    elements.menuToggle.textContent = "☰";
}

function setupNavigation() {
    elements.menuToggle.addEventListener("click", () => {
        const isOpen = elements.navLinks.classList.toggle("open");
        elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
        elements.menuToggle.textContent = isOpen ? "×" : "☰";
    });

    elements.navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileMenu);
    });
}

function setupRevealAnimations() {
    const sections = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
        sections.forEach((section) => section.classList.add("visible"));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.13 });

    sections.forEach((section) => observer.observe(section));
}

function setupHeroScrollEffect() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    let animationQueued = false;

    window.addEventListener("scroll", () => {
        if (animationQueued) return;
        animationQueued = true;

        requestAnimationFrame(() => {
            const scrollDistance = Math.min(window.scrollY, 650);
            elements.heroPhone.style.rotate = `${scrollDistance * 0.035}deg`;
            elements.heroPhone.style.opacity =
                String(Math.max(0.2, 1 - scrollDistance / 900));
            animationQueued = false;
        });
    }, { passive: true });
}

function initializeWebsite() {
    document.querySelectorAll(".phone").forEach((phone) => {
        phone.innerHTML = PHONE_MARKUP;
    });

    document.querySelectorAll(".swatch").forEach((button) => {
        button.addEventListener("click", () => selectColor(button.dataset.color));
    });

    document.querySelectorAll(".view-button").forEach((button) => {
        button.addEventListener("click", () => selectView(button.dataset.view));
    });

    document.querySelectorAll(".storage-button").forEach((button) => {
        button.addEventListener("click", () => selectStorage(button.dataset.storage));
    });

    setupViewerDragging();
    setupDemoActions();
    setupNavigation();
    setupRevealAnimations();
    setupHeroScrollEffect();
}

initializeWebsite();
