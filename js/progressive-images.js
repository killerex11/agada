function getFullImageSrc(img) {
if (img.dataset.full) return img.dataset.full;
const src = img.getAttribute('src') || '';
if (!src || src.startsWith('data:') || src.startsWith('http')) return '';
return src.replace(/(\.[^.]+)$/, '-full$1');
}

function attachSkeleton(img) {
    if (img.dataset.skeletonAttached) return;
    img.dataset.skeletonAttached = 'true';

    const wrapper = img.parentElement;
    const markLoaded = () => {
        img.classList.add('img-loaded');
        if (wrapper) wrapper.classList.remove('img-skeleton');
    };

    img.classList.add('img-fade');
    if (wrapper) wrapper.classList.add('img-skeleton');

    if (img.complete && img.naturalWidth > 0) {
        markLoaded();
    } else {
        img.addEventListener('load', markLoaded);
        img.addEventListener('error', markLoaded);
    }
}

function initProgressiveImages() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isSlowOrSaveData = conn && (conn.saveData || ['slow-2g', '2g'].includes(conn.effectiveType));

    const hdObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            hdObserver.unobserve(img);
            if (isSlowOrSaveData || img.dataset.hdLoaded) return;

            const fullSrc = getFullImageSrc(img);
            if (!fullSrc) return;

            const loader = new Image();
            loader.onload = () => {
                img.src = fullSrc;
                img.dataset.hdLoaded = 'true';
            };
            loader.src = fullSrc;
        });
    }, { rootMargin: '200px' });

    const scanImages = () => {
        document.querySelectorAll('img').forEach((img) => {
            if (!img.hasAttribute('fetchpriority')) {
                img.loading = 'lazy';
            }
            img.decoding = 'async';
            attachSkeleton(img);

            const src = img.getAttribute('src') || '';
            if (src.includes('assets/images/') && !img.dataset.hdObserved) {
                img.dataset.hdObserved = 'true';
                hdObserver.observe(img);
            }
        });
    };

    scanImages();
    new MutationObserver(scanImages).observe(document.body, { childList: true, subtree: true });
}

window.getFullImageSrc = getFullImageSrc;

document.addEventListener('DOMContentLoaded', initProgressiveImages);