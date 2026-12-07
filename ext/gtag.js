// Google Analytics (gtag.js) - Shared across Oz-Wanderer.com
(function () {
    // Skip analytics when testing locally on Apache24
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
        return;
    }

    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=G-E1576MP2ER";
    document.head.appendChild(gaScript);

    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;

    gtag("js", new Date());
    gtag("config", "G-E1576MP2ER");
})();