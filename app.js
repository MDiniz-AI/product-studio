
"use strict";

/* ========================================
   PRODUCT STUDIO
   Design Engine v0.1
======================================== */

const $ = (id) => document.getElementById(id);

// Optional analytics must never interrupt the editor.
function trackUsage(event, parameters = {}) {
    try {
        window.ProductAnalytics?.track(event, parameters);
    } catch {
        // Analytics is optional.
    }
}

const canvas = $("designCanvas");
const ctx = canvas.getContext("2d");

const state = {
    image: null,
    imageName: "",
    language: "en",
    imageRequest: 0,
    lastCaption: ""
};

const FORMATS = {
    portrait: [1080, 1350],
    square: [1080, 1080],
    story: [1080, 1920]
};

const DEFAULTS = {
    productName: "",
    description: "",
    price: "",
    oldPrice: "",
    currency: "USD",
    brandName: "",
    cta: "SHOP NOW",
    primaryColor: "#263F35",
    backgroundColor: "#F3EDE2",
    template: "minimal",
    format: "portrait",
    showPrice: true,
    showDiscount: true,
    showDescription: true
};


/* ========================================
   TRANSLATIONS
======================================== */

const translations = {
    en: {
        eyebrow: "YOUR CREATIVE WORKSPACE",
        title: "Make your products stand out.",
        subtitle: "Create beautiful product content in seconds. No design skills needed.",

        productImage: "Product image",
        uploadTitle: "Upload your product photo",
        uploadDescription: "Click to browse or drag and drop",
        remove: "Remove",

        productDetails: "Product details",
        productName: "Product name",
        description: "Short description",
        price: "Price",
        currency: "Currency",
        oldPrice: "Original price",
        discount: "Discount",

        branding: "Your brand",
        brandName: "Brand name",
        cta: "Call to action",
        primaryColor: "Primary color",
        backgroundColor: "Background",
        palettes: "Color palettes",

        design: "Design settings",
        template: "Template",
        format: "Image format",

        showPrice: "Show price",
        showDiscount: "Show discount",
        showDescription: "Show description",

        reset: "Reset design",
        livePreview: "Live preview",
        live: "Live",

        downloadPNG: "Download PNG",
        downloadJPG: "Download JPG",

        caption: "Social media caption",
        copy: "Copy",

        privacyTitle: "Private by design",
        privacyDescription: "Your images stay on your device. No uploads. No account required.",

        footer: "Create freely. Publish confidently.",

        sampleName: "Your product name",
        sampleDescription: "Add a short product description.",
        sampleBrand: "YOUR BRAND",
        sampleCTA: "SHOP NOW",

        placeholderImage: "YOUR PRODUCT PHOTO",
        placeholderHint: "Upload an image to get started",

        imageLoaded: "Image loaded successfully!",
        imageRemoved: "Image removed.",
        invalidImage: "Please select a PNG, JPG or WEBP image.",
        imageTooLarge: "Please select an image smaller than 20 MB.",
        imageError: "Unable to open this image.",
        downloaded: "Your design is ready!",
        downloadError: "Unable to export the image.",
        copied: "Caption copied!",
        copyError: "Please select and copy the caption manually.",
        resetDone: "Design reset.",
        confirmReset: "Reset your entire design?",

        minimal: "Minimal",
        modern: "Modern",
        bold: "Bold",

        portrait: "Portrait",
        square: "Square",
        story: "Story",

        off: "OFF",
        freeStudio: "Free Studio",

        namePlaceholder: "Minimalist Desk Lamp",
        descriptionPlaceholder: "Beautiful lighting for your everyday space.",
        captionPlaceholder: "Your caption will appear here..."
    },

    pt: {
        eyebrow: "SEU ESPAÇO CRIATIVO",
        title: "Faça seus produtos se destacarem.",
        subtitle: "Crie conteúdos profissionais em segundos. Sem precisar entender de design.",

        productImage: "Imagem do produto",
        uploadTitle: "Envie a foto do produto",
        uploadDescription: "Clique para selecionar ou arraste a imagem",
        remove: "Remover",

        productDetails: "Detalhes do produto",
        productName: "Nome do produto",
        description: "Descrição curta",
        price: "Preço",
        currency: "Moeda",
        oldPrice: "Preço original",
        discount: "Desconto",

        branding: "Sua marca",
        brandName: "Nome da marca",
        cta: "Chamada para ação",
        primaryColor: "Cor principal",
        backgroundColor: "Fundo",
        palettes: "Paletas de cores",

        design: "Configurações do design",
        template: "Modelo",
        format: "Formato da imagem",

        showPrice: "Mostrar preço",
        showDiscount: "Mostrar desconto",
        showDescription: "Mostrar descrição",

        reset: "Redefinir design",
        livePreview: "Prévia em tempo real",
        live: "Ao vivo",

        downloadPNG: "Baixar PNG",
        downloadJPG: "Baixar JPG",

        caption: "Legenda para redes sociais",
        copy: "Copiar",

        privacyTitle: "Privacidade por padrão",
        privacyDescription: "Suas imagens permanecem no seu dispositivo. Sem envios. Sem cadastro.",

        footer: "Crie livremente. Publique com confiança.",

        sampleName: "Nome do seu produto",
        sampleDescription: "Adicione uma descrição curta do produto.",
        sampleBrand: "SUA MARCA",
        sampleCTA: "COMPRE AGORA",

        placeholderImage: "FOTO DO SEU PRODUTO",
        placeholderHint: "Selecione uma imagem para começar",

        imageLoaded: "Imagem carregada com sucesso!",
        imageRemoved: "Imagem removida.",
        invalidImage: "Selecione uma imagem PNG, JPG ou WEBP.",
        imageTooLarge: "Selecione uma imagem menor que 20 MB.",
        imageError: "Não foi possível abrir a imagem.",
        downloaded: "Seu design está pronto!",
        downloadError: "Não foi possível exportar a imagem.",
        copied: "Legenda copiada!",
        copyError: "Selecione e copie a legenda manualmente.",
        resetDone: "Design redefinido.",
        confirmReset: "Deseja redefinir todo o design?",

        minimal: "Minimalista",
        modern: "Moderno",
        bold: "Impactante",

        portrait: "Retrato",
        square: "Quadrado",
        story: "Story",

        off: "OFF",
        freeStudio: "Estúdio gratuito",

        namePlaceholder: "Luminária de mesa minimalista",
        descriptionPlaceholder: "Iluminação elegante para o seu dia a dia.",
        captionPlaceholder: "Sua legenda aparecerá aqui..."
    }
};

