// ! Utility: cookies (permanent)
function getCookie(name) {
    return localStorage.getItem(name) || null;
}

function setCookie(name, value) {
    localStorage.setItem(name, value);
}

const container = document.getElementById('container');
const pane1 = document.getElementById('pane1');
const pane2 = document.getElementById('pane2');
const splitter = document.getElementById('splitter');
const toggleBtn = document.getElementById('toggleOrientation');
const oriIcon = document.getElementById('oriIcon');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const videoIframe = document.getElementById('video');
const chatIframe = document.getElementById('chat');

let orientation = 'portrait'; // ? 'portrait' or 'landscape'
let split = 0.4; // ? Proportion for pane1 (0..1)
let dragging = false;
let controlsTimer = null;
const controlsTimeout = 3000; // ? Milliseconds

// ! Load saved state
function loadState() {
    const savedOri = getCookie('woOrientation');
    const savedSplit = getCookie('woSplit');
    if (savedOri === 'portrait' || savedOri === 'landscape') orientation = savedOri;
    if (savedSplit !== null) {
        const v = parseFloat(savedSplit);
        if (!Number.isNaN(v)) split = Math.min(0.95, Math.max(0.05, v));
    }
}

function saveState() {
    setCookie('woOrientation', orientation);
    setCookie('woSplit', String(split));
}

function applyLayout() {
    container.classList.toggle('portrait', orientation === 'portrait');
    container.classList.toggle('landscape', orientation === 'landscape');

    // ? Update orientation icon
    oriIcon.src = orientation === 'portrait'
        ? "/static/images/portrait.png"
        : "/static/images/landscape.png";

    if (orientation === 'portrait') {
        const h1 = Math.round(split * 10000) / 100;
        pane1.style.left = '0';
        pane1.style.top = '0';
        pane1.style.width = '100%';
        pane1.style.height = h1 + '%';

        pane2.style.left = '0';
        pane2.style.top = h1 + '%';
        pane2.style.width = '100%';
        pane2.style.height = (100 - h1) + '%';

        splitter.style.left = '0';
        splitter.style.width = '100%';
        splitter.style.height = getComputedStyle(document.documentElement).getPropertyValue('--splitter-size') || '10px';
        splitter.style.top = 'calc(' + h1 + '% - ' + (parseFloat(getComputedStyle(splitter).height || 10)/2) + 'px)';
    } else {
        const w1 = Math.round(split * 10000) / 100;
        pane1.style.left = '0';
        pane1.style.top = '0';
        pane1.style.width = w1 + '%';
        pane1.style.height = '100%';

        pane2.style.left = w1 + '%';
        pane2.style.top = '0';
        pane2.style.width = (100 - w1) + '%';
        pane2.style.height = '100%';

        splitter.style.top = '0';
        splitter.style.height = '100%';
        splitter.style.width = getComputedStyle(document.documentElement).getPropertyValue('--splitter-size') || '10px';
        splitter.style.left = 'calc(' + w1 + '% - ' + (parseFloat(getComputedStyle(splitter).width || 10)/2) + 'px)';
    }

    // ? Keep controls inside pane1 bottom-left (between iframes)
    pane1.appendChild(document.getElementById('pane-controls'));
    pane1.appendChild(document.getElementById('pane-controls-right'));

    // ? Ensure controls visibility state is applied to container
    if (!container.classList.contains('controls-visible')) {
        // ? Keep them hidden until user moves pointer
    }
}

// ! Clamp helper
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// ! Pointer handling
function onPointerDown(e) {
    e.preventDefault();
    dragging = true;
    // ? Capture pointer for pointer events
    if (e.pointerId) splitter.setPointerCapture(e.pointerId);
    startX = e.clientX !== undefined ? e.clientX : (e.touches ? e.touches[0].clientX : 0);
    startY = e.clientY !== undefined ? e.clientY : (e.touches ? e.touches[0].clientY : 0);
    startSplit = split;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('touchmove', onPointerMove, {passive:false});
    window.addEventListener('touchend', onPointerUp);
}

function onPointerMove(e) {
    if (!dragging) return;
    e.preventDefault();
    const clientX = e.clientX !== undefined ? e.clientX : (e.touches ? e.touches[0].clientX : 0);
    const clientY = e.clientY !== undefined ? e.clientY : (e.touches ? e.touches[0].clientY : 0);
    const bounds = container.getBoundingClientRect();

    if (orientation === 'portrait') {
        const deltaY = clientY - startY;
        const ratio = bounds.height > 0 ? deltaY / bounds.height : 0;
        split = clamp(startSplit + ratio, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--min-split')) || 0.1, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--max-split')) || 0.9);
    } else {
        const deltaX = clientX - startX;
        const ratio = bounds.width > 0 ? deltaX / bounds.width : 0;
        split = clamp(startSplit + ratio, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--min-split')) || 0.1, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--max-split')) || 0.9);
    }

    applyLayout();
}

