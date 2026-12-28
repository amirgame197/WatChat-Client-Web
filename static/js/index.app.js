const emojiRegex = /(?:\p{Extended_Pictographic}(?:\uFE0F)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F)?)*)|(?:[0-9#*]\uFE0F?\u20E3)/gu;

let liquidAssDisabled = false;
let mutationObserversDisabled = false;
let prettyEmojisDisabled = false;
let greyColorsEnabled = false;

liquidAssDisabled = getCookie('liquidAssDisabled') === '1' ? true : false;
mutationObserversDisabled = getCookie('mutationObserversDisabled') === '1' ? true : false;
prettyEmojisDisabled = getCookie('prettyEmojisDisabled') === '1' ? true : false;
greyColorsEnabled = getCookie('greyColorsEnabled') === '1' ? true : false;

// ! Utility: cookies (permanent)

function getCookie(name) {
    return localStorage.getItem(name) || null;
}

function setCookie(name, value) {
    localStorage.setItem(name, value);
}

function generateHash(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

// ? Special handling to toggle the FAQ content visibility
function fadeFaqContent(fadeIn=false) {
    const faqContainer = document.getElementById('faqContainer');

    if (!faqContainer)
        return;

    if (fadeIn) {
        faqContainer.style.display = 'inline-block';
    } else {
        setTimeout(() => {
            faqContainer.style.display = 'none';
        }, 300); // ? Match the fade-out duration
    }

    fadeContent(!fadeIn);
    requestAnimationFrame(() => {
        faqContainer.style.opacity = fadeIn ? 1 : 0;
    });
}

// ! Display the content after fully loaded
function fadeContent(fadeIn=false) {
    const containerOuter = document.querySelector('.container-outer');
    const versionNumber = document.querySelector('.version-number');
    const topLeftBtns = document.querySelectorAll('.top-left-btn');

    // ? Toggle the main container
    if (containerOuter) {
        containerOuter.style.opacity = fadeIn ? 1 : 0;
        containerOuter.style.pointerEvents = fadeIn ? 'auto' : 'none';
    }
    
    // ? Toggle top left buttons
    if (topLeftBtns) {
        topLeftBtns.forEach(btn => {
            btn.style.opacity = fadeIn ? 1 : 0;
            btn.style.pointerEvents = fadeIn ? 'auto' : 'none';
        });
    }

    // ? Toggle version number
    if (versionNumber) versionNumber.style.opacity = fadeIn ? 1 : 0;
}

function setWindowLocation(href, timeout=250) {
    fadeContent();
    setTimeout(() => {
        window.location.href = href;
    }, timeout);
}

window.addEventListener('pageshow', () => {
    fadeContent(true);
    fadeFaqContent(false)
});

(function () {
    const THEME_KEY = 'theme';
    const rootEl = document.documentElement;
    const toggle = document.getElementById('themeToggle');
    const icon = document.getElementById('themeIcon');

    function applyTheme(t) {
        if (t === 'light') {
            rootEl.setAttribute('data-theme', 'light');
            toggle.setAttribute('aria-pressed', 'true');
            icon.textContent = '☀️';
        } else {
            rootEl.setAttribute('data-theme', 'dark');
            toggle.setAttribute('aria-pressed', 'false');
            icon.textContent = '🌙';
        }
        window.WatChatTheme.applySavedConfig('index', t);
    }

    let saved = getCookie(THEME_KEY);
    if (!saved) saved = 'dark';
    applyTheme(saved);

    toggle.addEventListener('click', () => {
        const current = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        setCookie(THEME_KEY, next);
        applyTheme(next);
    });
    
    // ? Global scrollbar fadeout
    let globalScrollbarTimeout;
    function handleGlobalScrollbar() {
        document.documentElement.classList.add("scrolling");

        clearTimeout(globalScrollbarTimeout);
        globalScrollbarTimeout = setTimeout(() => {
            document.documentElement.classList.remove("scrolling");
        }, 1000);
    }

    // ? Listen to all scrolling + nested containers
    window.addEventListener("scroll", handleGlobalScrollbar, true);
})();

(function () {
    const avatarBtn = document.getElementById('avatarBtn');
    const avatarInput = document.getElementById('avatarFileInput');
    const userNameEl = document.getElementById('userName');
    const roomNameEl = document.getElementById('room');
    const goBtn = document.getElementById('go');
    const gochatBtn = document.getElementById('gochat');

    const showFaqBtn = document.getElementById('showFaqBtn');
    const hideFaqBtn = document.getElementById('hideFaqBtn');

    userNameEl.value = getCookie('userName');
    roomNameEl.value = getCookie('lastRoom');

    function setAvatarFromStorage() {
        const savedAvatar = getCookie('avatarUrl');
        if (savedAvatar) {
            avatarBtn.style.backgroundImage = `url(${savedAvatar})`;
        } else {
            // ? Fallback to default if not set
            avatarBtn.style.backgroundImage = `url('/static/images/avatar.png')`;
        }
    }

    setAvatarFromStorage();

    avatarBtn.addEventListener('click', () => avatarInput.click());

    avatarInput.addEventListener('change', (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const avatarIdent = generateHash(32);
        const formData = new FormData();
        formData.append('avatar', file);

        fetch(`/upload-avatar/${avatarIdent}`, { method: 'POST', body: formData })
            .then(response => {
            if (response && response.status === 200) {
                setCookie('avatarUrl', `${window.location.origin}/avatars/${avatarIdent}`);
            }
            setAvatarFromStorage();
            })
            .catch(err => console.error('Error uploading avatar:', err));
    });

    userNameEl.addEventListener('change', () => {
        setCookie('userName', userNameEl.value);
    });

    roomNameEl.addEventListener('change', () => {
        setCookie('lastRoom', roomNameEl.value);
    });

    roomNameEl.addEventListener('input', (e) => {
        const cleaned = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
        if (cleaned !== e.target.value) e.target.value = cleaned;
    });

    function isValidName(name, strict) {
        if (typeof name !== 'string') return false;
    
        if (strict) {
            return /^[A-Za-z0-9]+$/.test(name);
        } else {
            return name.trim().length > 0;
        }
    }

    goBtn.addEventListener('click', () => {
        const name = getCookie('userName') || userNameEl.value;
        if (!isValidName(name, false)) {
            showToast('Please enter a valid name');
            return;
        }
        const room = roomNameEl.value;
        if (!isValidName(room, true)) {
            showToast('Please enter a valid room name (alphanumeric only)');
            return;
        }
        const base = window.location.href.replace(/\/?$/, '/');
        setWindowLocation(base + 'room/' + encodeURIComponent(room));
    });

    gochatBtn.addEventListener('click', () => {
        const name = getCookie('userName') || userNameEl.value;
        if (!isValidName(name, false)) {
            showToast('Please enter a valid name');
            return;
        }
        const room = roomNameEl.value;
        if (!isValidName(room, true)) {
            showToast('Please enter a valid room name (alphanumeric only)');
            return;
        }
        const base = window.location.href.replace(/\/?$/, '/');
        setWindowLocation(base + 'room/' + encodeURIComponent(room) + '/chat');
    });

    showFaqBtn.addEventListener('click', () => fadeFaqContent(true));
    hideFaqBtn.addEventListener('click', () => fadeFaqContent(false));

    if (liquidAssDisabled) {
        document.querySelectorAll('.liquidAss-effect').forEach(el => {
            el.style.display = 'none';
        });
    }

    if (greyColorsEnabled) {
        document.querySelectorAll('.liquidAss-shine').forEach(el => {
            el.classList.add('grey-colors');
        });
    }

    function wrapEmojis(element) {
        element.childNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE && emojiRegex.test(node.nodeValue)) {
                const parent = node.parentNode;
                if (parent && !parent.classList.contains("emoji")) {
                    const newHtml = node.nodeValue.replace(emojiRegex, (match) => 
                        `<span class="emoji ${prettyEmojisDisabled ? 'disabled' : ''}">${match}</span>`
                    );
                    const tempDiv = document.createElement("div");
                    tempDiv.innerHTML = newHtml;
                    while (tempDiv.firstChild) {
                        parent.insertBefore(tempDiv.firstChild, node);
                    }
                    parent.removeChild(node);
                }
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                wrapEmojis(node);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        wrapEmojis(document.body);
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        wrapEmojis(node);
                    }
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    });
})();

// ! PWA Install Prompt Logic
(function initPwaPrompt() {
    let deferredPrompt;
    const installBanner = document.getElementById('pwa-install-banner');
    const btnInstall = document.getElementById('pwa-install');
    const btnNotYet = document.getElementById('pwa-not-yet');

    // ? Check if already in standalone mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone || document.referrer.includes('android-app://');

    // ? Check if user clicked "Not yet" within the last 24h
    const hasHiddenPrompt = document.cookie.split('; ').find(row => row.startsWith('hidePwaPrompt='));

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        if (!isStandalone && !hasHiddenPrompt) {
            installBanner.style.display = 'flex';
        }
    });

    btnNotYet.addEventListener('click', () => {
        installBanner.style.display = 'none';
        document.cookie = "hidePwaPrompt=1; max-age=86400; path=/";
    });

    btnInstall.addEventListener('click', async () => {
        installBanner.style.display = 'none';
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            deferredPrompt = null;
        }
    });
})();