function t(key) {
    return translations[state.language][key] || key;
}

function applyLanguage() {
    translateExtras();
    document.documentElement.lang =
        state.language === "pt" ? "pt-BR" : "en";

    document.querySelectorAll("[data-i18n]")
        .forEach((element) => {
            element.textContent = t(element.dataset.i18n);
        });

    $("productName").placeholder = t("namePlaceholder");
    $("description").placeholder = t("descriptionPlaceholder");
    $("brandName").placeholder = t("sampleBrand");
    $("generatedCaption").placeholder = t("captionPlaceholder");

    document.querySelector(".free-badge").textContent =
        t("freeStudio");

    Array.from($("template").options).forEach((option) => {
        option.textContent = t(option.value);
    });

    Array.from($("format").options).forEach((option) => {
        const [width, height] = FORMATS[option.value];

        option.textContent =
            `${t(option.value)} — ${width} × ${height}`;
    });

    const cta = $("cta").value.trim();

    if (["SHOP NOW", "COMPRE AGORA"].includes(cta)) {
        $("cta").value = t("sampleCTA");
    }
}


/* ========================================
   NOTIFICATIONS
======================================== */

let toastTimer;

function notify(message, error = false) {
    const toast = $("toast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.toggle("error", error);
    toast.hidden = false;

    toastTimer = setTimeout(() => {
        toast.hidden = true;
    }, 3000);
}


/* ========================================
   PRICE PROCESSING
======================================== */

// Convert decimal digits directly to integer cents. Avoid multiplying
// binary floating-point prices by 100 (which can lose a cent).
function decimalCents(text) {
    const [whole, fraction = ""] = text.split(".");
    const cents = Number(whole + fraction.padEnd(2, "0"));

    return Number.isSafeInteger(cents) ? cents : null;
}

function priceCents(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        return null;
    }

    const text = String(value);
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;

    return decimalCents(text);
}

function parsePrice(value) {
    // Grouped thousands must contain exactly three digits per group.
    // Accept English, Brazilian and common space-grouped formats.
    let text = String(value).trim().replace(/[\u00a0\u202f]/g, " ");

    if (/^\d+(?:[.,]\d{1,2})?$/.test(text)) {
        text = text.replace(",", ".");
    } else if (/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) {
        text = text.replace(/,/g, "");
    } else if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(text)) {
        text = text.replace(/\./g, "").replace(",", ".");
    } else if (/^\d{1,3}(?: \d{3})+(?:[.,]\d{1,2})?$/.test(text)) {
        text = text.replace(/ /g, "").replace(",", ".");
    } else {
        return null;
    }

    const cents = decimalCents(text);
    const number = Number(text);

    // Reject amounts that would change when represented as a JS number.
    return cents !== null && priceCents(number) === cents
        ? number
        : null;
}

