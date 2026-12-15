
"use strict";

/* ========================================
   PRODUCT STUDIO
   Privacy & Analytics v0.1
======================================== */

(() => {

    const MEASUREMENT_ID = "G-BHH839C9KF";

    const STORAGE_KEY = "product_studio_analytics_v1";

    let enabled = false;
    let initialized = false;

    const allowedEvents = new Set([
        "image_loaded",
        "design_exported",
        "template_selected",
        "caption_copied",
        "language_changed"
    ]);

    function readConsent() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch {
            return null;
        }
    }

    function saveConsent(value) {
        try {
            localStorage.setItem(STORAGE_KEY, value);
        } catch {
            // The tool remains functional without storage.
        }
    }

    function initializeAnalytics() {

        if (initialized) return;

        initialized = true;

        window.dataLayer = window.dataLayer || [];

        window.gtag = function () {
            window.dataLayer.push(arguments);
        };

        window.gtag("consent", "default", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        window.gtag("js", new Date());

        window.gtag("config", MEASUREMENT_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            send_page_view: true
        });

        const script = document.createElement("script");

        script.async = true;

        script.src =
            "https://www.googletagmanager.com/gtag/js?id=" +
            MEASUREMENT_ID;

        document.head.appendChild(script);
    }

    function acceptAnalytics() {

        saveConsent("accepted");

        enabled = true;

        window["ga-disable-" + MEASUREMENT_ID] = false;

        if (initialized) {
            window.gtag("consent", "update", {
                analytics_storage: "granted"
            });
        } else {
            initializeAnalytics();
        }

        closeBanner();
    }

    function rejectAnalytics() {

        enabled = false;

        saveConsent("rejected");

        window["ga-disable-" + MEASUREMENT_ID] = true;

        if (initialized && window.gtag) {
            window.gtag("consent", "update", {
                analytics_storage: "denied",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied"
            });
        }

        document.cookie.split(";").forEach((cookie) => {

            const name = cookie.split("=")[0].trim();

            if (
                name === "_ga" ||
                name.startsWith("_ga_")
            ) {
                document.cookie =
                    name + "=; Max-Age=0; path=/";

                document.cookie =
                    name + "=; Max-Age=0; path=/; domain=" +
                    location.hostname;
            }
        });

        closeBanner();
    }

    function track(event, parameters = {}) {

        if (
            !enabled ||
            !initialized ||
            !allowedEvents.has(event)
        ) {
            return;
        }

        const safe = {};

        const allowedValues = {
            template: ["minimal", "modern", "bold"],
            format: ["portrait", "square", "story"],
            file_type: ["png", "jpg"],
            language: ["en", "pt"]
        };

        Object.entries(allowedValues).forEach(
            ([key, values]) => {

                if (values.includes(parameters[key])) {
                    safe[key] = parameters[key];
                }
            }
        );

        window.gtag("event", event, safe);
    }

    function closeBanner() {

        const banner = document.getElementById(
            "analyticsConsent"
        );

        if (banner) banner.remove();
    }

    function isPortuguese() {

        const language = document.getElementById(
            "language"
        );

        return language
            ? language.value === "pt"
            : document.documentElement.lang.startsWith("pt");
    }

    function showBanner() {

        closeBanner();

        const pt = isPortuguese();

        const banner = document.createElement("section");

        banner.id = "analyticsConsent";

        banner.className = "analytics-consent";

        banner.setAttribute(
            "aria-label",
            pt ? "Preferências de privacidade"
               : "Privacy preferences"
        );

        banner.innerHTML = `
            <div class="consent-content">

                <h2>
                    ${pt
                        ? "Sua privacidade importa"
                        : "Your privacy matters"}
                </h2>

                <p>
                    ${pt
                        ? "Com sua autorização, utilizamos métricas de uso para melhorar nossa ferramenta. Suas imagens e informações dos produtos não são enviadas ao Analytics."
                        : "With your permission, we use analytics to improve our tool. Your images and product information are not sent to Analytics."}
                </p>

                <a href="privacy.html"
                   target="_blank"
                   rel="noopener noreferrer">

                    ${pt
                        ? "Política de privacidade"
                        : "Privacy policy"}

                </a>

            </div>

            <div class="consent-actions">

                <button type="button"
                        id="rejectAnalytics">

                    ${pt ? "Recusar" : "Decline"}

                </button>

                <button type="button"
                        id="acceptAnalytics">

                    ${pt ? "Aceitar" : "Accept"}

                </button>

            </div>
        `;

        document.body.appendChild(banner);

        document.getElementById("acceptAnalytics")
            .addEventListener("click", acceptAnalytics);

        document.getElementById("rejectAnalytics")
            .addEventListener("click", rejectAnalytics);
    }

    function addPrivacyControls() {

        const footer = document.querySelector(".footer");

        if (!footer) return;

        const controls = document.createElement("div");

        controls.className = "privacy-controls";

        const policy = document.createElement("a");

        policy.href = "privacy.html";

        const settings = document.createElement("button");

        settings.type = "button";

        settings.addEventListener("click", showBanner);

        controls.append(policy, settings);

        footer.appendChild(controls);

        function translateControls() {

            const pt = isPortuguese();

            policy.textContent = pt
                ? "Privacidade"
                : "Privacy policy";

            settings.textContent = pt
                ? "Preferências de privacidade"
                : "Privacy preferences";

            if (
                document.getElementById("analyticsConsent")
            ) {
                showBanner();
            }
        }

        const language = document.getElementById(
            "language"
        );

        if (language) {
            language.addEventListener(
                "change",
                translateControls
            );
        }

        translateControls();
    }

    function initialize() {

        addPrivacyControls();

        const consent = readConsent();

        if (consent === "accepted") {

            enabled = true;

            initializeAnalytics();

        } else if (consent !== "rejected") {

            showBanner();
        }
    }

    window.ProductAnalytics = Object.freeze({
        track,
        showPreferences: showBanner
    });

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );

    } else {

        initialize();
    }

})();