// ! Display Version Number
(function displayVersionNumber() {
    const versionNumber = document.getElementById('versionNumber');
    if (!versionNumber) return;
    
    const vn = getCookie('latestVersion');
    if (vn) versionNumber.innerHTML = `&nbsp;WatChat Build v1.${vn}&nbsp;`;

    // ? Check for updates
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.addEventListener("message", event => {
            if (event.data.type === "VERSION") {
                setCookie('latestVersion', event.data.value);
                // ! Update Current
                versionNumber.innerHTML = `&nbsp;WatChat Build v1.${event.data.value}&nbsp;`
            }
        });
    }
})();

// ! Release Notes Modal
(function initReleaseNotes() {
    const modal = document.getElementById('releaseNotesModal');
    const list = document.getElementById('releaseNotesList');
    const openBtn = document.getElementById('releaseNotesBtn');
    const closeBtn = document.getElementById('releaseNotesModalClose');
    const releaseNotesDiff = document.getElementById('releaseNotesDiff');
    const emptyState = '<p class="empty-state">Loading...</p>';

    async function releaseNotesDiffCheck() {
        try {
            const res = await fetch('/static/manifest/releases.json');
            const releases = await res.json();
            const count = Number(getCookie('releaseNotesCount'));

            if (releases.length > count)
                releaseNotesDiff.style.display = 'inline-flex';
                releaseNotesDiff.innerText = `+${releases.length - count}`;
        } catch {}
    } void releaseNotesDiffCheck();
    // # Run the checker in background

    async function renderReleaseNotes() {
        try {
            const res = await fetch('/static/manifest/releases.json');
            if (!res.ok) throw new Error('Failed to fetch release notes :(');

            const releases = await res.json();
            if (!Array.isArray(releases) || releases.length === 0) {
                list.innerHTML = '<p class="empty-state">No release notes available</p>';
                return;
            }

            list.innerHTML = '';
            let unreadCount = releases.length - Number(getCookie('releaseNotesCount'));
            
            releases.slice().reverse().forEach(release => {
                const item = document.createElement('div');
                item.className = `release-item ${unreadCount > 0 ? 'unread' : ''}`;

                const title = document.createElement('div');
                title.className = `release-item-title ${unreadCount > 0 ? 'unread' : ''}`;
                title.textContent = release.title || 'Untitled Release';

                const date = document.createElement('div');
                date.className = 'release-item-date';
                date.textContent = release.date || '';

                const content = document.createElement('div');
                content.className = 'release-item-content';
                content.innerHTML = release.content || '';

                if (unreadCount > 0) unreadCount--;
                item.append(title, date, content);
                list.appendChild(item);
            });

            releaseNotesDiff.style.display = 'none';
            setCookie('releaseNotesCount', releases.length)
        } catch (err) {
            console.error('Failed to load release notes :(', err);
            list.innerHTML = '<p class="empty-state">Failed to load release notes :(</p>';
        }
    }

    function openModal() {
        modal.classList.add('active');
        renderReleaseNotes();
    }

    function closeModal() {
        modal.classList.remove('active');
        setTimeout(() => {
            list.innerHTML = emptyState;
        }, 150);
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
})();

// ! Recent Rooms Logic
(function initRecentRooms() {
    const container = document.getElementById('recentRoomsContainer');
    const list = document.getElementById('recentRoomsList');
    if (!container || !list) return;
    const defaultAvatarAPI = '/robohash/';

    function safeId(roomName) {
        return encodeURIComponent(roomName);
    }

    function getRecentRoomsObject() {
        const raw = getCookie('recentRooms');
        if (!raw) return {};
        try {
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }

    function saveRecentRoomsObject(obj) {
        setCookie('recentRooms', JSON.stringify(obj));
    }

    function removeRecentRoom(roomName) {
        const recentRooms = getRecentRoomsObject();
        delete recentRooms[roomName];
        saveRecentRoomsObject(recentRooms);
        roomStates = {};
        renderRecentRooms();
    }

    function renderRecentRooms() {
        const recentRooms = getRecentRoomsObject();
        const roomNames = Object.keys(recentRooms);

        list.innerHTML = '';

        if (roomNames.length === 0) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'block';

        roomNames.reverse().forEach(roomName => {
            const id = safeId(roomName);
            const item = document.createElement('div');
            item.className = 'room-item';

            item.innerHTML = `
                <div class="room-avatar" id="rr-avatar-${id}" style="background-image: url('/static/images/avatar.png');"></div>
                <div class="room-info">
                    <div class="room-name-wrap">
                        <div class="room-name">${roomName}</div>
                        <span class="diff-badge" id="rr-diff-${id}" style="display:none;"></span>
                    </div>
                    <div class="room-stats">
                        <span id="rr-msgs-${id}">0 Messages</span>
                        <div class="online-indicator">
                            <div class="dot" id="rr-dot-${id}"></div>
                            <span id="rr-online-${id}" class="online-text" style="display:none;"></span>
                        </div>
                    </div>
                </div>
                <div class="room-actions">
                    <button class="room-btn remove-btn" title="Remove from Recent Rooms" aria-label="Remove room">×</button>
                    <button class="room-btn login-btn" title="Login to Room">
                        <svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line></svg>
                    </button>
                    <button class="room-btn chat-btn" title="Enter Chat Only">
                        <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    </button>
                </div>
            `;

            item.querySelector('.remove-btn').addEventListener('click', () => {
                if (confirm(`Are you sure you want to remove ${roomName} from your recent rooms?`)) {
                    removeRecentRoom(roomName);
                }
            });

            item.querySelector('.login-btn').addEventListener('click', () => {
                const base = window.location.href.replace(/\/?$/, '/');
                setWindowLocation(base + 'room/' + encodeURIComponent(roomName));
            });

            item.querySelector('.chat-btn').addEventListener('click', () => {
                setCookie('lastRoom', roomName);
                const base = window.location.href.replace(/\/?$/, '/');
                setWindowLocation(base + 'room/' + encodeURIComponent(roomName) + '/chat');
            });

            list.appendChild(item);
        });

        pollRoomData();
    }

    let roomStates = {};

    async function pollRoomData() {
        const recentRooms = getRecentRoomsObject();
        const roomNames = Object.keys(recentRooms);

        const promises = roomNames.map(async (roomName) => {
            try {
                const res = await fetch(`/api/rooms/${roomName}/info`);
                if (!res.ok) return;

                const data = await res.json();
                const id = safeId(roomName);

                const prev = roomStates[roomName] || {};
                const fetchedCount = Number(data.message_count || 0);
                const savedCount = Number(recentRooms[roomName] || 0);
                const diff = fetchedCount - savedCount;

                if (
                    prev.avatar_url !== data.avatar_url ||
                    prev.message_count !== data.message_count ||
                    prev.online_users !== data.online_users ||
                    prev._diff !== diff
                ) {
                    roomStates[roomName] = { ...data, _diff: diff };

                    const avatarEl = document.getElementById(`rr-avatar-${id}`);
                    const msgsEl = document.getElementById(`rr-msgs-${id}`);
                    const dotEl = document.getElementById(`rr-dot-${id}`);
                    const onlineEl = document.getElementById(`rr-online-${id}`);
                    const badgeEl = document.getElementById(`rr-diff-${id}`);

                    if (avatarEl) {
                        avatarEl.style.backgroundImage = `url(${data.avatar_url || defaultAvatarAPI + roomName})`;
                    }

                    if (msgsEl) {
                        msgsEl.textContent = `${fetchedCount.toLocaleString('en-US')} Message${fetchedCount !== 1 ? 's' : ''}`;
                    }

                    if (dotEl && onlineEl) {
                        const onlineCount = Number(data.online_users || 0);
                        if (onlineCount > 0) {
                            dotEl.className = 'dot active';
                            onlineEl.style.display = 'inline';
                            onlineEl.textContent = `${onlineCount}`;
                        } else {
                            dotEl.className = 'dot';
                            onlineEl.style.display = 'none';
                        }
                    }

                    if (badgeEl) {
                        if (diff > 0) {
                            badgeEl.style.display = 'inline-flex';
                            badgeEl.textContent = `+${diff}`;
                        } else {
                            badgeEl.style.display = 'none';
                            badgeEl.textContent = '';
                        }
                    }
                }
            } catch (err) {
                console.error(`Failed to fetch info for ${roomName}`, err);
            }
        });

        await Promise.all(promises);
    }

    renderRecentRooms();
    setInterval(pollRoomData, 5000);
})();

(function () {
    if (mutationObserversDisabled || liquidAssDisabled) return;
    const parents = new Map();
    const qSelector = '.liquidAss-effect';

    function register(el) {
        const parent = el.parentElement || document.documentElement;
        let entry = parents.get(parent);
        if (!entry) {
            entry = { children: new Set(), lastOpacity: null, lastTransition: null };
            parents.set(parent, entry);
        }
        entry.children.add(el);
        const cs = getComputedStyle(parent);
        el.style.opacity = cs.opacity;
        if (cs.transition) el.style.transition = cs.transition;
    }

    function rebuildAll() {
        parents.clear();
        document.querySelectorAll(qSelector).forEach(register);
    }

    rebuildAll();
    let rafId = null;
    function loop() {
        for (const [parent, entry] of parents) {
            const cs = getComputedStyle(parent);
            const op = cs.opacity;
            if (entry.lastOpacity !== op) {
                entry.lastOpacity = op;
                for (const child of entry.children) child.style.opacity = op;
            }
            const tr = cs.transition;
            if (entry.lastTransition !== tr) {
                entry.lastTransition = tr;
                for (const child of entry.children) child.style.transition = tr;
            }
        }
        rafId = requestAnimationFrame(loop);
    }
    loop();

    const mo = new MutationObserver((mutations) => {
        let needRebuild = false;
        for (const m of mutations) {
            if (m.type === 'childList') {
                if (m.addedNodes.length || m.removedNodes.length) {
                    for (const n of [...m.addedNodes, ...m.removedNodes]) {
                        if (n.nodeType !== 1) continue;
                        if (n.classList && n.classList.contains('liquidAss-effect')) { needRebuild = true; break; }
                        if (n.querySelector && n.querySelector(qSelector)) { needRebuild = true; break; }
                    }
                }
            } else if (m.type === 'attributes' && (m.attributeName === 'class' || m.attributeName === 'style')) {
                const t = m.target;
                if (t.classList && (t.classList.contains('liquidAss-effect') || t.querySelector && t.querySelector(qSelector))) needRebuild = true;
            }
            if (needRebuild) break;
        }
        if (needRebuild) rebuildAll();
    });

    mo.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'style'],
        attributeOldValue: true
    });

    window._syncBlurredOpacity = {
        stop: () => {
            mo.disconnect();
            if (rafId) cancelAnimationFrame(rafId);
            parents.clear();
        }
    };
})();