function formatPrice(value, currency) {
    if (value === null) return "";

    const locale =
        state.language === "pt" ? "pt-BR" : "en-US";

    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency
    }).format(value);
}

function calculateDiscount(price, oldPrice) {
    const current = priceCents(price);
    const original = priceCents(oldPrice);

    if (current === null || original === null || original <= current) {
        return 0;
    }

    // Integer division rounds down without binary floating-point errors.
    return Number((100n * BigInt(original - current)) / BigInt(original));
}


/* ========================================
   DESIGN DATA
======================================== */

function getDesignData() {
    const price = parsePrice($("price").value);
    const oldPrice = parsePrice($("oldPrice").value);

    return {
        name: $("productName").value.trim(),
        description: $("description").value.trim(),
        brand: $("brandName").value.trim(),
        cta: $("cta").value.trim(),

        price,
        oldPrice,

        currency: $("currency").value,

        discount: calculateDiscount(price, oldPrice),

        primary: $("primaryColor").value,
        background: $("backgroundColor").value,

        template: $("template").value,
        format: $("format").value,

        showPrice: $("showPrice").checked,
        showDiscount: $("showDiscount").checked,
        showDescription: $("showDescription").checked
    };
}


/* ========================================
   COLOR UTILITIES
======================================== */

function contrastColor(hex) {
    const value = hex.replace("#", "");

    const channels = [0, 2, 4].map((index) => {
        const channel =
            parseInt(value.slice(index, index + 2), 16) / 255;

        return channel <= 0.04045
            ? channel / 12.92
            : Math.pow((channel + 0.055) / 1.055, 2.4);
    });

    const luminance =
        channels[0] * 0.2126 +
        channels[1] * 0.7152 +
        channels[2] * 0.0722;

    return luminance > 0.179 ? "#111111" : "#FFFFFF";
}

function readableColor(preferred, background) {
    function luminance(hex) {
        const rgb = hex.replace("#", "");

        const values = [0, 2, 4].map((index) => {
            const n = parseInt(
                rgb.slice(index, index + 2), 16
            ) / 255;

            return n <= 0.04045
                ? n / 12.92
                : Math.pow((n + 0.055) / 1.055, 2.4);
        });

        return (
            values[0] * 0.2126 +
            values[1] * 0.7152 +
            values[2] * 0.0722
        );
    }

    const a = luminance(preferred);
    const b = luminance(background);

    const ratio =
        (Math.max(a, b) + 0.05) /
        (Math.min(a, b) + 0.05);

    return ratio >= 4.5
        ? preferred
        : contrastColor(background);
}


/* ========================================
   CANVAS UTILITIES
======================================== */

function roundedRect(x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);

    ctx.beginPath();

    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);

    ctx.closePath();
}

function fillRoundedRect(x, y, width, height, radius, color) {
    ctx.fillStyle = color;

    roundedRect(x, y, width, height, radius);

    ctx.fill();
}

function setFont(size, weight = 400) {
    ctx.font = `${weight} ${size}px Arial, sans-serif`;
}

function drawText(text, x, y, size, color, weight = 400, align = "center") {
    ctx.save();

    setFont(size, weight);

    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";

    ctx.fillText(text, x, y);

    ctx.restore();
}

function fitSingleLine(text, x, y, maxWidth, size, color, weight = 400) {
    ctx.save();

    let currentSize = size;

    setFont(currentSize, weight);

    while (
        ctx.measureText(text).width > maxWidth &&
        currentSize > 18
    ) {
        currentSize -= 1;
        setFont(currentSize, weight);
    }

    let result = text;

    if (ctx.measureText(result).width > maxWidth) {
        const chars = Array.from(result);

        while (
            chars.length &&
            ctx.measureText(chars.join("") + "…").width > maxWidth
        ) {
            chars.pop();
        }

        result = chars.join("") + "…";
    }

    drawText(result, x, y, currentSize, color, weight);

    ctx.restore();
}

function wrapText(text, maxWidth) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];

    let current = "";

    for (const word of words) {
        const test = current ? `${current} ${word}` : word;

        if (ctx.measureText(test).width <= maxWidth) {
            current = test;
            continue;
        }

        if (current) {
            lines.push(current);
            current = "";
        }

        for (const char of Array.from(word)) {
            if (
                current &&
                ctx.measureText(current + char).width > maxWidth
            ) {
                lines.push(current);
                current = char;
            } else {
                current += char;
            }
        }
    }

    if (current) lines.push(current);

    return lines;
}