function onPointerUp(e) {
    dragging = false;
    try { if (e.pointerId) splitter.releasePointerCapture(e.pointerId); } catch (err) {}
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('touchmove', onPointerMove);
    window.removeEventListener('touchend', onPointerUp);
    saveState();
}

// ! Controls visibility handling
function showControls() {
    if (!container.classList.contains('controls-visible')) container.classList.add('controls-visible');
    if (controlsTimer) clearTimeout(controlsTimer);
    controlsTimer = setTimeout(() => {
        // ? Don't hide while dragging
        if (!dragging) hideControls();
    }, controlsTimeout);
}

function hideControls() {
    if (dragging) return; // ? Defer hiding while dragging
    container.classList.remove('controls-visible');
    if (controlsTimer) { clearTimeout(controlsTimer); controlsTimer = null; }
}

function resetControlsTimer() {
    showControls();
}

// ! Message receiver: show controls when video iframe sends activity, and relay messages between iframes
function handleWindowMessage(event) {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    
    // # Show controls when video iframe sends activity
    if (data.type == 'videoActivity') {
        showControls();
    
    // # Relay userDataUpdated message to video iframe (from chat iframe)
    } else if (data.type === 'userDataUpdated') {
        videoIframe.contentWindow.postMessage(data, '*');
    
    // # Relay roomPassword message to video iframe (from chat iframe)
    } else if (
        data.type === 'roomPassword' &&
        event.origin === window.location.origin &&
        event.source === chatIframe.contentWindow
    ) {
        videoIframe.contentWindow.postMessage(data, window.location.origin);
    }
}

window.addEventListener('message', handleWindowMessage);

// ? Toggle orientation
function toggleOrientation() {
    orientation = (orientation === 'portrait') ? 'landscape' : 'portrait';
    // ? If switching orientation and split is out of bounds (due to very small screen), clamp
    split = clamp(split, 0.05, 0.95);
    applyLayout();
    saveState();
}

// ! Fullscreen
fullscreenBtn.addEventListener('click', function (event) {
    event.stopPropagation();
    if (!document.fullscreenElement) {
        container.requestFullscreen?.();
    } else {
        document.exitFullscreen?.();
    }
});

// ! wire events
// ? Use pointer events when available, otherwise fallback to mouse/touch
splitter.addEventListener('pointerdown', onPointerDown);
splitter.addEventListener('touchstart', function(e){ e.preventDefault(); onPointerDown(e.touches ? e.touches[0] : e); }, {passive:false});
toggleBtn.addEventListener('click', toggleOrientation);

function updateViewportLayout() {
    const viewportHeight = window.visualViewport?.height;
    if (viewportHeight > 0) {
        container.style.height = `${viewportHeight}px`;
    }
    applyLayout();
}

// ? Track the visible viewport, which can differ from 100dvh in Android standalone PWAs.
window.addEventListener('resize', updateViewportLayout);
window.addEventListener('pageshow', updateViewportLayout);
document.addEventListener('visibilitychange', function () {
    if (!document.hidden) updateViewportLayout();
});
document.addEventListener('fullscreenchange', updateViewportLayout);
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateViewportLayout);
}

// ? Auto switch orientation on device rotation (matchMedia)
const mql = window.matchMedia('(orientation: landscape)');
function handleOrientationChange(e) {
    const newOri = e.matches ? 'landscape' : 'portrait';
    if (orientation !== newOri) {
        orientation = newOri;
        updateViewportLayout();
        saveState();
    }
}
if (mql.addEventListener) {
    mql.addEventListener('change', handleOrientationChange);
} else if (mql.addListener) {
    mql.addListener(handleOrientationChange);
}

// ! Init
(function init(){
    loadState();
    // ? If no saved orientation, try matchMedia
    if (!getCookie('woOrientation')) {
        orientation = window.matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait';
    }
    updateViewportLayout();
})();

window.addEventListener('beforeunload', function (e) {
    const confirmationMessage = 'Are you sure you want to leave?';
    e.returnValue = confirmationMessage;
    return confirmationMessage;
});

function sendViewport() {
    const vv = window.visualViewport;
    if (orientation === 'portrait') return; // ? Fallback because the iframe should have the same height as the container

    chatIframe.contentWindow.postMessage({
        type: "viewport",
        height: vv.height,
        offsetTop: vv.offsetTop
    }, "*");
}

if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", sendViewport);
    window.visualViewport.addEventListener("scroll", sendViewport);
}

// ! Check for updates
navigator.serviceWorker.addEventListener("message", event => {
    if (event.data.type === "VERSION") {
        setCookie('latestVersion', event.data.value);
    }
});