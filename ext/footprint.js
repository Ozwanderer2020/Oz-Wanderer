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
                window.top.location.href=url;
            }

            // Load an URL into the Object Frame BigMap

            function loadInBigMap(url) {
                  document.getElementById('BigMap').data = url;
                  }
        
    // Check if the map has been loaded into Object "BigMap"
    // Once loaded, look for all elements with the class "hover-effect"
    // For each of the returned elements, get their data-path-id attribute
    // Match the data-path-id with the links block for that path and 
    // listen if the mouse is interacting with it in either one of the following
    // mouseover, mousemove, mouseout, mouseenter, mouseleave
    // and popup the links block when mouse in over the path
    // links block contain links related to that path.
    // If nothing happens, keep listening one path at a cycling of the loop
    // 20261204: updated so not necessary to use all datapath-id specified in SVG file

    (function () {
        const svgObject = document.getElementById("BigMap");
        let initialized = false;

        function initMapLinks() {
            if (initialized || !svgObject) return;
            const svgDoc = svgObject.contentDocument;
            if (!svgDoc) return;

            const paths = svgDoc.querySelectorAll(".hover-effect");
            if (!paths.length) return;
            initialized = true;

            paths.forEach(path => {
                const linkId = path.getAttribute("data-path-id");
                if (!linkId) return;

                const links = document.getElementById(linkId);
                if (!links) return;

                let popupLocked = false;
                let hideTimer = null;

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
                    clearTimeout(hideTimer);
                    if (!popupLocked) {
                        positionPopup(event);
                        popupLocked = true;
                    }
                });

                path.addEventListener("mousemove", (event) => {
                    if (!popupLocked) {
                        positionPopup(event);
                        popupLocked = true;
                    }
                });

                path.addEventListener("mouseout", () => {
                    hideTimer = setTimeout(() => {
                        if (!links.matches(":hover")) {
                            links.style.display = "none";
                            popupLocked = false;
                        }
                    }, 150);
                });

                links.addEventListener("mouseenter", () => {
                    clearTimeout(hideTimer);
                    links.style.display = "block";
                    popupLocked = true;
                });

                links.addEventListener("mouseleave", () => {
                    popupLocked = false;
                    links.style.display = "none";
                });
            });
        }

        if (svgObject && svgObject.contentDocument && svgObject.contentDocument.readyState === "complete") {
            initMapLinks();
        }
        document.addEventListener("DOMContentLoaded", initMapLinks);
        if (svgObject) {
            svgObject.addEventListener("load", initMapLinks);
        }
    })();