function drawTextBlock(
    text,
    x,
    y,
    maxWidth,
    maxLines,
    fontSize,
    color,
    weight = 400
) {
    ctx.save();

    let size = fontSize;
    let lines;

    do {
        setFont(size, weight);

        lines = wrapText(text, maxWidth);

        if (lines.length <= maxLines || size <= 20) {
            break;
        }

        size -= 2;

    } while (true);

    if (lines.length > maxLines) {
        lines = lines.slice(0, maxLines);

        const last = Array.from(lines[maxLines - 1]);

        while (
            last.length &&
            ctx.measureText(last.join("") + "…").width > maxWidth
        ) {
            last.pop();
        }

        lines[maxLines - 1] = last.join("") + "…";
    }

    const lineHeight = size * 1.2;

    const startY =
        y - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, index) => {
        drawText(
            line,
            x,
            startY + index * lineHeight,
            size,
            color,
            weight
        );
    });

    ctx.restore();
}


/* ========================================
   IMAGE PROCESSING
======================================== */

async function loadImage(file) {
    if (!file) return;

    const request = ++state.imageRequest;

    const allowed = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowed.includes(file.type)) {
        notify(t("invalidImage"), true);
        return;
    }

    if (file.size > 20 * 1024 * 1024) {
        notify(t("imageTooLarge"), true);
        return;
    }

    const url = URL.createObjectURL(file);

    try {
        const image = new Image();

        image.src = url;

        await image.decode();

        if (request !== state.imageRequest) return;

        if (
            !image.naturalWidth ||
            !image.naturalHeight ||
            image.naturalWidth * image.naturalHeight > 50000000
        ) {
            throw new Error("Invalid image dimensions");
        }

        const scale = Math.min(
            1,
            2400 / Math.max(
                image.naturalWidth,
                image.naturalHeight
            )
        );

        const buffer = document.createElement("canvas");

        buffer.width = Math.max(
            1,
            Math.round(image.naturalWidth * scale)
        );

        buffer.height = Math.max(
            1,
            Math.round(image.naturalHeight * scale)
        );

        buffer.getContext("2d").drawImage(
            image,
            0,
            0,
            buffer.width,
            buffer.height
        );

        state.image = buffer;
        state.imageName = file.name;

        $("imageName").textContent = file.name;
        $("imageInfo").hidden = false;

        render();

        notify(t("imageLoaded"));
        trackUsage("image_loaded");

    } catch (error) {
        if (request === state.imageRequest) {
            notify(t("imageError"), true);
        }

        console.error(error);

    } finally {
        URL.revokeObjectURL(url);
    }
}

function removeImage(showNotification = true) {
    state.imageRequest += 1;

    state.image = null;
    state.imageName = "";

    $("imageInput").value = "";
    $("imageInfo").hidden = true;
    $("imageName").textContent = "";

    render();

    if (showNotification) {
        notify(t("imageRemoved"));
    }
}

function drawImageContained(x, y, width, height) {
    if (!state.image) {
        drawPlaceholder(x, y, width, height);
        return;
    }

    const image = state.image;

    const scale = Math.min(
        width / image.width,
        height / image.height
    );

    const finalWidth = image.width * scale;
    const finalHeight = image.height * scale;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
        image,
        x + (width - finalWidth) / 2,
        y + (height - finalHeight) / 2,
        finalWidth,
        finalHeight
    );
}

