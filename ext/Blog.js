    // Verison - 261023 Modal image loading and sequencing, Justified-Gallery generation
    // --- NEW: Global Variables for Modal Sequencing ---
    let modalItems = [];
    let currentModalIndex = -1;

    // Helper to build the master list of all media on the page
    function populateModalItems() {
        modalItems = [];
        const allLinks = document.querySelectorAll('article a');
        
        allLinks.forEach(link => {
            const href = link.getAttribute('href') || '';
            const lower = href.toLowerCase();
            const isMediaFile = lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.mp4');
            const isYouTube = href.includes('youtube.com') || href.includes('youtu.be');
            const hasImgChild = link.querySelector('img') !== null;
            const isModalLink = link.classList.contains('modal-link');

            if (isMediaFile || isYouTube || hasImgChild || isModalLink) {
                // Deduplicate by URL (prevents double-counting cloned images in justified galleries)
                if (!modalItems.some(item => item.url === href)) {
                    const figure = link.closest('figure');
                    const figcaption = figure ? figure.querySelector('figcaption') : null;
                    const captionText = link.getAttribute('data-caption') || (figcaption ? figcaption.textContent : '');
                    
                    modalItems.push({ url: href, caption: captionText });
                }
            }
        });
    }

    // --- NEW: Navigation Functions ---
    function showNextModalItem() {
        if (currentModalIndex === -1 || modalItems.length === 0) return;
        currentModalIndex = (currentModalIndex + 1) % modalItems.length; // Loops to start
        const item = modalItems[currentModalIndex];
        openModal(item.url, item.caption);
    }

    function showPrevModalItem() {
        if (currentModalIndex === -1 || modalItems.length === 0) return;
        currentModalIndex = (currentModalIndex - 1 + modalItems.length) % modalItems.length; // Loops to end
        const item = modalItems[currentModalIndex];
        openModal(item.url, item.caption);
    }

    // --- Original Gallery Building Logic ---
    function buildAllGalleries() {
        const galleryGroups = document.querySelectorAll('.image-source');
        
        galleryGroups.forEach((sourceContainer) => {
            const targetContainer = sourceContainer.nextElementSibling;
            if (!targetContainer || !targetContainer.classList.contains('justified-gallery')) return;
            
            targetContainer.innerHTML = '';
            
            const figureItems = Array.from(sourceContainer.querySelectorAll('figure'));
            const containerWidth = targetContainer.clientWidth || 1160;
            const targetRowHeight = 220; 
            const spacing = 8;
            const maxHeightLimit = targetRowHeight * 1.10;

            let currentRow = [];
            let currentRowWidth = 0;

            figureItems.forEach((figItem, index) => {
                const link = figItem.querySelector('a');
                const img = link.querySelector('img');
                
                const figcaption = figItem.querySelector('figcaption');
                const captionText = link.getAttribute('data-caption') || (figcaption ? figcaption.textContent : '');

                const tempImg = new Image();
                tempImg.src = img.src;
                
                const aspectRatio = (tempImg.naturalWidth && tempImg.naturalHeight) ? 
                    (tempImg.naturalWidth / tempImg.naturalHeight) : 1.5;

                const itemWidth = targetRowHeight * aspectRatio;

                currentRow.push({ element: link, caption: captionText, ratio: aspectRatio, width: itemWidth });
                currentRowWidth += itemWidth;

                const totalSpacing = (currentRow.length - 1) * spacing;
                if ((currentRowWidth + totalSpacing) >= containerWidth || index === figureItems.length - 1) {
                    
                    const availableWidth = containerWidth - totalSpacing;
                    let rowHeight = availableWidth / currentRow.reduce((sum, ci) => sum + ci.ratio, 0);

                    if (index === figureItems.length - 1 && rowHeight > maxHeightLimit) {
                        rowHeight = targetRowHeight;
                    }

                    const rowDiv = document.createElement('div');
                    rowDiv.className = 'photo-row';
                    rowDiv.style.height = `${rowHeight}px`;

                    currentRow.forEach(ci => {
                        const clone = ci.element.cloneNode(true);
                        clone.style.width = `${rowHeight * ci.ratio}px`;
                        clone.style.height = `${rowHeight}px`;

                        clone.addEventListener('click', (e) => {
                            e.preventDefault();
                            const targetUrl = clone.getAttribute('href');
                            const currentCaption = clone.getAttribute('data-caption') || ci.caption;
                            
                            // UPDATE: Find index before opening
                            currentModalIndex = modalItems.findIndex(item => item.url === targetUrl);
                            openModal(targetUrl, currentCaption);
                        });

                        rowDiv.appendChild(clone);
                    });

                    targetContainer.appendChild(rowDiv);

                    currentRow = [];
                    currentRowWidth = 0;
                }
            });
        });
    }

    const modal = document.getElementById('mediaModal');
    const modalContainer = document.getElementById('modalContainer');
    const modalClose = document.getElementById('modalClose');
    const modalCaption = document.getElementById('modalCaption');

    function openModal(url, captionText) {
        // Clean up any existing media elements (including wrappers)
        const existingMedia = modalContainer.querySelector('img, video, iframe, .modal-video-wrapper');
        if (existingMedia) existingMedia.remove();

        if (url.toLowerCase().endsWith('.mp4')) {
            const video = document.createElement('video');
            video.src = url;
            video.controls = true;
            video.autoplay = true;
            modalContainer.appendChild(video);
        } else if (url.includes('youtube.com') || url.includes('youtu.be')) {
            
            // 1. Extract the Video ID
            let embedUrl = url;
            if (url.includes('watch?v=')) {
                const videoId = url.split('watch?v=')[1].split('&')[0];
                embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
                
                // 2. Catch the start time if you added &t= to the link
                if (url.includes('&t=')) {
                    const startTime = parseInt(url.split('&t=')[1]);
                    if (!isNaN(startTime)) {
                        embedUrl += `&start=${startTime}`;
                    }
                }
            }

            // Create a wrapper container for the video
            const wrapper = document.createElement('div');
            wrapper.className = 'modal-video-wrapper';
            wrapper.style.width = 'min(90vw, calc(90vh * 16 / 9))'; 
            wrapper.style.display = 'flex';
            wrapper.style.flexDirection = 'column';
            wrapper.style.alignItems = 'flex-end';

            // YouTube Iframe
            const iframe = document.createElement('iframe');
            iframe.src = embedUrl;
            iframe.style.width = '100%';
            iframe.style.aspectRatio = '16/9'; 
            iframe.style.height = 'auto';
            iframe.style.border = '0';
            iframe.style.borderRadius = '6px';
            iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); 
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            wrapper.appendChild(iframe);

            modalContainer.appendChild(wrapper);

        } else if (url.toLowerCase().endsWith('.html')) {
            // Handle standard web pages
            const iframe = document.createElement('iframe');
            iframe.src = url;
            iframe.style.width = '90vw';
            iframe.style.height = '85vh'; 
            iframe.style.border = 'none';
            iframe.style.borderRadius = '6px';
            iframe.style.backgroundColor = '#ffffff'; 
            modalContainer.appendChild(iframe);

        } else {
            const img = document.createElement('img');
            img.src = url;
            modalContainer.appendChild(img);
        }

        if (captionText && captionText.trim() !== '') {
            modalCaption.textContent = captionText;
            modalCaption.style.display = 'block';
        } else {
            modalCaption.textContent = '';
            modalCaption.style.display = 'none';
        }

        modal.style.display = 'flex';
    }

    function closeModal() {
        modal.style.display = 'none';
        
        // Explicitly remove the video wrapper if it exists to keep the DOM clean
        const wrapper = modalContainer.querySelector('.modal-video-wrapper');
        if (wrapper) wrapper.remove();

        const media = modalContainer.querySelector('img, video, iframe');
        if (media) {
            if (media.tagName === 'VIDEO') media.pause();
            media.remove();
        }
        
        modalCaption.style.display = 'none';
        modalCaption.textContent = '';
    }

    modalClose.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // --- UPDATED: Keyboard Controls (Escape, Left, Right) ---
    document.addEventListener('keydown', (e) => {
        // Only trigger if the modal is currently open
        if (modal.style.display === 'flex') {
            if (e.key === 'Escape') closeModal();
            if (e.key === 'ArrowRight') showNextModalItem();
            if (e.key === 'ArrowLeft') showPrevModalItem();
        }
    });

    // --- NEW: Mobile Swipe Detection ---
    let touchstartX = 0;
    let touchendX = 0;

    modal.addEventListener('touchstart', (e) => {
        touchstartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
        touchendX = e.changedTouches[0].screenX;
        handleGesture();
    }, { passive: true });

    function handleGesture() {
        const swipeThreshold = 50; // Minimum slide distance in pixels
        if (modal.style.display === 'flex') {
            if (touchendX < touchstartX - swipeThreshold) {
                showNextModalItem(); // Swiped left
            } else if (touchendX > touchstartX + swipeThreshold) {
                showPrevModalItem(); // Swiped right
            }
        }
    }

    // --- Initialization ---
    document.addEventListener('DOMContentLoaded', () => {
        buildAllGalleries();
        
        // Populate the master list of images for sequencing
        populateModalItems();

        const allLinks = document.querySelectorAll('article a');
        allLinks.forEach(link => {
            const href = link.getAttribute('href') || '';
            const lower = href.toLowerCase();
            const isMediaFile = lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.mp4');
            const isYouTube = href.includes('youtube.com') || href.includes('youtu.be');
            const hasImgChild = link.querySelector('img') !== null;
            
            const isModalLink = link.classList.contains('modal-link');

            if (isMediaFile || isYouTube || hasImgChild || isModalLink) {
                link.addEventListener('click', (e) => {
                    // Check if this link is a clone generated by justified gallery, 
                    // if so, let the clone's own event listener handle it to prevent double-firing
                    if(link.closest('.justified-gallery')) return; 

                    e.preventDefault();
                    const figure = link.closest('figure');
                    const figcaption = figure ? figure.querySelector('figcaption') : null;
                    const captionText = link.getAttribute('data-caption') || (figcaption ? figcaption.textContent : '');
                    
                    // UPDATE: Find index before opening
                    currentModalIndex = modalItems.findIndex(item => item.url === href);
                    openModal(href, captionText);
                });
            }
        });
    });

    window.addEventListener('resize', () => {
        buildAllGalleries();
        // Re-populate list in case the resize altered which elements are visible
        populateModalItems(); 
    });
