// 20261221b: on mobile devices: blogs will breakout and expand to full screen.
// 20261210b: allow clicking SVG paths directly to trigger their link, plus optional data-nopopup="true"
    // 20261210: re-bind SVG hover listeners when BigMap reloads after history.back() / pageshow, and hide popups on loadInBigMap
    const rightPane = document.getElementById("Right-Pane");
    if (rightPane) {
        fetch("/ext/RightPane.html")
            .then(res => res.text())
            .then(html => {
                rightPane.outerHTML = html;
            });
    }
    // Get the version from the meta tag
    const verMeta = document.querySelector('meta[name="version"]');
    const verEl = document.getElementById("version");
    // Display it in the HTML element with id "version"
    if (verMeta && verEl) {
        verEl.textContent = verMeta.getAttribute("content");
    }

 
    function loadNewPage(url) {
        window.top.location.href = url;
    }

    // Load an URL into the Object Frame BigMap
    function loadInBigMap(url) {
       const isMobile = window.innerWidth <= 768 || (navigator.maxTouchPoints > 0 && window.innerWidth <= 900);
       console.log('loadInBigMap', { url, isMobile, innerWidth: window.innerWidth });
        if (window.matchMedia && window.matchMedia('(max-width: 600px)').matches) {
        window.location.href = url;
        return;
    }
        document.querySelectorAll(".maplink-box").forEach(box => {
            box.style.display = "none";
            if (box._popupState) {
                clearTimeout(box._popupState.hideTimer);
                box._popupState.locked = false;
            }
        });
        const bigMap = document.getElementById("BigMap");
        if (bigMap) {
            bigMap.data = url;
        }
    }
        
    // Check if the map has been loaded into Object "BigMap"
    // Once loaded, look for all elements with the class "hover-effect"
    // For each of the returned elements, get their data-path-id attribute
    // Match the data-path-id with the links block for that path and 
    // listen if the mouse is interacting with it in either one of the following
    // mouseover, mousemove, mouseout, mouseenter, mouseleave, click
    // 20261204: updated so not necessary to use all datapath-id specified in SVG file

    (function () {
        const svgObject = document.getElementById("BigMap");
        let boundSvgDoc = null;

        function initMapLinks() {
            if (!svgObject) return;
            const svgDoc = svgObject.contentDocument;
            if (!svgDoc) {
                boundSvgDoc = null;
                return;
            }

            // Skip if this exact SVG document instance is already bound
            if (svgDoc === boundSvgDoc) return;

            const paths = svgDoc.querySelectorAll(".hover-effect");
            if (!paths.length) {
                // Non-map page loaded in BigMap (e.g., UnderConstruction.html or blog page)
                boundSvgDoc = null;
                return;
            }

            boundSvgDoc = svgDoc;

            paths.forEach(path => {
                const linkId = path.getAttribute("data-path-id");
                if (!linkId) return;

                const links = document.getElementById(linkId);
                if (!links) return;

                if (!links._popupState) {
                    links._popupState = { locked: false, hideTimer: null };
                }
                const state = links._popupState;
                clearTimeout(state.hideTimer);
                state.locked = false;
                links.style.display = "none";

                const primaryAnchor = links.querySelector("a");
                const skipPopup = links.classList.contains("no-popup") || links.dataset.nopopup === "true";

                if (primaryAnchor) {
                    path.style.cursor = "pointer";
                    path.addEventListener("click", (event) => {
                        event.preventDefault();
                        clearTimeout(state.hideTimer);
                        state.locked = false;
                        links.style.display = "none";
                        primaryAnchor.click();
                    });
                }

                function positionPopup(event) {
                    const container = document.getElementById("Middle");
                    const maxLeft = container ? Math.max(0, container.clientWidth - 180) : window.innerWidth - 180;
                    const maxTop = container ? Math.max(0, container.clientHeight - 120) : window.innerHeight - 120;

                    const x = Math.min(Math.max(0, event.pageX + 6), maxLeft);
                    const y = Math.min(Math.max(0, event.pageY + 6), maxTop);

                    links.style.zIndex = "1000";
                    links.style.display = "block";
                    links.style.left = `${x}px`;
                    links.style.top = `${y}px`;
                }

                path.addEventListener("mouseover", (event) => {
                    clearTimeout(state.hideTimer);
                    if (!skipPopup && !state.locked) {
                        positionPopup(event);
                        state.locked = true;
                    }
                });

                path.addEventListener("mousemove", (event) => {
                    if (!skipPopup && !state.locked) {
                        positionPopup(event);
                        state.locked = true;
                    }
                });

                path.addEventListener("mouseout", () => {
                    state.hideTimer = setTimeout(() => {
                        if (!links.matches(":hover")) {
                            links.style.display = "none";
                            state.locked = false;
                        }
                    }, 150);
                });

                if (!links.dataset.popupBound) {
                    links.dataset.popupBound = "1";

                    links.addEventListener("mouseenter", () => {
                        clearTimeout(state.hideTimer);
                        links.style.display = "block";
                        state.locked = true;
                    });

                    links.addEventListener("mouseleave", () => {
                        state.locked = false;
                        links.style.display = "none";
                    });
                }
            });
        }

        if (svgObject && svgObject.contentDocument && svgObject.contentDocument.readyState === "complete") {
            initMapLinks();
        }
        document.addEventListener("DOMContentLoaded", initMapLinks);
        if (svgObject) {
            svgObject.addEventListener("load", initMapLinks);
        }
        window.addEventListener("pageshow", () => {
            initMapLinks();
            setTimeout(initMapLinks, 50);
        });
    })();