function drawPlaceholder(x, y, width, height) {
    const centerX = x + width / 2;
    const centerY = y + height / 2;

    ctx.save();

    ctx.strokeStyle = "#A5B2AA";
    ctx.lineWidth = 3;

    roundedRect(
        centerX - 65,
        centerY - 105,
        130,
        100,
        12
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.arc(
        centerX + 32,
        centerY - 76,
        11,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(centerX - 54, centerY - 20);
    ctx.lineTo(centerX - 18, centerY - 62);
    ctx.lineTo(centerX + 8, centerY - 36);
    ctx.lineTo(centerX + 25, centerY - 53);
    ctx.lineTo(centerX + 54, centerY - 20);

    ctx.stroke();

    drawText(
        t("placeholderImage"),
        centerX,
        centerY + 42,
        27,
        "#64756A",
        700
    );

    drawText(
        t("placeholderHint"),
        centerX,
        centerY + 84,
        23,
        "#64756A"
    );

    ctx.restore();
}


/* ========================================
   DESIGN COMPONENTS
======================================== */

function drawPhotoCard(x, y, width, height, radius = 24) {
    ctx.save();

    ctx.shadowColor = "rgba(0,0,0,0.08)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;

    fillRoundedRect(
        x, y, width, height, radius, "#FFFFFF"
    );

    ctx.restore();

    ctx.save();

    roundedRect(x, y, width, height, radius);
    ctx.clip();

    drawImageContained(
        x + 24,
        y + 24,
        width - 48,
        height - 48
    );

    ctx.restore();
}

function drawDiscountBadge(data, x, y) {
    if (!data.showDiscount || !data.discount) return;

    const text = `${data.discount}% ${t("off")}`;

    setFont(28, 700);

    const width = ctx.measureText(text).width + 48;

    fillRoundedRect(
        x - width,
        y,
        width,
        56,
        28,
        data.primary
    );

    drawText(
        text,
        x - width / 2,
        y + 28,
        28,
        contrastColor(data.primary),
        700
    );
}

function drawPrice(data, x, y, color, maxWidth = 900) {
    if (!data.showPrice || data.price === null) return;

    const price = formatPrice(
        data.price,
        data.currency
    );

    if (data.discount && data.oldPrice !== null) {
        const oldPrice = formatPrice(
            data.oldPrice,
            data.currency
        );

        let size = 30;

        setFont(size, 400);

        while (
            ctx.measureText(oldPrice).width > maxWidth &&
            size > 18
        ) {
            setFont(--size, 400);
        }

        const width = ctx.measureText(oldPrice).width;

        drawText(
            oldPrice,
            x,
            y - 40,
            size,
            color
        );

        ctx.save();

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(x - width / 2, y - 40);
        ctx.lineTo(x + width / 2, y - 40);
        ctx.stroke();

        ctx.restore();
    }

    fitSingleLine(
        price,
        x,
        y + 15,
        maxWidth,
        72,
        color,
        700
    );
}

function drawCTA(data, x, y, width, height) {
    if (!data.cta) return;

    fillRoundedRect(
        x,
        y,
        width,
        height,
        16,
        data.primary
    );

    fitSingleLine(
        data.cta,
        x + width / 2,
        y + height / 2,
        width - 50,
        34,
        contrastColor(data.primary),
        700
    );
}


/* ========================================
   TEMPLATE 01 — MINIMAL
======================================== */

function renderMinimal(data, width, height) {
    const ink = readableColor(
        data.primary,
        data.background
    );

    ctx.fillStyle = data.background;
    ctx.fillRect(0, 0, width, height);

    fitSingleLine(
        data.brand || t("sampleBrand"),
        width / 2,
        height * 0.055,
        width - 120,
        30,
        ink,
        700
    );

    drawPhotoCard(
        60,
        height * 0.10,
        width - 120,
        height * 0.45
    );

    drawDiscountBadge(
        data,
        width - 80,
        height * 0.10 + 20
    );

    drawTextBlock(
        data.name || t("sampleName"),
        width / 2,
        height * 0.62,
        width - 140,
        2,
        54,
        ink,
        700
    );

    if (data.showDescription) {
        drawTextBlock(
            data.description || (
                state.image ? "" : t("sampleDescription")
            ),
            width / 2,
            height * 0.715,
            width - 160,
            2,
            30,
            ink
        );
    }

    drawPrice(
        data,
        width / 2,
        height * 0.82,
        ink
    );

    drawCTA(
        data,
        90,
        height * 0.90,
        width - 180,
        height * 0.065
    );
}


/* ========================================
   TEMPLATE 02 — MODERN
======================================== */

function renderModern(data, width, height) {
    const ink = readableColor(
        data.primary,
        data.background
    );

    ctx.fillStyle = data.background;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = data.primary;
    ctx.fillRect(0, 0, width, height * 0.27);

    fitSingleLine(
        data.brand || t("sampleBrand"),
        width / 2,
        height * 0.055,
        width - 120,
        32,
        contrastColor(data.primary),
        700
    );

    drawPhotoCard(
        55,
        height * 0.11,
        width - 110,
        height * 0.45,
        36
    );

    drawDiscountBadge(
        data,
        width - 75,
        height * 0.11 + 20
    );

    drawTextBlock(
        data.name || t("sampleName"),
        width / 2,
        height * 0.63,
        width - 130,
        2,
        58,
        ink,
        700
    );

    if (data.showDescription) {
        drawTextBlock(
            data.description || (
                state.image ? "" : t("sampleDescription")
            ),
            width / 2,
            height * 0.725,
            width - 150,
            2,
            30,
            ink
        );
    }

    drawPrice(
        data,
        width / 2,
        height * 0.825,
        ink
    );

    drawCTA(
        data,
        180,
        height * 0.90,
        width - 360,
        height * 0.065
    );
}


/* ========================================
   TEMPLATE 03 — BOLD
======================================== */

function renderBold(data, width, height) {
    const ink = contrastColor(data.primary);

    ctx.fillStyle = data.primary;
    ctx.fillRect(0, 0, width, height);

    fitSingleLine(
        data.brand || t("sampleBrand"),
        width / 2,
        height * 0.05,
        width - 100,
        32,
        ink,
        700
    );

    drawPhotoCard(
        45,
        height * 0.10,
        width - 90,
        height * 0.43,
        18
    );

    drawDiscountBadge(
        data,
        width - 65,
        height * 0.10 + 20
    );

    drawTextBlock(
        data.name || t("sampleName"),
        width / 2,
        height * 0.60,
        width - 110,
        2,
        60,
        ink,
        700
    );

    if (data.showDescription) {
        drawTextBlock(
            data.description || (
                state.image ? "" : t("sampleDescription")
            ),
            width / 2,
            height * 0.70,
            width - 140,
            2,
            30,
            ink
        );
    }

    fillRoundedRect(
        45,
        height * 0.77,
        width - 90,
        height * 0.195,
        22,
        data.background
    );

    const bottomInk = readableColor(
        data.primary,
        data.background
    );

    drawPrice(
        data,
        width / 2,
        height * 0.835,
        bottomInk,
        width - 160
    );

    drawCTA(
        data,
        140,
        height * 0.90,
        width - 280,
        height * 0.05
    );
}


/* ========================================
   CAPTION GENERATOR
======================================== */

function generateCaption(data) {
    if (!data.name) return "";

    const lines = [data.name];

    if (data.showDescription && data.description) {
        lines.push("", data.description);
    }

    if (data.showPrice && data.price !== null) {
        lines.push(
            "",
            formatPrice(data.price, data.currency)
        );
    }

    if (data.showDiscount && data.discount) {
        lines.push(`${data.discount}% ${t("off")}`);
    }

    if (data.cta) {
        lines.push("", data.cta);
    }

    if (data.brand) {
        lines.push("", data.brand);
    }

    const hashtag = data.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9 ]/g, "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 5)
        .map((word) =>
            word.charAt(0).toUpperCase() +
            word.slice(1)
        )
        .join("");

    if (hashtag) {
        lines.push("", `#${hashtag}`);
    }

    return lines.join("\n");
}

function updateCaption(data) {
    const field = $("generatedCaption");

    const generated = generateCaption(data);

    if (
        !field.value ||
        field.value === state.lastCaption
    ) {
        field.value = generated;
    }

    state.lastCaption = generated;

    $("copyCaption").disabled =
        !field.value.trim();
}


/* ========================================
   RENDER ENGINE
======================================== */

function render() {
    const data = getDesignData();

    const [width, height] =
        FORMATS[data.format] || FORMATS.portrait;

    if (
        canvas.width !== width ||
        canvas.height !== height
    ) {
        canvas.width = width;
        canvas.height = height;
    }

    ctx.clearRect(0, 0, width, height);

    switch (data.template) {
        case "modern":
            renderModern(data, width, height);
            break;

        case "bold":
            renderBold(data, width, height);
            break;

        default:
            renderMinimal(data, width, height);
    }

    $("dimensions").textContent =
        `${width} × ${height} px`;

    $("discount").textContent =
        data.discount ? `${data.discount}%` : "—";

    $("primaryHex").textContent =
        data.primary.toUpperCase();

    $("backgroundHex").textContent =
        data.background.toUpperCase();

    document.querySelectorAll(".palette")
        .forEach((button) => {
            const active =
                button.dataset.primary.toLowerCase() ===
                    data.primary.toLowerCase() &&
                button.dataset.background.toLowerCase() ===
                    data.background.toLowerCase();

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );
        });

    const validPrice =
        !$("price").value.trim() ||
        data.price !== null;

    const validOldPrice =
        !$("oldPrice").value.trim() ||
        data.oldPrice !== null;

    $("price").setAttribute(
        "aria-invalid",
        String(!validPrice)
    );

    $("oldPrice").setAttribute(
        "aria-invalid",
        String(!validOldPrice)
    );

    $("price").style.borderColor =
        validPrice ? "" : "#B84040";

    $("oldPrice").style.borderColor =
        validOldPrice ? "" : "#B84040";

    const ready =
        Boolean(state.image && data.name) &&
        validPrice &&
        validOldPrice;

    $("downloadPNG").disabled = !ready;
    $("downloadJPG").disabled = !ready;

    updateCaption(data);
}


/* ========================================
   EXPORT ENGINE
======================================== */

function safeFilename(name) {
    return name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 70) || "product-design";
}

function downloadDesign(type) {
    if ($("downloadPNG").disabled) return;

    const data = getDesignData();

    const extension =
        type === "image/jpeg" ? "jpg" : "png";

    const filename =
        `${safeFilename(data.name)}-${data.format}.${extension}`;

    canvas.toBlob((blob) => {
        if (!blob) {
            notify(t("downloadError"), true);
            return;
        }

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);

        link.click();
        link.remove();
        if (!dismissed) support.hidden = false;

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 10000);

        notify(t("downloaded"));
        trackUsage("design_exported", {
            template: data.template,
            format: data.format,
            file_type: extension
        });

    }, type, 0.95);
}


/* ========================================
   CLIPBOARD
======================================== */

async function copyCaption() {
    const field = $("generatedCaption");
    const text = field.value.trim();

    if (!text) return;

    try {
        if (!navigator.clipboard) {
            throw new Error("Clipboard unavailable");
        }

        await navigator.clipboard.writeText(text);

        notify(t("copied"));
        trackUsage("caption_copied");

    } catch {
        field.focus();
        field.select();

        try {
            const copied = document.execCommand("copy");

            if (!copied) {
                throw new Error("Copy unavailable");
            }

            notify(t("copied"));
            trackUsage("caption_copied");

        } catch {
            notify(t("copyError"), true);
        }
    }
}


/* ========================================
   RESET
======================================== */

function resetDesign() {
    if (!window.confirm(t("confirmReset"))) return;

    Object.entries(DEFAULTS).forEach(([id, value]) => {
        const element = $(id);

        if (element.type === "checkbox") {
            element.checked = value;
        } else {
            element.value = value;
        }
    });

    $("cta").value = t("sampleCTA");

    $("generatedCaption").value = "";
    state.lastCaption = "";

    removeImage(false);

    notify(t("resetDone"));
}


/* ========================================
   EVENT LISTENERS
======================================== */

const fields = [
    "productName",
    "description",
    "price",
    "oldPrice",
    "currency",
    "brandName",
    "cta",
    "primaryColor",
    "backgroundColor",
    "template",
    "format",
    "showPrice",
    "showDiscount",
    "showDescription"
];

let renderFrame = null;

function scheduleRender() {
    if (renderFrame !== null) return;

    renderFrame = requestAnimationFrame(() => {
        renderFrame = null;
        render();
    });
}

fields.forEach((id) => {
    $(id).addEventListener("input", scheduleRender);
    $(id).addEventListener("change", scheduleRender);
});

$("imageInput").addEventListener("change", (event) => {
    loadImage(event.target.files[0]);

    event.target.value = "";
});

$("removeImage").addEventListener("click", () => {
    removeImage();
});

const dropZone = $("dropZone");

dropZone.tabIndex = 0;

dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        $("imageInput").click();
    }
});

["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.add("dragover");
    });
});

["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.remove("dragover");
    });
});

dropZone.addEventListener("drop", (event) => {
    loadImage(event.dataTransfer.files[0]);
});

document.addEventListener("dragover", (event) => {
    event.preventDefault();
});

document.addEventListener("drop", (event) => {
    event.preventDefault();
});

document.querySelectorAll(".palette")
    .forEach((button) => {
        button.addEventListener("click", () => {
            $("primaryColor").value =
                button.dataset.primary;

            $("backgroundColor").value =
                button.dataset.background;

            render();
        });
    });

$("template").addEventListener("change", () => {
    trackUsage("template_selected", {
        template: $("template").value
    });
});

$("language").addEventListener("change", (event) => {
    state.language =
        event.target.value === "pt" ? "pt" : "en";

    applyLanguage();
    render();
    trackUsage("language_changed", { language: state.language });
});

$("downloadPNG").addEventListener("click", () => {
    render();
    downloadDesign("image/png");
});

$("downloadJPG").addEventListener("click", () => {
    render();
    downloadDesign("image/jpeg");
});

$("copyCaption").addEventListener(
    "click",
    copyCaption
);

$("generatedCaption").addEventListener("input", () => {
    $("copyCaption").disabled =
        !$("generatedCaption").value.trim();
});

$("resetButton").addEventListener(
    "click",
    resetDesign
);


/* ========================================
   INITIALIZATION
======================================== */

// Optional support appears only after a successful export request.
const support = document.createElement("aside");
support.hidden = true;
support.setAttribute("aria-live","polite");
support.style.cssText = "background:#eef6f0;color:#203e32;padding:16px;border-radius:14px;margin:12px 0;line-height:1.5";
const invitation = document.createElement("span");
const donate = document.createElement("a");
donate.href = "https://ko-fi.com/freewilltools";
donate.target = "_blank";
donate.rel = "noopener noreferrer";
donate.style.cssText = "display:inline-block;color:#184633;font-weight:700;text-decoration:underline;margin:6px 14px 0 0";
const dismiss = document.createElement("button");
dismiss.type = "button";
dismiss.style.cssText = "border:0;background:transparent;color:#31493e;cursor:pointer;padding:8px";
let dismissed = false;
dismiss.onclick = () => {
    dismissed = true;
    support.hidden = true;
    $("downloadJPG").focus({preventScroll:true});
};
support.append(invitation, document.createElement("br"), donate, dismiss);
$("downloadJPG").parentElement.after(support);

const privacyNote = document.createElement("p");
privacyNote.style.cssText = "color:#385248;font-size:14px;line-height:1.5;margin:12px 0";
const demo = document.createElement("button");
demo.type = "button";
demo.style.cssText = "cursor:pointer;border:1px solid #28503f;background:white;color:#234536;border-radius:10px;padding:10px 16px;font-weight:600;margin-bottom:14px";
dropZone.before(privacyNote, demo);
function translateExtras() {
    const pt = state.language === "pt";
    privacyNote.textContent = pt ? "Sua foto fica neste dispositivo. Sem cadastro." : "Your photo stays on this device. No sign-up needed.";
    demo.textContent = pt ? "Testar com um exemplo" : "Try an example";
    invitation.textContent = pt ? "O Product Studio te ajudou? Seu apoio é opcional e ajuda a manter as ferramentas gratuitas." : "Did Product Studio help you? Optional contributions help keep our tools free.";
    donate.textContent = pt ? "Apoiar no Ko-fi ↗" : "Support us on Ko-fi ↗";
    dismiss.textContent = pt ? "Agora não" : "Not now";
}

demo.onclick = () => {
    const pt = state.language === "pt";
    if (state.image || ["productName","description","price","oldPrice","brandName"].some(id => $(id).value.trim())) {
        if (!confirm(pt ? "Substituir a imagem e os dados do produto pelo exemplo?" : "Replace the image and product details with the example?")) return;
    }
    const sample = document.createElement("canvas");
    sample.width = 900;
    sample.height = 620;
    const c = sample.getContext("2d");
    c.fillStyle = "#f7f2e9";
    c.fillRect(0,0,900,620);
    c.fillStyle = "#d6c9b8";
    c.beginPath(); c.ellipse(476,501,270,28,0,0,Math.PI*2); c.fill();
    c.strokeStyle = "#a64e33"; c.lineWidth = 42;
    c.beginPath(); c.arc(611,290,103,0,Math.PI*2); c.stroke();
    const glaze = c.createLinearGradient(211,0,619,0);
    glaze.addColorStop(0,"#b45134"); glaze.addColorStop(.32,"#e79266"); glaze.addColorStop(1,"#923e28");
    c.fillStyle = glaze;
    c.beginPath(); c.roundRect(211,147,408,353,[12,12,99,99]); c.fill();
    c.fillStyle = "#72351f"; c.strokeStyle = "#f7b58b"; c.lineWidth = 10;
    c.beginPath(); c.ellipse(415,147,199,32,0,0,Math.PI*2); c.fill(); c.stroke();
    c.fillStyle = "#fff0cf"; c.beginPath(); c.arc(410,330,56,0,Math.PI*2); c.fill();
    state.imageRequest++;
    state.image = sample;
    state.imageName = "demo.png";
    $("imageInput").value = "";
    $("imageName").textContent = state.imageName;
    $("imageInfo").hidden = false;
    $("productName").value = pt ? "Caneca de cerâmica" : "Ceramic Mug";
    $("description").value = pt ? "Acabamento terracota • 350 ml" : "Terracotta finish • 350 ml";
    $("price").value = "15";
    $("oldPrice").value = "20";
    $("brandName").value = "SOL";
    render();
};

applyLanguage();
render();

console.info("Product Studio v0.1 initialized.");