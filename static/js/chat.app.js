// ! ============================================
// ! Global Variables and State
// ! ============================================

let socket;
let currentUser = {
    name: '',
    avatar: '',
    fingerprint: ''
};
let currentRoom = ROOM_ALIAS;
let roomPassword = ''

let vapidPublicKey = VAPID_PUBLIC_KEY;
let messages = [];
let cachedRecentUsers = null;
let cachedBlockedList = null;
let cachedBlockedFingerprints = null;
let pinnedMessages = [];
let createdAt = '';
let avatarUrl = '';
let onlineUsers = [];
let recentMedia = [];
let replyingTo = null;
let editingMessage = null;
let contextMenuMessage = null;
let contextMenuProtectionActive = false;
let reactionPickerProtectionActive = false;
let moreDebugMenuProtectionActive = false;
let moreMenuProtectionActive = false;
let loadedMessagesCount = 0;
let hasMoreMessages = true;
let isLoadingMessages = false;
let messageCount = -1;
let messagesLoaded = false;
let isConnected = false;
let connectionStatus = 'Connecting';
let userJoined = '';
let userLeft = '';
let userJoinedVoice = '';
let userLeftVoice = '';
let typingTimeout;
let currentTypingUsers = [];
let currentCustomStatus = '';
let lastRoomStatus = '';
let firstLoad = true;
let contextMenuActive = false;
let reactionPickerActive = false;
let moreMenuActive = false;
let moreDebugMenuActive = false;
const emojiRegex = /(?:\p{Extended_Pictographic}(?:\uFE0F)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F)?)*)|(?:[0-9#*]\uFE0F?\u20E3)/gu;
const rawEmojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const isPhone = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const defaultAvatarAPI = '/robohash/';
const messageChunkSize = isPhone ? 50 : 75;
const maxLoadedMessageChunks = 3;
const maxShownSystemNotifications = 25;
const systemNotifications = [];
let loadedMessageChunks = new Map();
let oldestLoadedOffset = 0;
let newestLoadedOffset = 0;
let loadingMessageOffsets = new Set();
let latestChunkStale = false;
const pendingOutgoingMessages = new Map();
let currentFingerPrint = '';
let baseHeight = window.innerHeight;
let keyboardOpen = false;
const chatHeader = document.querySelector('.chat-header');
const chatFrame = document.querySelector('.chat-frame');
const messageInputContainer = document.querySelector('.message-input-container');
const messageInput = document.getElementById('messageInput');
let messageInputBlurred = true;
const searchInput = document.getElementById('searchInput');
const searchList = document.getElementById('searchList');
const searchResultCount = document.getElementById('searchResultCount');
let searchState = null;
const pinnedList = document.getElementById('pinnedList');
const liquidAssEffectInput = document.getElementById('liquidAssEffectInput');
const liquidAssShineInput = document.getElementById('liquidAssShineInput');
let pendingFile;
const pendingFileCloseBtn = document.getElementById('pendingFileCloseBtn');
const sendBtn = document.getElementById("sendBtn");
let sendBtnState = "voice";
const sendBtnVoice = document.getElementById('sendBtnVoice');
const sendBtnReady = document.getElementById('sendBtnReady');
const sendBtnLoading = SpriteSheetRenderer.generate({
    src: '/static/images/sprite-sheets/Loading.webp',
    frameWidth: 128,
    frameHeight: 128,
    width: 75,
    height: 75,
    frameCount: 119,
    columns: 11,
    fps: 60,
    loop: true,
    paused: true,
    className: 'send-btn-icon',
    title: 'Uploading Now',
    ariaLabel: 'Uploading Now'
});
sendBtnLoading.id = 'sendBtnLoading';
sendBtnLoading.style.maxBlockSize = '75px';
sendBtnLoading.style.marginLeft = '-17.5px';
sendBtnLoading.style.opacity = '0';
sendBtnLoading.style.display = 'none';
sendBtn.appendChild(sendBtnLoading);
const fileInput = document.getElementById('fileInput');
const attachBtn = document.getElementById('attachBtn');
let liquidAssDisabled = false;
let mutationObserversDisabled = false;
let prettyEmojisDisabled = false;
let animationsDisabled = false;
let greyColorsEnabled = false;
const messagesContainer = document.getElementById('messagesContainer');
const topDate = document.getElementById('topDate');
const topDateSpan = document.getElementById('topDateSpan');
let messagesContainerScrollTimeout;
let messagesContainerScrollScheduled = false;
const messagesContainerRect = () => messagesContainer.getBoundingClientRect();
let lastMessagesContainerScrollUpdate = 0;
const userColors = getUserColors();
const voiceChatBtn = document.getElementById('voiceChatBtn');
let onlineVoiceUsers = [];
let inVoiceChat = false;
let voiceChatMuted = true;
let voiceChatDeafened = false;
const VOICE_AUDIO_CONSTRAINTS = {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    channelCount: 1
};
let audioStream = null;
let voicePeerConnection = null;
let voicePublisherSession = null;
const voiceReaderSessions = new Map();
let voiceChatJoining = false;
let voiceChatStarting = false;
let remoteVoiceAudio = [];
const voiceTalkingUsers = new Set();
const voiceActivityMonitors = new Set();
const VOICE_ACTIVITY_THRESHOLD = 0.025;
const VOICE_ACTIVITY_HOLD_MS = 250;
let voiceActivityAudioContext = null;
let voiceUsersRenderFrame = null;
const speakersMuteIndicator = document.getElementById('speakersMuteIndicator');
const voiceStateIndicator = document.getElementById('voiceStateIndicator');
const micMuteIndicator = document.getElementById('micMuteIndicator');
const micMuteDisplay = document.getElementById('micMuteDisplay');
const scrollToBottomBtn = document.getElementById('scrollToBottomBtn');
const unreadBadge = document.getElementById('unreadBadge');
let unreadMessageCount = 0;
const scrollToMentionsBtn = document.getElementById('scrollToMentionsBtn');
const unreadMentionsBadge = document.getElementById('unreadMentionsBadge');
let mentionsBtnTimeout;
const reactionInput = document.getElementById('reactionInput');
const roomAvatar = document.querySelector('.room-avatar');
const roomName = document.getElementById('roomName');
const roomStatus = document.getElementById('roomStatus');
const ownAvatar = document.querySelector('.own-avatar');
const voiceChatModalClose = document.getElementById('voiceChatModalClose');
const searchModalClose = document.getElementById('searchModalClose');
const pinnedModalClose = document.getElementById('pinnedModalClose');
const roomProfileModalClose = document.getElementById('roomProfileModalClose');
const onlineModalClose = document.getElementById('onlineModalClose');
const blockedModalClose = document.getElementById('blockedModalClose');
const seenModalClose = document.getElementById('seenModalClose');
const profileModalClose = document.getElementById('profileModalClose');
const debugModalClose = document.getElementById('debugModalClose');
let debugLogOpen = false;
let anyModalOpen = false;
let activeScrollAnim = null;
let messageVideoObserver;
let messageNotificationAudio;
let messageEventListenersCleanup = new WeakMap();
let pendingFileObjectUrl = null;
const welcomeBox = document.getElementById('welcomeBox');
let welcomeBoxVisible = false;
let loadedToken = '';
const datePicker = document.getElementById('datePicker');
const sendSearchBtn = document.getElementById('sendSearchBtn');
const sendReactionBtn = document.getElementById('sendReactionBtn');
const searchInputCalendar = document.getElementById('searchInputCalendar');
const searchInputFingerprint = document.getElementById('searchInputFingerprint');
const searchFingerprintChip = document.getElementById('searchFingerprintChip');
let searchInputControlsTimeout;
let lastTypingEmit = 0;
const jumpMessageId = JUMP_MESSAGE_ID;


// ! ============================================
// ! Utility Functions
// ! ============================================

function getCookie(name) {
    return localStorage.getItem(name) || null;
}

function setCookie(name, value) {
    localStorage.setItem(name, value);
}

function withMediaAccessParams(mediaUrl) {
    const url = new URL(mediaUrl, window.location.origin);
    url.searchParams.set('sid', socket.id);
    url.searchParams.set('room', currentRoom);
    return url.href;
}

function applyCurrentChatTheme() {
    const mode = getCookie('theme') === 'light' ? 'light' : 'dark';
    window.WatChatTheme.applySavedConfig('chat', mode);
}

applyCurrentChatTheme();

function formatTime(isoString) {
    const date = new Date(isoString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

function escapeHtml(text) {
    // ? Convert unsafe text to HTML-Safe output
    return String(text ?? '').replace(/[<>]/g, c => c === '<' ? '&lt;' : '&gt;');
}

function truncate(str, max = 100) {
    return str.length > max
        ? str.slice(0, max) + '...' : str;
}

// ! Browser token generation functions
function getBrowserFingerprint() {
    const safeGet = (fn) => {
        try { return fn() ?? "null"; } catch (e) { return "null"; }
    };

    // ? Collect all data points synchronously
    const components = [
        safeGet(() => navigator.userAgent),
        safeGet(() => navigator.languages.join(',')),
        safeGet(() => `${screen.width}x${screen.height}`),
        safeGet(() => window.devicePixelRatio),
        safeGet(() => new Date().getTimezoneOffset()),
        safeGet(() => {
            const opt = new Intl.DateTimeFormat().resolvedOptions();
            return `${opt.calendar}~${opt.numberingSystem}~${opt.hourCycle}`;
        }),
        safeGet(() => navigator.hardwareConcurrency),
        safeGet(() => navigator.platform),
        safeGet(() => navigator.deviceMemory),
        
        // # WebGL & Shader
        safeGet(() => {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) return "null|null";
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : "null";
            const format = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
            const shader = format ? `${format.precision}-${format.rangeMin}-${format.rangeMax}` : "null";
            return `${renderer}|${shader}`;
        }),
        
        // # Canvas
        safeGet(() => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return "null";
            canvas.width = 200; canvas.height = 30;
            ctx.textBaseline = "top";
            ctx.font = "14px 'Arial'";
            ctx.fillText("Fingerprint 1.0 😐", 2, 2);
            return canvas.toDataURL();
        })
    ];

    const fingerprintData = components.join('|');

    // # Pseudo-64-bit Hash
    let hash1 = 0;
    let hash2 = 0;
    
    for (let i = 0; i < fingerprintData.length; i++) {
        const char = fingerprintData.charCodeAt(i);
        
        // # First 32-bit chunk
        hash1 = ((hash1 << 5) - hash1) + char;
        hash1 = hash1 & hash1; 
        
        // # Second 32-bit chunk (using a shift of 7 instead of 5)
        hash2 = ((hash2 << 7) - hash2) + char;
        hash2 = hash2 & hash2; 
    }
    
    // ? Combine them to make a longer, unique string (e.g., "1v9k2zm4x8b")
    return Math.abs(hash1).toString(36) + Math.abs(hash2).toString(36);
}

function ensureBrowserToken() {
    // ? If there is no userToken, generate one (64chars) and save it
    loadedToken = getCookie('userToken');

    if (!loadedToken)
    {
        const bytes = new Uint8Array(48);
        crypto.getRandomValues(bytes);

        const token = btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

        loadedToken = token;
        setCookie('userToken', token);
        debugLog.warning('No earlier safety token found for this user. Are you a new user? If not, then you might have lost your older messages.');
    }
}

function bestFitText(element, minFontSize, maxFontSize) {
    let low = minFontSize;
    let high = maxFontSize;
    let best = minFontSize;

    element.style.fontSize = maxFontSize + "px";

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        element.style.fontSize = mid + "px";

        if (element.scrollHeight <= element.clientHeight &&
            element.scrollWidth <= element.clientWidth) {
            best = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    element.style.fontSize = best + "px";
}

function updateRecentRooms(newRoom, addBadge=true) {
    const cookieValue = getCookie('recentRooms');
    let recentRooms = {};

    if (cookieValue) {
        try {
            const parsed = JSON.parse(cookieValue);
            recentRooms = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
        } catch (e) {
            recentRooms = {};
        }
    }

    // ? Move to most recent position by deleting then re-adding
    if (Object.prototype.hasOwnProperty.call(recentRooms, newRoom)) {
        if (addBadge) showUnreadMessages(Number(recentRooms[newRoom]));
        delete recentRooms[newRoom];
    }

    recentRooms[newRoom] = Number(messageCount) || 0;

    // ? Keep only last 50 rooms
    const keys = Object.keys(recentRooms);
    if (keys.length > 50) {
        const oldest = keys[0];
        delete recentRooms[oldest];
    }

    setCookie('recentRooms', JSON.stringify(recentRooms));
}

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

function generateHash(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

fetch('/static/sounds/message.mp3')
    .then(response => {
        if (!response.ok) throw new Error('Unable to load message notification sound');
        return response.blob();
    })
    .then(blob => {
        messageNotificationAudio = new Audio(URL.createObjectURL(blob));
    })
    .catch(() => {});

function toggleWelcomeBox(toggle) {
    if (toggle) {
        welcomeBoxVisible = true;
        welcomeBox.style.display = 'flex';
        requestAnimationFrame(() => welcomeBox.classList.add('active'));
    } else {
        welcomeBoxVisible = false;
        welcomeBox.classList.remove('active');
        setTimeout(() => welcomeBox.style.display = 'none', 250);
    }
    
    updateRoomStatus();
}

function pickDate() {
    return new Promise(resolve => {
        datePicker.type = 'date';

        datePicker.onchange = () => resolve(datePicker.value);
        datePicker.oncancel = () => resolve(null);

        // ? YYYY-MM-DD
        datePicker.showPicker();
    });
}

// ! ============================================
// ! Debug Logger
// ! ============================================

const debugLog = {
    entries: [],
    
    add(level, message) {
        const timestamp = new Date().toLocaleTimeString('en-US');
        const entry = { timestamp, level, message };
        this.entries.push(entry);
        
        // ? Keep only last 100 entries
        if (this.entries.length > 100) {
            this.entries.shift();
        }
        
        console.log(`[${level.toUpperCase()}]`, message);
        if (debugLogOpen) this.render();
    },
    
    info(message) {
        this.add('info', message);
    },
    
    success(message) {
        this.add('success', message);
    },
    
    error(message) {
        this.add('error', message);
    },
    
    warning(message) {
        this.add('warning', message);
    },
    
    render() {
        const container = document.getElementById('debugLog');
        if (!container) return;
        
        container.innerHTML = this.entries.map(entry => `
            <div class="debug-entry">
                <span class="debug-timestamp">${entry.timestamp}</span>
                <span class="debug-level ${entry.level}">[${entry.level.toUpperCase()}]</span>
                <span class="debug-message">${escapeHtml(entry.message)}</span>
            </div>
        `).join('');
        
        container.scrollTop = container.scrollHeight;
    }
};

// ! ============================================
// ! WebSocket Connection
// ! ============================================

function initializeSocket() {
    debugLog.info('Initializing WebSocket connection...');
    ensureBrowserToken();
    
    socket = io({
        transports: ["websocket"],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 1500,
        reconnectionAttempts: Infinity,
        timeout: 10000
    });
    
    // # Connection events
    socket.on('connect', () => {
        debugLog.success('Connected to server, Joining room');
        connectionStatus = 'connected';
        authenticate();
        updateRoomStatus();
        //joinRoom(); // ? Will be called after auth response
    });
    
    socket.on('disconnect', () => {
        messagesLoaded = false;
        isConnected = false;
        debugLog.warning('Disconnected from server');
        connectionStatus = 'disconnected';
        updateRoomStatus();
        if (inVoiceChat || voiceChatJoining || voicePeerConnection) {
            voiceChatJoining = false;
            inVoiceChat = false;
            setInVoiceChat(false);
        }
    });

    socket.on('auth', (data) => {
        const userId = getCookie('userId');

        if (userId) {
            currentFingerPrint = data.info;
        } else {
            setCookie('userId', data.info);
            currentFingerPrint = getBrowserFingerprint();
        }

        currentUser.fingerprint = currentFingerPrint;
        joinRoom();
    });

    socket.on('connect_error', (error) => {
        debugLog.error(`Connection error: ${error.message}`);
        connectionStatus = 'connecting';
        updateRoomStatus();
    });
    
    // # Room events
    socket.on('room_joined', (data) => {
        isConnected = true;
        debugLog.success(`Joined room: ${data.room}`);
        sendRoomPasswordToVideoFrame();
        loadInitialMessages();
        initializeUserData();
        loadRoomInfo();
    });
    
    socket.on('user_joined', (data) => {
        debugLog.info(`User joined: ${data.user.name}`);
        onlineUsers.push(data.user);
        updateOnlineCount(data.online_count);
        renderOnlineUsers();
        userJoined = data.user.name;
        updateRoomStatus()
    });
    
    socket.on('user_left', (data) => {
        debugLog.info(`User left: ${data.name}`);
        onlineUsers = onlineUsers.filter(u => u.sid !== data.sid);
        updateOnlineCount(data.online_count);
        renderOnlineUsers();
        userLeft = data.name;
        updateRoomStatus()
    });
    
    socket.on('online_users_update', (data) => {
        onlineUsers = [...new Map(data.users.map(item => [item.fingerprint, item])).values()]; // ? Keep one fingerprint even if there was more than one
        updateOnlineCount(onlineUsers.length);
        //renderOnlineUsers();
        renderOnlineUsers();
    });
    
    socket.on('user_joined_voice', (data) => {
        if (data.user.sid === socket.id || data.user.fingerprint === currentFingerPrint) {
            voiceChatJoining = false;
            setInVoiceChat(true);
        }

        debugLog.info(`User joined voice chat: ${data.user.name}`);
        const existingIndex = onlineVoiceUsers.findIndex(user => user.sid === data.user.sid);
        
        if (onlineVoiceUsers.length === 0)
            addSystemNotification({
                text: `${data.user.name} <font color="#3390ec">Started a voice chat</font>`,
                clickFunction: () => openModal('voiceChatModal')
            });

        if (existingIndex === -1) {
            onlineVoiceUsers.push(data.user);
        } else {
            onlineVoiceUsers[existingIndex] = data.user;
        }
        renderOnlineVoiceUsers();

        if (inVoiceChat && data.user.sid !== socket.id) {
            syncVoiceMediaReaders().catch(() => {});
        }
        userJoinedVoice = data.user.name;
        updateRoomStatus()
    });
    
    socket.on('user_left_voice', (data) => {
        if (data.user.sid === socket.id || data.user.fingerprint === currentFingerPrint) {
            voiceChatJoining = false;
            setInVoiceChat(false);
        }

        debugLog.info(`User left voice chat: ${data.user.name}`);
        onlineVoiceUsers = onlineVoiceUsers.filter(u => u.sid !== data.user.sid);
        renderOnlineVoiceUsers();

        if (inVoiceChat) {
            removeVoiceReader(data.user.sid);
            syncVoiceMediaReaders().catch(() => {});
        }
        userLeftVoice = data.user.name;
        updateRoomStatus()
    });
    
    socket.on('online_voice_users_update', (data) => {
        onlineVoiceUsers = [...new Map(data.users.map(item => [item.fingerprint, item])).values()]; // ? Keep one fingerprint even if there was more than one
        //renderOnlineVoiceUsers();
        renderOnlineVoiceUsers();
    });

    socket.on('voice_mediamtx_sources_changed', data => {
        if (inVoiceChat && (!data || data.room === currentRoom)) {
            syncVoiceMediaReaders().catch(error => debugLog.warning('Could not refresh voice sources', error));
        }
    });

    socket.on('voice_media_error', data => {
        handleVoiceWebRtcFailure(data && data.message ? data.message : 'Voice connection failed.');
    });
    
    // # Message events
    socket.on('new_message', (data) => {
        debugLog.info(`New message from ${data.message.sender.name}`);
        const pendingTempEntry = [...pendingOutgoingMessages.entries()].find(([, message]) =>
            message.fingerprint === data.message.fingerprint &&
            message.content === data.message.content &&
            message.status === 'sending'
        );
        if (messages.some(message => message.id === data.message.id)) {
            if (pendingTempEntry) {
                Object.assign(pendingTempEntry[1], { ...data.message, status: 'sent' });
            }
            return;
        }
        messageCount++;
        updateRoomStatus();

        // ? Check if this is our own message replacing a temp one
        const tempIndex = messages.findIndex(m =>
            m.id.startsWith('temp_') &&
            m.fingerprint === data.message.fingerprint &&
            m.content === data.message.content &&
            m.status === 'sending'
        );

        if (tempIndex !== -1) {
            // # Replace temp message with real one in data
            const oldTempId = messages[tempIndex].id;
            pendingOutgoingMessages.delete(oldTempId);
            const newRealId = data.message.id;
            replaceLoadedMessage(oldTempId, { ...data.message, status: 'sent' });

            // ? Update any reply_to that pointed to the temp id in memory
            messages.forEach(m => {
                if (m.reply_to === oldTempId) {
                    m.reply_to = newRealId;
                }
            });

            // ? Update only the affected DOM node instead of re-rendering the whole list
            const tempEl = document.querySelector(`[data-message-id="${oldTempId}"]`);
            if (tempEl) {
                // ? Update data attributes and DOM id references
                tempEl.dataset.messageId = newRealId;
                tempEl.dataset.messageFingerprint = data.message.fingerprint || '';

                // ? Update status icon in footer
                const footer = tempEl.querySelector('.message-footer');
                if (footer) {
                    const statusEl = footer.querySelector('.message-status');
                    const sentStatus = createMessageStatusSprite('C2T', 'Sent', true);

                    if (statusEl) statusEl.replaceWith(sentStatus);
                    else footer.appendChild(sentStatus);
                }

                // ? Update any reply-reference DOM nodes that pointed to the temp id
                document.querySelectorAll(`.reply-reference[data-reply-to="${oldTempId}"]`).forEach(el => {
                    el.dataset.replyTo = newRealId;
                });
            }
        } else {
            if (pendingTempEntry) {
                Object.assign(pendingTempEntry[1], { ...data.message, status: 'sent' });
            } else {
                // # Regular new message
                addMessage({ ...data.message, status: 'sent' });

                // ? Increment unread count if not from self
                if (data.message.fingerprint !== currentFingerPrint) {
                    unreadMessageCount++;
                    updateUnreadBadge();

                    if (!window.top.document.hasFocus() && messageNotificationAudio) {
                        messageNotificationAudio.currentTime = 0;
                        messageNotificationAudio.play().catch(() => {});
                    }
                } else {
                    // ? Update recent media if it's a media message
                    if ((data.message.type === 'image' || data.message.type === 'gif') && data.message.media_url) {
                        updateRecentMedia(data.message);
                    }
                }
            }
        }
    });
    
    socket.on('message_edited', (data) => {
        debugLog.info(`Message edited: ${data.message_id}`);
        updateMessageContent(data.message_id, data.content, true);
    });
    
    socket.on('message_deleted', (data) => {
        debugLog.info(`Message deleted: ${data.message_id}`);
        messageCount--;
        removeMessage(data.message_id);
        updateRoomStatus();
    });
    
    socket.on('message_pinned', (data) => {
        debugLog.info('Message pinned');
        pinnedMessages.push(data.message);
        updatePinnedBadge();
        const pinnedModal = document.getElementById('pinnedModal');
        if (pinnedModal && pinnedModal.classList.contains('active')) {
            renderPinnedMessages();
        }

        if (isUserBlocked(data.message.fingerprint)) {
            addSystemNotification({
                text: `A Message Got Pinned`,
                clickFunction: () => openModal('pinnedModal')
            });
        } else {
            addSystemNotification({
                text: `Message "${escapeHtml(truncate(data.message.content) || 'Media')}" Pinned`,
                clickFunction: () => openModal('pinnedModal')
            });
            updateMessagePinned(data.message.id, true);
        }

        if (isScrolledToBottom()) {
            scrollToBottom(true);
        }
    });
    
    socket.on('message_unpinned', (data) => {
        debugLog.info('Message unpinned');
        const unpinnedMessage = pinnedMessages.filter(m => m.id === data.message_id)[0].content;
        pinnedMessages = pinnedMessages.filter(m => m.id !== data.message_id);
        updatePinnedBadge();

        const pinnedModal = document.getElementById('pinnedModal');
        if (pinnedModal && pinnedModal.classList.contains('active')) {
            renderPinnedMessages();
        }

        const message = messages.find(m => m.id === data.message_id);
        let userBlocked = false;
        if (message) {
            userBlocked = isUserBlocked(message.fingerprint);
        }
        if (userBlocked) {
            addSystemNotification({
                text: `A Message Got Unpinned`,
                clickFunction: () => openModal('pinnedModal')
            });
        } else {
            addSystemNotification({
                text: `Message "${escapeHtml(truncate(unpinnedMessage) || 'Media')}" Unpinned`,
                clickFunction: () => openModal('pinnedModal')
            });
            updateMessagePinned(data.message_id, false);
        }
    });
    
    socket.on('reaction_added', (data) => {
        updateMessageReactions(data.message_id, data.reactions);
    });
    
    socket.on('reaction_removed', (data) => {
        updateMessageReactions(data.message_id, data.reactions);
    });
    
    socket.on('typing_update', (data) => {
        updateTypingIndicator(data.typing_users);
    });
    
    socket.on('custom_status_update', (data) => {
        updateCustomStatus(data.custom_status);
    });
    
    socket.on('messages_seen', (data) => {
        data.messages.forEach(msg => {
            updateMessageSeen(msg.id, msg.seen_by);
            //debugLog.info("Someone saw a message")
        });
    });
    
    socket.on('room_avatar_changed', (data) => {
        avatarUrl = data.avatar;
        setLoadingAvatar(roomAvatar, `${avatarUrl}?sid=${socket.id}&room=${currentRoom}`);

        addSystemNotification({
            text: `Room Avatar Changed`,
            clickFunction: () => showRoomProfile()
        });
        if (document.getElementById('roomProfileModal').classList.contains('active')) {
            showRoomProfile();
        }
    });
    

    socket.on('password_required', () => {
        const password = prompt('This room is password protected. \nPlease enter the password to continue:');
        if (password !== null && password.trim() !== '') {
            roomPassword = password;

            socket.disconnect();
            socket.connect();
        } else {
            showToast('Password authentication aborted. Please refresh the page to try again');
        }
    });
    
    socket.on('password_incorrect', () => {
        const password = prompt('The given room password is incorrect. \nPlease try another password:');
        if (password !== null && password.trim() !== '') {
            roomPassword = password;

            socket.disconnect();
            socket.connect();
        } else {
            showToast('Password authentication aborted. Please refresh the page to try again');
        }
    });
    
    socket.on('password_advised', () => {
        const password = prompt(`Welcome to ${currentRoom}! \nYou can setup a new password for this room. This will encrypt all room data with your custom key, instead of WatChat's Default Encryption. \nPlease choose a password or just continue:`);
        if (password !== null && password.trim() !== '') {
            roomPassword = password;

            socket.emit('password_set_request', {
                room: currentRoom,
                password: password
            });
        }
    });
    
    socket.on('password_already_set', () => {
        showToast(`${currentRoom} already has a password!`)
    });
    
    socket.on('password_set_success', () => {
        sendRoomPasswordToVideoFrame();
        messageInput.value = 'Room password set by Me.';
        sendMessage();
    });

    
    socket.on('error', (data) => {
        debugLog.error(data.message);
    });


    socket.on('playPause', (data) => {
        addSystemNotification({
            text: data.doer + ` <font color="#3390ec">${data.status == 'play' ? 'Played' : 'Paused'} the video</font>`,
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });
    
    socket.on('playbackspeed', (data) => {
        addSystemNotification({
            text: data.doer + ' <font color="#3390ec">Changed playback speed to ' + data.speed + 'x</font>',
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });
    
    socket.on('seek', (data) => {
        addSystemNotification({
            text: data.doer + ' <font color="#3390ec">Changed video time to ' + formatDataTime(data.time) + '</font>',
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });
    
    socket.on('videoState', (data) => {
        if(data.doer) {
            addSystemNotification({
                text: data.doer + ' <font color="#3390ec">Reset the video</font>',
                clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
            });
        }
    });
    
    socket.on('videoStateSync', (data) => {
        addSystemNotification({
            text: data.doer + ' <font color="#3390ec">Synced the video</font>',
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });
    
    socket.on('subtitleUpdated', (data) => {
        addSystemNotification({
            text: data.doer + ' <font color="#3390ec">Updated the video subtitle</font>',
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });
    
    socket.on('userVideoTime', (data) => {
        document.getElementById(`${data.user} status`).textContent = `Video Time: ${formatDataTime(data.time)}`;
        //addSystemNotification({ text: data.user + ' <font color="#3390ec">Updated their video time: ' + data.time + '</font>' });
    });
    
    socket.on('userVideoLoaded', (data) => {
        addSystemNotification({
            text: data.doer + ` <font color="#3390ec">Loaded their video ${data.locally ? 'from a local file' : 'from a URL'}</font>`,
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });

    socket.on('livestream_started', (data) => {
        const userName = escapeHtml(data.user && data.user.name ? data.user.name : 'Someone');
        const streamKind = data.kind === 'camera' ? 'camera' : 'screen';
        addSystemNotification({
            text: `${userName} <font color="#3390ec">Started live streaming their ${streamKind}</font>`,
            clickFunction: () => showUserProfile(onlineUsers.find(u => u.name === data.doer))
        });
    });
    
    socket.on('serverMessage', (data) => {
        addSystemNotification({
            text: `Server Message: <font color="#3390ec">${data.message}</font>`
        });
    });

}

function authenticate() {
    const userId = getCookie('userId');

    if (userId) {
        socket.emit('auth', {
            info: userId
        });
    } else {
        socket.emit('auth', {
            info: getBrowserFingerprint()
        });
    }
}

function joinRoom() {
    socket.emit('join_room_chat', {
        room: currentRoom,
        name: currentUser.name,
        avatar: currentUser.avatar,
        device_type: getDeviceType(),
        fingerprint: currentFingerPrint,
        password: roomPassword
    });
}

// ! If an iframe, send the room password to the iframe manager (container) indicating it should be used for video iframe access
function sendRoomPasswordToVideoFrame() {
    if (window.self !== window.top) {
        window.parent.postMessage({
            type: 'roomPassword',
            password: roomPassword
        }, window.location.origin);
    }
}

function getDeviceType() {
    const userAgent = navigator.userAgent || '';
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    const isPWA = window.matchMedia('(display-mode: standalone)').matches
        || navigator.standalone === true
        || document.referrer.startsWith('android-app://');

    if (isPWA) {
        if (/android/i.test(userAgent) || /android/i.test(platform))                                        return 'android';
        if (/iphone|ipad|ipod/i.test(userAgent) || (/mac/i.test(platform) && navigator.maxTouchPoints > 1)) return 'ios';
        if (/mac/i.test(platform))                                                                          return 'macos';
        if (/win/i.test(platform) || /windows/i.test(userAgent))                                            return 'windows';
        if (/linux/i.test(platform) || /linux/i.test(userAgent))                                            return 'linux';
    }

    const brands = navigator.userAgentData?.brands?.map(brand => brand.brand).join(' ') || '';
    const browserData = `${userAgent} ${brands}`;

    if (/samsungbrowser/i.test(browserData))                                            return 'samsung-browser';
    if (/edg(?:e|a|ios)?\//i.test(userAgent) || /Microsoft Edge/i.test(brands))         return 'edge';
    if (/opr\//i.test(userAgent) || /opera/i.test(browserData))                         return 'opera';
    if (/firefox|fxios/i.test(userAgent))                                               return 'firefox';
    if (/safari/i.test(userAgent) && !/chrome|chromium|crios|android/i.test(userAgent)) return 'safari';
    if (/chrome|chromium|crios/i.test(browserData))                                     return 'chrome';

    // ? Fallback to default as chrome
    return 'chrome';
}

function renderDeviceType(deviceType) {
    switch (deviceType) {
        case 'android':
            return "<img src='/static/images/device-icons/android.svg' class='device-icon' title='Android Device' />";
        
        case 'ios':
            return "<img src='/static/images/device-icons/ios.svg' class='device-icon' title='iOS Device' />";
        
        case 'macos':
            return "<img src='/static/images/device-icons/macos.svg' class='device-icon' title='macOS Device' />";
        
        case 'windows':
            return "<img src='/static/images/device-icons/windows.svg' class='device-icon' title='Windows Device' />";
        
        case 'linux':
            return "<img src='/static/images/device-icons/linux.svg' class='device-icon' title='Linux Device' />";
        
        case 'samsung-browser':
            return "<img src='/static/images/device-icons/samsung-browser.svg' class='device-icon' title='Samsung Browser' />";
        
        case 'edge':
            return "<img src='/static/images/device-icons/edge.svg' class='device-icon' title='Edge Browser' />";
        
        case 'opera':
            return "<img src='/static/images/device-icons/opera.svg' class='device-icon' title='Opera Browser' />";
        
        case 'firefox':
            return "<img src='/static/images/device-icons/firefox.svg' class='device-icon' title='Firefox Browser' />";
        
        case 'safari':
            return "<img src='/static/images/device-icons/safari.svg' class='device-icon' title='Safari Browser' />";
        
        // ? Default is 'chrome'
        default:
            return "<img src='/static/images/device-icons/chrome.svg' class='device-icon' title='Chrome Browser' />";
    }
}

function updateRoomStatus() {
    let status = '';
    const statusEl = document.getElementById('roomStatus');
    
    // ? Remove all animation classes
    statusEl.classList.remove('typing-status', 'custom-status', 'connecting-status');
    
    // # If the status is disconnected, show a disconnected message
    if (connectionStatus === 'disconnected') {
        status = 'Network Access Lost. Refreshing';
        statusEl.classList.add('connecting-status');
    
    // # If the status is connecting, show a connecting message
    } else if (connectionStatus === 'connecting') {
        status = 'Connecting';
        statusEl.classList.add('connecting-status');
    
    // # If there are users typing, show the typing users
    } else if (currentTypingUsers.length > 0) {
        const names = currentTypingUsers.map(u => u.name).join(' and ');
        status = `${names} ${currentTypingUsers.length === 1 ? 'is' : 'are'} typing`;
        statusEl.classList.add('typing-status');
    
    // # If there is a custom status, show that instead
    } else if (currentCustomStatus) {
        status = currentCustomStatus;
        statusEl.classList.add('custom-status');
    
    // # If a user joined the chat
    } else if (userJoined !== '') {
        status = `${userJoined} has joined the room`;
        userJoined = ''
        setTimeout(() => {
            updateRoomStatus();
        }, 3000);
    
    // # If a user left the chat
    } else if (userLeft !== '') {
        status = `${userLeft} has left the room`;
        userLeft = ''
        setTimeout(() => {
            updateRoomStatus();
        }, 3000);
    
    // # If a user joined voice chat
    } else if (userJoinedVoice !== '') {
        status = `${userJoinedVoice} has joined the voice chat`;
        userJoinedVoice = ''
        setTimeout(() => {
            updateRoomStatus();
        }, 3000);
    
    // # If a user left voice chat
    } else if (userLeftVoice !== '') {
        status = `${userLeftVoice} has left the voice chat`;
        userLeftVoice = ''
        setTimeout(() => {
            updateRoomStatus();
        }, 3000);
    
    // # Indicate the messages count (if any)
    } else {
        if (welcomeBoxVisible) {
            status = 'No Messages yet';
        
        } else if (messageCount <= 0) {
            status = 'Resolving Messages';
            statusEl.classList.add('connecting-status');
        
        } else {
            status = `${messageCount.toLocaleString('en-US')} Message${messageCount == 1 ? '' : 's'}`;
        }
    }

    // ? Dont animate if upload progress update
    if (status.endsWith('%') && lastRoomStatus.endsWith('%')) {
        statusEl.textContent = status;
        bestFitText(statusEl, 6, 13);

        lastRoomStatus = status;
        return
    }
    
    // ? Only animate if the status actually changed
    if (status !== lastRoomStatus) {
        statusEl.classList.add('fade-out-up');
        
        setTimeout(() => {
            statusEl.textContent = status;
            bestFitText(statusEl, 6, 13);

            statusEl.classList.remove('fade-out-up');
            statusEl.classList.add('fade-in-bottom');
            
            setTimeout(() => {
                statusEl.classList.remove('fade-in-bottom');
            }, 100);
        }, 100);
        
        lastRoomStatus = status;
    }
}

function updateOnlineCount(count) {
    document.getElementById('onlineBadge').textContent = count;
}

function updateUnreadBadge() {
    if (unreadMessageCount > 0) {
        unreadBadge.textContent = `+${unreadMessageCount}`;
        unreadBadge.style.display = 'flex';
    } else {
        unreadBadge.style.display = 'none';
    }
}

function updatePinnedBadge() {
    const badge = document.getElementById('pinnedBadge');
    if (pinnedMessages.length > 0) {
        badge.textContent = pinnedMessages.length;
        badge.style.display = 'block';
        badge.style.opacity = 1;
    } else {
        badge.style.display = 'none';
    }
}

// ! ============================================
// ! Message Loading and Rendering
// ! ============================================

function rebuildLoadedMessages() {
    const offsets = [...loadedMessageChunks.keys()].sort((a, b) => b - a);
    messages = offsets.flatMap(offset => loadedMessageChunks.get(offset) || []);
    loadedMessagesCount = messages.length;
    cachedRecentUsers = null;

    if (offsets.length > 0) {
        oldestLoadedOffset = offsets[0];
        newestLoadedOffset = offsets[offsets.length - 1];

        // ? The oldest chunk may hold fewer than messageChunkSize messages (room boundary, partial top or deletions)
        // ? So base "has more" on its real length: older messages exist only while the oldest loaded message hasn't reached the room's beginning
        
        // ? I have no idea what this means
        const oldestChunk = loadedMessageChunks.get(oldestLoadedOffset) || [];
        hasMoreMessages = oldestLoadedOffset + oldestChunk.length < messageCount;
    } else {
        oldestLoadedOffset = 0;
        newestLoadedOffset = 0;
        hasMoreMessages = messageCount > 0;
    }
}

function replaceLoadedMessage(messageId, newMessage) {
    // ! Messages is derived from loadedMessageChunks, so the chunk is what has to be mutated
    for (const chunk of loadedMessageChunks.values()) {
        const index = chunk.findIndex(m => m.id === messageId);
        if (index !== -1) {
            chunk[index] = newMessage;
            rebuildLoadedMessages();
            return true;
        }
    }
    return false;
}

function shiftLoadedChunkOffsets(delta) {
    if (delta === 0 || loadedMessageChunks.size === 0) return;
    // 

    // ? Keeps chunk bases (except the live chunk) aligned with message positions. Every incoming message pushes all older messages one position further from the end of the room
    const shifted = new Map();
    for (const [offset, chunk] of loadedMessageChunks) {
        const newOffset = offset === 0 ? 0 : Math.max(1, offset + delta);
        if (!shifted.has(newOffset)) shifted.set(newOffset, chunk);
    }
    loadedMessageChunks = shifted;
}

function appendLiveMessage(message) {
    // ! Append an incoming message to the live chunk (offset 0) and cascade any overflow down through the older chunks 
    const liveChunk = loadedMessageChunks.get(0) || [];
    liveChunk.push(message);
    loadedMessageChunks.set(0, liveChunk);

    // ? Every older chunk is now one position further from the end of the room
    shiftLoadedChunkOffsets(1);

    if (liveChunk.length <= messageChunkSize) return null;

    let overflow = liveChunk.shift();
    let receiverKey = messageChunkSize + 1;
    let evicted = null;

    while (overflow) {
        if (!loadedMessageChunks.has(receiverKey)) {
            const newChunkKey = receiverKey - 1; // ? Key matching the overflow message's position
            if (loadedMessageChunks.size < maxLoadedMessageChunks && !loadedMessageChunks.has(newChunkKey)) {
                // ? A chunk slot is still free? grow the window downwards instead of evicting
                loadedMessageChunks.set(newChunkKey, [overflow]);
            } else {
                evicted = overflow;
            }
            break;
        }

        const receiver = loadedMessageChunks.get(receiverKey);
        receiver.push(overflow); // ? Append at the newest end of the older chunk

        loadedMessageChunks.delete(receiverKey);
        loadedMessageChunks.set(receiverKey - 1, receiver);

        if (receiver.length > messageChunkSize) {
            overflow = receiver.shift(); // ? Hand the receiver's oldest entry further down
            receiverKey += messageChunkSize;
        } else {
            overflow = null; // ? Fully absorbed, nothing evicted
        }
    }

    return evicted;
}

function captureMessageScrollAnchor(container = messagesContainer) {
    const containerRect = container.getBoundingClientRect();
    const messageEl = [...container.querySelectorAll('.message')].find(el => {
        const rect = el.getBoundingClientRect();
        return rect.bottom > containerRect.top && rect.top < containerRect.bottom;
    });

    if (!messageEl) return null;
    return {
        id: messageEl.dataset.messageId,
        top: messageEl.getBoundingClientRect().top
    };
}

function restoreMessageScrollAnchor(anchor, container = messagesContainer) {
    if (!anchor) return;
    requestAnimationFrame(() => {
        const messageEl = [...container.querySelectorAll('.message')]
            .find(el => el.dataset.messageId === anchor.id);
        if (!messageEl) return;
        container.scrollTop += messageEl.getBoundingClientRect().top - anchor.top;
    });
}

async function loadMessageChunk(offset, direction = 'replace', limit = messageChunkSize) {
    offset = Math.max(0, offset);
    limit = Math.max(1, Math.min(messageChunkSize, limit));
    if (loadingMessageOffsets.has(offset) || (direction !== 'replace' && loadedMessageChunks.has(offset))) return false;

    loadingMessageOffsets.add(offset);
    const anchor = direction === 'replace' ? null : captureMessageScrollAnchor();

    try {
        const response = await fetch(
            `/api/rooms/${currentRoom}/messages?sid=${socket.id}&offset=${offset}&limit=${limit}`
        );
        if (!response.ok) throw new Error(`HTTP Error ${response.status}`);

        const data = await response.json();
        messageCount = data.total;

        if (direction === 'replace') {
            loadedMessageChunks = new Map([[offset, data.messages]]);
        } else {
            loadedMessageChunks.set(offset, data.messages);
        }

        const offsets = [...loadedMessageChunks.keys()].sort((a, b) => a - b);
        while (offsets.length > maxLoadedMessageChunks) {
            const evictedOffset = direction === 'older' ? offsets.shift() : offsets.pop();
            loadedMessageChunks.delete(evictedOffset);
        }

        const previousMessages = messages;
        rebuildLoadedMessages();

        if (direction === 'replace') renderMessages();
        else reconcileRenderedMessages(previousMessages);

        restoreMessageScrollAnchor(anchor);
        return true;
    } catch (error) {
        debugLog.error(`Failed to load message chunk: ${error.message}`);
        return false;
    } finally {
        loadingMessageOffsets.delete(offset);
    }
}

// ! ============================================
// ! Message Loading Spinner
// ! ============================================

function createSpinnerHTML() {
    return `<div class="messages-spinner-wrap">
        <div class="messages-spinner-bg">
            <svg class="tg-spinner" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="18" />
            </svg>
        </div>
    </div>`;
}

function showMessagesSpinner(position) {
    // ? position: 'top' for older messages, 'bottom' for newer messages
    const messagesList = document.getElementById('messagesList');
    if (!messagesList) return null;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = createSpinnerHTML();
    const spinner = wrapper.firstElementChild;

    if (position === 'top') {
        spinner.classList.add('top');
    } else {
        spinner.classList.add('bottom');
    }

    messagesList.append(spinner);
    setTimeout(() => { spinner.classList.add('fade-in'); }, 100);
    return spinner;
}

function hideMessagesSpinner(spinner) {
    if (!spinner) return;
    spinner.classList.add('fade-out');
    spinner.addEventListener('transitionend', () => spinner.remove(), { once: true });

    // ? Fallback in case transitionend doesn't fire
    setTimeout(() => { if (spinner.parentNode) spinner.remove(); }, 400);
}

async function loadOlderMessages() {
    if (!hasMoreMessages) return;

    const spinner = showMessagesSpinner('top');
    const oldestChunk = loadedMessageChunks.get(oldestLoadedOffset);
    const offset = loadedMessageChunks.size === 0
        ? 0
        : oldestLoadedOffset + (oldestChunk ? oldestChunk.length : messageChunkSize);
    await loadMessageChunk(offset, 'older');
    hideMessagesSpinner(spinner);
}

async function loadNewerMessages() {
    if (newestLoadedOffset <= 0) return;

    const spinner = showMessagesSpinner('bottom');
    const offset = Math.max(0, newestLoadedOffset - messageChunkSize);
    const limit = Math.min(messageChunkSize, newestLoadedOffset - offset);
    await loadMessageChunk(offset, 'newer', limit);
    hideMessagesSpinner(spinner);
}

async function loadLatestMessages() {
    const loaded = await loadMessageChunk(0, 'replace');
    if (loaded) latestChunkStale = false;
    return loaded;
}

async function locateAndScrollToChunk(messageId=null, dateString=null) {
    closeModal('searchModal');
    closeModal('pinnedModal');

    try {
        const response = await fetch(
            `/api/rooms/${currentRoom}/get-custom-chunk?sid=${socket.id}${messageId ? '&message_id=' + encodeURIComponent(messageId) : ''}${dateString ? '&date_string=' + encodeURIComponent(dateString) : ''}&chunk_size=${messageChunkSize}`
        );
        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.error || `HTTP Error ${response.status}`);
        }

        const data = await response.json();
        const loaded = await loadMessageChunk(data.chunk * messageChunkSize, 'replace');
        if (!loaded) return;

        requestAnimationFrame(() => {
            if (data.message_id) {
                const messageEl = messagesContainer.querySelector(`[data-message-id="${data.message_id}"]`);

                if (messageEl) scrollMessageIntoView(messageEl);
                else showToast('Message is no longer available');
            }
        });
    
    } catch (error) {
        debugLog.error(`Failed to locate chunk: ${error.message}`);
        showToast(`Unable to find chunk: ${error.message}`);
    }
}

function attachMessageTargetClick(container) {
    if (!container) return;

    container.onclick = (event) => {
        const messageEl = event.target.closest('.message');
        if (!messageEl || !container.contains(messageEl)) return;
        if (event.target.closest('a, button, .message-media, .message-reactions, .reply-reference, .mentioned-span, .hashtag-span')) return;

        locateAndScrollToChunk(messageEl.dataset.messageId);
    };
}

async function loadInitialMessages() {
    debugLog.info('Loading initial messages...');
    
    try {
        const response = await fetch(`/api/rooms/${currentRoom}/messages?sid=${socket.id}&limit=${messageChunkSize}`);
        const data = await response.json();

        if (messageCount != data.total || loadedMessageChunks.size === 0) {
            messageCount = data.total;
            loadedMessageChunks = new Map([[0, data.messages]]);
            latestChunkStale = false;
            rebuildLoadedMessages();
            
            renderMessages();
            updateRoomStatus();

            // ? If there are no messages, show welcome elements
            if (messageCount <= 0)
                toggleWelcomeBox(true);
        
            // # Update recent rooms
            updateRecentRooms(currentRoom);

            // ? Scroll to bottom after every messages rendered
            requestAnimationFrame(() => {
                if (firstLoad) {
                    const unreadMessages = document.querySelector('.unread-messages');
                    if (unreadMessages) {
                        scrollAnimator(messagesContainer, {
                            element: unreadMessages,
                            instant: true
                        });
                    } else {
                        scrollToBottom(false);
                    }

                    setTimeout(() => { firstLoad = false; }, 150);
                    document.querySelector('.messages-list').style.opacity = 1;
                }
            });
            
            debugLog.success(`Loaded ${data.messages.length} messages`);
        } else {
            debugLog.success(`No diff for ${data.messages.length} messages`);
        }
        
        // # Mark visible messages as seen
        markVisibleMessagesAsSeen();

        // # Load pinned messages
        loadPinnedMessages();

        // # Check for any recent mentions
        recallMentions();

        messagesLoaded = true;
    } catch (error) {
        debugLog.error(`Failed to load messages: ${error.message}`);
    }
    
    const loadingSkeleton = document.getElementById('chatLoadingSkeleton');
    if (loadingSkeleton) {
        loadingSkeleton.style.opacity = 0;
        setTimeout(() => loadingSkeleton.remove(), 1000);
    }

    if (jumpMessageId != "None") {
        window.history.replaceState({}, '', window.location.pathname.replace(/\/[^/]+\/?$/, ''));
        setTimeout(() => tryScrollingToMessage(jumpMessageId), 1500);
        jumpMessageId == "None";
    }
}

async function loadMessageId(messageId) {
    try {
        const response = await fetch(
            `/api/rooms/${currentRoom}/messages/${messageId}?sid=${socket.id}`
        );
        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.error || `HTTP Error ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        debugLog.error(`Failed to load message id ${messageId}: ${error.message}`);
        return null;
    }
}

function setLoadingAvatar(image, src) {
    const wrapper = image.closest('.avatar-media');
    if (!wrapper) {
        image.src = src;
        return;
    }

    image._avatarLoadAbort?.abort();
    const controller = new AbortController();
    image._avatarLoadAbort = controller;
    const finishLoading = () => {
        image.style.opacity = 1;
        wrapper.classList.remove('is-loading');
    };

    wrapper.classList.add('is-loading');
    image.style.opacity = 0;
    image.addEventListener('load', finishLoading, { once: true, signal: controller.signal });
    image.addEventListener('error', finishLoading, { once: true, signal: controller.signal });
    image.src = src;

    if (image.complete) finishLoading();
}

async function loadRoomInfo() {
    try {
        const response = await fetch(`/api/rooms/${currentRoom}/info`);
        const data = await response.json();
        
        avatarUrl = data.avatar_url || defaultAvatarAPI + escapeHtml(currentRoom);
        createdAt = data.created_at;
        setLoadingAvatar(roomAvatar, `${avatarUrl}?sid=${socket.id}&room=${currentRoom}`);
    } catch (error) {
        debugLog.error(`Failed to load room info: ${error.message}`);
    }
}

async function loadPinnedMessages() {
    try {
        const response = await fetch(`/api/rooms/${currentRoom}/pinned?sid=${socket.id}`);
        const data = await response.json();

        pinnedMessages = data.pinned_messages;
        updatePinnedBadge();

        const pinnedModal = document.getElementById('pinnedModal');
        if (pinnedModal.classList.contains('active')) {
            renderPinnedMessages();
        }
    } catch (error) {
        debugLog.error(`Failed to load pinned messages: ${error.message}`);
    }
}

function updateSearchResultCount(total) {
    if (total === 0) {
        searchResultCount.hidden = true;
    } else {
        searchResultCount.textContent = `(${total} result${total === 1 ? '' : 's'})`;
        searchResultCount.hidden = false;
    }
}

async function showSearchEmptyState(state, text) {
    searchList.style.opacity = 0;
    await new Promise(resolve => setTimeout(resolve, 200));
    if (searchState !== state) return false;

    releaseMessageMedia(searchList);
    searchList.innerHTML = `<p class="empty-state">${text}</p>`;
    searchList.style.opacity = 1;
    return true;
}

async function loadSearchChunk(state, offset, direction) {
    if (searchState !== state || state.loadingOffsets.has(offset) || state.chunks.has(offset)) return;

    state.loadingOffsets.add(offset);
    const anchor = direction === 'initial' ? null : captureMessageScrollAnchor(searchList);

    try {
        const params = new URLSearchParams({
            sid: socket.id,
            limit: String(messageChunkSize),
            offset: String(offset)
        });

        if (state.query) params.set('query', state.query);
        if (state.fingerprint) params.set('fingerprint', state.fingerprint);

        const response = await fetch(`/api/rooms/${currentRoom}/search?${params}`);
        if (!response.ok) throw new Error(`HTTP Error ${response.status}`);

        const data = await response.json();
        if (searchState !== state) return;

        state.total = data.total;
        updateSearchResultCount(state.total);

        const previousResults = [...state.chunks.entries()]
            .sort(([a], [b]) => b - a)
            .flatMap(([, chunk]) => chunk);

        if (data.search_results.length > 0) {
            state.chunks.set(offset, data.search_results);

            const offsets = [...state.chunks.keys()].sort((a, b) => a - b);
            while (offsets.length > maxLoadedMessageChunks) {
                const evictedOffset = direction === 'older' ? offsets.shift() : offsets.pop();
                state.chunks.delete(evictedOffset);
            }
        }

        const searchResults = [...state.chunks.entries()]
            .sort(([a], [b]) => b - a)
            .flatMap(([, chunk]) => chunk);

        if (searchResults.length === 0) {
            await showSearchEmptyState(state, 'No messages found');
            return;
        }

        searchList.querySelectorAll('.empty-state').forEach(el => el.remove());
        reconcileRenderedMessages(
            previousResults,
            searchList,
            searchResults,
            msg => renderMessageBodyHTML(msg, false, false)
        );

        attachMessageTargetClick(searchList);
        if (previousResults.length === 0) {
            searchList.scrollTop = searchList.scrollHeight;
            setTimeout(() => {
                searchList.scrollTop = searchList.scrollHeight;
            }, 25);
        
        } else {
            restoreMessageScrollAnchor(anchor, searchList);
        }
        searchList.style.opacity = 1;
    
    } catch (error) {
        if (searchState !== state) return;

        if (direction === 'initial') {
            await showSearchEmptyState(state, `Search failed. ${escapeHtml(error.message)}`);
        } else {
            debugLog.error(`Failed to load search results: ${error.message}`);
        }
    
    } finally {
        state.loadingOffsets.delete(offset);
    }
}

async function searchMessages(input = '', fingerprint = '') {
    const query = (input || '').trim();
    const fromFingerprint = (fingerprint || '').trim();
    if (!query && !fromFingerprint) return;

    const state = {
        query,
        fingerprint: fromFingerprint,
        total: 0,
        chunks: new Map(),
        loadingOffsets: new Set()
    };
    searchState = state;
    
    updateSearchResultCount(0);
    if (await showSearchEmptyState(state, 'Searching...')) {
        await loadSearchChunk(state, 0, 'initial');
    }
}

async function loadOlderSearchResults(state = searchState) {
    if (searchState !== state) return;

    const offsets = [...state.chunks.keys()];
    if (offsets.length === 0) return;

    const oldestOffset = Math.max(...offsets);
    const oldestChunk = state.chunks.get(oldestOffset) || [];

    if (oldestOffset + oldestChunk.length >= state.total) return;
    await loadSearchChunk(state, oldestOffset + oldestChunk.length, 'older');
}

async function loadNewerSearchResults(state = searchState) {
    if (searchState !== state) return;

    const offsets = [...state.chunks.keys()];
    if (offsets.length === 0) return;

    const newestOffset = Math.min(...offsets);
    if (newestOffset <= 0) return;

    const offset = Math.max(0, newestOffset - messageChunkSize);
    await loadSearchChunk(state, offset, 'newer');
}

function openSearchModal(query=null, submitSearch=false) {
    updateSearchResultCount(0);
    openModal('searchModal');

    if (query) {
        searchInput.value = query;
        delete searchInput.dataset.fromFingerprint;
        delete searchInput.dataset.fromName;
        updateSearchFingerprintChip();
        updateSearchControls();
        if (submitSearch) searchMessages(query);
    }
}

function getDateKey(timestamp) {
    const d = new Date(timestamp);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function createDateNotificationHTML(timestamp) {
    // ! Return the html generated for the provided timestamp
    const date = new Date(timestamp);
    const currentYear = new Date().getFullYear();

    const fullDate = date.getFullYear() < currentYear
        ? `${date.getFullYear()}, ${date.toLocaleString('en-US', {
            month: 'long',
            day: 'numeric'
        })}`
        : date.toLocaleString('en-US', {
            month: 'long',
            day: 'numeric'
        });

    return `<div class="top-date notification">${fullDate}</div>`;
}

function releaseMessageMedia(root) {
    if (!root) return;

    root.querySelectorAll('.message-media video').forEach(video => {
        if (messageVideoObserver) {
            messageVideoObserver.unobserve(video);
        }
        video.pause();
        delete video.dataset.viewportGif;
    });
}

function renderSingleMessage(msg, prevMsg = null) {
    let topDateNotification = '';

    if (prevMsg) {
        const prevTimeStamp = new Date(prevMsg.timestamp).getDate();
        const currentTimeStamp = new Date(msg.timestamp).getDate();

        if (prevTimeStamp !== currentTimeStamp) {
            topDateNotification = createDateNotificationHTML(msg.timestamp);
        }
    }

    return `
        ${topDateNotification}
        ${renderMessageBodyHTML(msg)}
    `;
}

function renderMessageBodyHTML(msg, animate = false, mediaFade = true) {
    return isUserBlocked(msg.fingerprint)
        ? addSystemNotification({ text: "Message From Blocked User", returnDiv: true, blockedMessageId: msg.id })
        : createMessageHTML(msg, animate, mediaFade);
}

function getRenderedMessageKey(el) {
    if (el.classList.contains('message')) return el.dataset.messageId || null;
    if (el.classList.contains('system-notification')) return el.dataset.blockedMessageId || null;
    return null;
}

function reconcileRenderedMessages(
    previousMessages,
    container = document.getElementById('messagesList'),
    nextMessages = messages,
    renderMessage = renderMessageBodyHTML
) {
    // ! Diff the rendered list against previousMessages so unchanged message elements are kept instead of re-rendered
    if (!container) return;

    const previousById = new Map(previousMessages.map(m => [m.id, m]));
    const nextById = new Map(nextMessages.map(m => [m.id, m]));
    const keptElements = new Map();
    const staleNodes = [];
    let lastKeyRemoved = false;

    for (const el of [...container.children]) {
        const key = getRenderedMessageKey(el);

        if (key) {
            const nextMsg = nextById.get(key);
            const unchanged = nextMsg && nextMsg === previousById.get(key) && !keptElements.has(key);
            lastKeyRemoved = !unchanged;

            if (unchanged) keptElements.set(key, el);
            else staleNodes.push(el);
        
        } else if (el.classList.contains('system-notification') && lastKeyRemoved) {
            // ? Live notifications that followed an evicted message go with it
            staleNodes.push(el);
        }
    }

    for (const el of staleNodes) {
        releaseMessageMedia(el);
        el.remove();
    }

    const template = document.createElement('template');
    const createNode = (html) => {
        template.innerHTML = html.trim();
        return template.content.firstElementChild;
    };

    const newMessageElements = [];
    let prevEl = null;
    nextMessages.forEach((msg, i) => {
        let el = keptElements.get(msg.id);
        if (!el) {
            el = createNode(renderMessage(msg));
            if (el.classList.contains('message')) newMessageElements.push(el);
            if (prevEl) prevEl.after(el);
            else container.prepend(el);
        }

        // ? Same date-separator rule as renderSingleMessage
        const prevMsg = i > 0 ? nextMessages[i - 1] : null;
        const needsDate = prevMsg && new Date(prevMsg.timestamp).getDate() !== new Date(msg.timestamp).getDate();
        const sibling = el.previousElementSibling;
        const hasDate = sibling && sibling.classList.contains('top-date');

        if (needsDate) {
            const dateEl = createNode(createDateNotificationHTML(msg.timestamp));
            if (hasDate) {
                if (sibling.textContent !== dateEl.textContent) sibling.textContent = dateEl.textContent;
                sibling.dataset.claimed = '1';
            } else {
                dateEl.dataset.claimed = '1';
                el.before(dateEl);
            }
        }

        prevEl = el;
    });

    // ? Drop separators that no longer sit in front of a day change
    container.querySelectorAll(':scope > .top-date').forEach(dateEl => {
        if (dateEl.dataset.claimed) delete dateEl.dataset.claimed;
        else dateEl.remove();
    });

    attachMessageEventListeners(newMessageElements);
    debugLog.success("Messages Reconciled Successfully");
}

function renderMessages(renderData, mode = 'replace') {
    const container = document.getElementById('messagesList');
    if (!container) return;

    if (mode === 'replace') {
        releaseMessageMedia(container);
        container.innerHTML = messages
            .map((msg, i) => renderSingleMessage(msg, i > 0 ? messages[i - 1] : null))
            .join('');

        attachMessageEventListeners(container);
        debugLog.success("Messages Rendered Successfully");
        return;
    }

    if (mode === 'prepend') {
        const oldTopMessageEl = container.querySelector('[data-message-id]');
        const existingChildren = new Set(container.children);
        const html = renderData
            .map((msg, i) => renderSingleMessage(msg, i > 0 ? renderData[i - 1] : null))
            .join('');

        container.insertAdjacentHTML('afterbegin', html);

        const oldFirstMsg = messages[renderData.length]; // ? Messages already includes the prepended chunk
        const lastNewMsg = renderData[renderData.length - 1];

        if (oldTopMessageEl && oldFirstMsg && lastNewMsg) {
            if (getDateKey(lastNewMsg.timestamp) !== getDateKey(oldFirstMsg.timestamp)) {
                oldTopMessageEl.insertAdjacentHTML(
                    'beforebegin',
                    createDateNotificationHTML(oldFirstMsg.timestamp)
                );
            }
        }

        if (oldTopMessageEl) oldTopMessageEl.scrollIntoView({ behavior: 'auto', block: 'start' });

        attachMessageEventListeners([...container.children].filter(el => !existingChildren.has(el)));
        debugLog.success("Messages Rendered Successfully");
        return;
    }

    if (mode === 'append') {
        const existingChildren = new Set(container.children);
        const messageEls = container.querySelectorAll('[data-message-id]');
        const oldBottomMessageEl = messageEls.length ? messageEls[messageEls.length - 1] : null;

        const html = renderData
            .map((msg, i) => renderSingleMessage(msg, i > 0 ? renderData[i - 1] : null))
            .join('');

        container.insertAdjacentHTML('beforeend', html);

        const oldLastMsg = messages[messages.length - renderData.length - 1]; // ? Messages already includes the appended chunk
        const firstNewMsg = renderData[0];

        if (oldBottomMessageEl && oldLastMsg && firstNewMsg) {
            if (getDateKey(oldLastMsg.timestamp) !== getDateKey(firstNewMsg.timestamp)) {
                oldBottomMessageEl.insertAdjacentHTML(
                    'afterend',
                    createDateNotificationHTML(firstNewMsg.timestamp)
                );
            }
        }

        attachMessageEventListeners([...container.children].filter(el => !existingChildren.has(el)));
        debugLog.success("Messages Rendered Successfully");
        return;
    }

    attachMessageEventListeners(container);
}

function renderReplyReference(replyToId, replyMessage) {
    let replyMediaHTML = '';

    if (replyMessage.type === 'image') {
        replyMediaHTML = `<img src="${replyMessage.media_url}?sid=${socket.id}&room=${currentRoom}" style="pointer-events: none; max-block-size: 40px; border-radius: inherit;" alt="Photo" loading="lazy">`;
    } else if (replyMessage.type === 'gif' || replyMessage.type === 'video') {
        replyMediaHTML = `<video src="${replyMessage.media_url}?sid=${socket.id}&room=${currentRoom}" preload="metadata" style="pointer-events: none; max-block-size: 40px; border-radius: inherit;"></video>`;
    } else if (replyMessage.type === 'audio') {
        replyMediaHTML = `<span style="font-size: 24px">🎧</span>`;
    }

    const replyColor = generate_user_color(replyMessage.sender.avatar || defaultAvatarAPI + escapeHtml(replyMessage.sender.name));
    return `
        <div style="border-left: 3px solid ${replyColor};" class="reply-reference" data-reply-to="${escapeHtml(replyToId)}">
            ${replyMediaHTML}
            <div style="color: ${replyColor};" class="reply-name">${escapeHtml(replyMessage.sender.name)}
                <div class="reply-text">${convertMarkdown(replyMessage.content || replyMessage.type.charAt(0).toUpperCase() + replyMessage.type.slice(1))}</div>
            </div>
        </div>
    `;
}

function createMessageStatusSprite(sheet, title, animate, initialFrame = 17) {
    const shouldAnimate = animate && !animationsDisabled;
    const sprite = SpriteSheetRenderer.generate({
        src: `/static/images/sprite-sheets/${sheet}.webp`,
        frameWidth: 64,
        frameHeight: 64,
        width: 24,
        height: 24,
        frameCount: 18,
        columns: 18,
        fps: 60,
        loop: false,
        animate: shouldAnimate,
        frame: shouldAnimate ? 0 : initialFrame,
        className: 'message-status',
        title,
        ariaLabel: title
    });

    sprite.dataset.spriteSheet = sheet;
    return sprite;
}

function createMessageHTML(message, animate = false, mediaFade = true) {
    // ! Use fingerprint only (no IP exposure)
    const messageFingerprint = message.fingerprint || '';
    const isOwn = messageFingerprint === currentFingerPrint;
    const time = formatTime(message.timestamp);
    const color = generate_user_color(message.sender.avatar || defaultAvatarAPI + escapeHtml(message.sender.name));
    
    let mediaHTML = '';
    let mediaSizingOverride = '';
    if (message.media_url) {
        if (message.type === 'image') {
            mediaHTML = `<div class="message-media${mediaFade ? ' is-loading' : ''}"><img src="${message.media_url}?sid=${socket.id}&room=${currentRoom}" style="pointer-events: none; max-block-size: 350px;" alt="Photo" loading="lazy"></div>`;
        } else if (message.type === 'gif') {
            mediaHTML = `<div class="message-media${mediaFade ? ' is-loading' : ''}"><video src="${message.media_url}?sid=${socket.id}&room=${currentRoom}" autoplay loop muted playsinline style="pointer-events: none; max-block-size: 350px;"></video></div>`;
        } else if (message.type === 'video') {
            mediaHTML = `<div class="message-media${mediaFade ? ' is-loading' : ''}"><video src="${message.media_url}?sid=${socket.id}&room=${currentRoom}" controls preload="metadata" onclick="this.pause(); return false;" style="max-block-size: 350px;"></video></div>`;
        } else if (message.type === 'audio') {
            mediaHTML = `<div class="message-media${mediaFade ? ' is-loading' : ''}"><video src="${message.media_url}?sid=${socket.id}&room=${currentRoom}" controls preload="metadata" type="audio/mpeg" style="height: 35px; width: 80dvw;"></video></div>`;
        } else {
            // ? File without preview - show as downloadable link
            const fileToken = message.media_url.split('/').pop()
            const fileName = fileToken.replace(`${fileToken.split('_')[0]}_`, '');
            mediaHTML = `<div class="message-file"><a href="${message.media_url}?sid=${socket.id}&room=${currentRoom}" target="_blank" download="${fileName}">📎 ${escapeHtml(fileName)}</a></div>`;
        }
    }
    
    let replyHTML = '';
    if (message.reply_to) {
        const replyMsg = messages.find(m => m.id === message.reply_to);
        if (replyMsg) {
            replyHTML = renderReplyReference(message.reply_to, replyMsg);
        
        // ? If the reply message is not in the loaded messages, show a placeholder and load it from the server
        } else {
            const replyToId = message.reply_to;
            replyHTML = `<div class="reply-reference" data-reply-to="${escapeHtml(replyToId)}">Loading reply...</div>`;

            loadMessageId(replyToId).then(replyMessage => {
                if (!replyMessage) return;

                const replyReferenceHTML = renderReplyReference(replyToId, replyMessage);
                const updatedReplyReferences = [];
                
                document.querySelectorAll('.message').forEach(messageEl => {
                    if (messageEl.dataset.messageId !== message.id) return;

                    const placeholder = [...messageEl.querySelectorAll('.reply-reference')]
                        .find(el => el.dataset.replyTo === replyToId && el.textContent === 'Loading reply...');
                    
                    if (placeholder) {
                        placeholder.insertAdjacentHTML('beforebegin', replyReferenceHTML);
                        updatedReplyReferences.push(placeholder.previousElementSibling);
                        placeholder.remove();
                    }
                });
                if (updatedReplyReferences.length) attachMessageEventListeners(updatedReplyReferences);
            });
        }
    }
    
    let reactionsHTML = '';

    // ? Remove reactions from blocked users
    for (const emoji in message.reactions) {
        message.reactions[emoji] = message.reactions[emoji].filter(r => r && !isUserBlocked(r.fingerprint));
        if (message.reactions[emoji].length === 0) {
            delete message.reactions[emoji];
        }
    }

    if (message.reactions && Object.keys(message.reactions).length > 0) {
        reactionsHTML = `<div class="message-reactions ${isOwn ? 'own' : ''}" style="opacity: 1;">`;
        for (const [emoji, users] of Object.entries(message.reactions)) {
            const isOwnReaction = users.some(u => u.fingerprint === currentFingerPrint);
            //const displayUsers = users.slice(0, 2); // Show max 2 avatars
            const displayUsers = users; // Show all avatars
            const safeEmoji = escapeHtml(emoji);
            const avatarsHTML = displayUsers.map((user, index) => 
                `<img src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                    alt="${escapeHtml(user.name)}" 
                    class="reaction-avatar${index === displayUsers.length - 1 ? ' last' : ''}" 
                    title="${escapeHtml(user.name)}">`
            ).join('');
            //const extraCount = users.length > 2 ? `&nbsp;+${users.length - 2}&nbsp;&nbsp;` : '';
            const extraCount = '';
            
            reactionsHTML += `
                <div class="reaction ${isOwnReaction ? 'own' : ''}" 
                     data-message-id="${message.id}" 
                     data-emoji="${safeEmoji}">
                    <span class="emoji" style="margin-left: 1px; ${rawEmojiRegex.test(safeEmoji) ? 'margin-top: 5px;' : 'margin-top: 0;'}">${safeEmoji}</span> ${avatarsHTML} ${extraCount}
                </div>
            `;
        }
        reactionsHTML += '</div>';
    }
    
    let statusIcon = '';
    if (isOwn && (message.seen_by || message.status)) {
        const seenCount = Array.isArray(message.seen_by) ? message.seen_by.length : 0;

        if (message.status === 'sending') {
            statusIcon = createMessageStatusSprite(
                'C2T', // ? Clock to tick
                'Sending...',
                false, 0
            ).outerHTML;
        
        } else if (seenCount > 0) {
            statusIcon = createMessageStatusSprite(
                'T2DT', // ? Tick to double tick
                `Views: ${seenCount}`,
                animate
            ).outerHTML;
        
        } else {
            statusIcon = createMessageStatusSprite('C2T', 'Sent', animate).outerHTML;
        }
    }
    
    const fullDate = new Date(message.timestamp).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    const animationClass = animate ? '' : 'no-animation';

    let convertedMessageContent = convertMarkdown(message.content);

    // ? If the message contains a link to another message in the same room, convert it to a clickable jump link
    if (typeof message.content === 'string' && message.content.includes('/room/') && message.content.includes('/chat/')) {
        const messageContentTemplate = document.createElement('template');
        messageContentTemplate.innerHTML = convertedMessageContent;
        messageContentTemplate.content.querySelectorAll('a').forEach(link => {
            const linkUrl = new URL(link.href, location.href);
            if (linkUrl.origin !== location.origin) return;

            const pathParts = linkUrl.pathname.split('/');
            if (pathParts.length !== 5 || pathParts[1] !== 'room' || pathParts[3] !== 'chat') return;

            let linkedRoom;
            let linkedMessageId;
            try {
                linkedRoom = decodeURIComponent(pathParts[2]);
                linkedMessageId = decodeURIComponent(pathParts[4]);
            } catch {
                return;
            }
            if (linkedRoom !== currentRoom || !linkedMessageId) return;

            link.href = '#';
            link.removeAttribute('target');
            link.removeAttribute('rel');
            link.dataset.messageJumpId = linkedMessageId;
            link.textContent = `Jump to message ID ${linkedMessageId.slice(0, 8)}`;
        });
        convertedMessageContent = messageContentTemplate.innerHTML;
    }
    
    // ? Highlight hashtags
    convertedMessageContent = convertedMessageContent.replace(/#[\p{L}\p{N}_]+/gu, '<span class="hashtag-span">$&</span>');

    if (message.content && message.content.includes('@')) {
        // ? Process all other mentions
        const recentUsers = generateRecentUsers().slice().reverse();
        for (const user of recentUsers) {
            const mentionFlag = '@' + user.name;
            const regex = new RegExp(mentionFlag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
            const mentionedUserColor = generate_user_color(user.avatar || defaultAvatarAPI + escapeHtml(user.name));

            convertedMessageContent = convertedMessageContent.replace(
                regex,
                `<span style="color: ${mentionedUserColor};" class="mentioned-span" data-user='${JSON.stringify(user)}'>${mentionFlag}</span>`
            );
        }

        convertedMessageContent = convertedMessageContent.replace(
            '@everyone',
            `<span class="mentioned-span">@everyone</span>`
        );
    }

    let mentionedCurrentUser = (message.content.includes('@' + currentUser.name) || message.content.includes('@everyone')) && !isOwn;

    let mentionedStyle = mentionedCurrentUser ? `
        style="border-radius: 16px 16px 16px 16px;
        border-right: 10px solid var(--accent-primary);
        border-top: 10px solid var(--accent-primary);
        border-bottom: 10px solid var(--accent-primary);"` : '';

    return `
        <div class="message${isOwn ? ' own' : ''} ${animationClass}" data-message-id="${message.id}" data-message-fingerprint="${messageFingerprint}" data-message-type="${escapeHtml(message.type || '')}">
            
            <div class="message-content">
                <div class="message-bubble" ${mentionedStyle} style="${mediaSizingOverride}">
                    <span style="color: ${color};" class="message-sender" 
                        data-user-name="${escapeHtml(message.sender.name)}"
                        data-user-avatar="${message.sender.avatar || ''}"
                        data-user-fingerprint="${messageFingerprint}">
                        ${escapeHtml(message.sender.name)}
                    </span>
                    ${replyHTML}
                    ${mediaHTML}
                    ${message.content ? `<div class="message-text">${convertedMessageContent}</div>` : ''}
                    ${reactionsHTML}
                    <div class="message-footer${isOwn ? ' own' : ''}">
                        ${message.pinned ? '<span class="message-pinned" title="Pinned">📌</span>' : ''}
                        ${message.edited ? '<span class="message-edited">edited</span>' : ''}
                        <span class="message-time" title="${fullDate}">${time}</span>
                        ${statusIcon}
                    </div>
                    ${isOwn ? '' : `<img src="${message.sender.avatar || defaultAvatarAPI + escapeHtml(message.sender.name)}?sid=${socket.id}&room=${currentRoom}" 
                    alt="${escapeHtml(message.sender.name)}" 
                    class="message-avatar"
                    data-user-name="${escapeHtml(message.sender.name)}"
                    data-user-avatar="${message.sender.avatar || ''}"
                    data-user-fingerprint="${messageFingerprint}">`}
                </div>
            </div>
        </div>
    `;
}

function addMessage(message) {
    if (welcomeBoxVisible)
        toggleWelcomeBox(false);

    if (newestLoadedOffset > 0) {
        if (!message.id.startsWith('temp_')) {
            shiftLoadedChunkOffsets(1);
            rebuildLoadedMessages();
        }
        latestChunkStale = true;

        if (message.id.startsWith('temp_')) {
            const tempId = message.id;
            pendingOutgoingMessages.set(tempId, message);
            loadLatestMessages().then(loaded => {
                if (!loaded) return;

                const pendingMessage = pendingOutgoingMessages.get(tempId) || message;
                pendingOutgoingMessages.delete(tempId);
                if (!messages.some(loadedMessage => loadedMessage.id === pendingMessage.id)) {
                    addMessage(pendingMessage);
                }
            });
        }
        return;
    }

    // ? Append to the live chunk & once the total would exceed messageChunkSize * maxLoadedMessageChunks, the oldest loaded message is evicted so the sum always stays within the limit
    const evictedMessage = appendLiveMessage(message);
    rebuildLoadedMessages();
    
    const container = document.getElementById('messagesList');
    const wasAtBottom = isScrolledToBottom();
    const isOwnMessage = message.fingerprint === currentFingerPrint;

    try {
        const lastMessage = messages.find(m => m.id === container.lastElementChild.dataset.messageId);
        if (lastMessage) {
            const lastTimeStamp = new Date(lastMessage.timestamp).getDate();
            const currentTimeStamp = new Date(message.timestamp).getDate();

            if (lastTimeStamp < currentTimeStamp) {
                container.insertAdjacentHTML('beforeend', createDateNotificationHTML(message.timestamp));
            }
        }
    } catch (e) {}

    if (!isUserBlocked(message.fingerprint)) {
        container.insertAdjacentHTML('beforeend', createMessageHTML(message, true));
        attachMessageEventListeners(container.lastElementChild);
    } else {
        addSystemNotification({
            text: "Message From Blocked User",
            clickFunction: () => openModal('blockedModal')
        });
    }

    if (evictedMessage) {
        const messagesList = document.getElementById('messagesList');
        const messageEl = messagesList ? messagesList.querySelector(`[data-message-id="${evictedMessage.id}"]`) : null;

        if (messageEl) messageEl.remove();
    }
    updateRoomStatus();

    if (message.content.includes(`@${currentUser.name}`) || message.content.includes(`@everyone`) || message.reply_to && messages.find(msg => msg.id === message.reply_to)?.fingerprint === currentFingerPrint) {
        recallMentions();
    }
    
    if (wasAtBottom || isOwnMessage) {
        
        setTimeout(() => {
            scrollToBottom(true);
        }, 100);
    }
}

function addSystemNotification({
    text,
    returnDiv = false,
    blockedMessageId = null,
    clickFunction = null
}) {

    if (welcomeBoxVisible)
        toggleWelcomeBox(false);
    
    // ? blockedMessageId keys a blocked-message placeholder so the message list can be diffed without re-rendering it
    const blockedAttr = blockedMessageId ? ` data-blocked-message-id="${escapeHtml(blockedMessageId)}"` : '';
    const systemNotification = `
        <div class="system-notification"${blockedAttr}>
            <button class="single-shine system-notification-btn">${text}</button>
        </div>`;
    if (returnDiv) return systemNotification;

    const wasAtBottom = isScrolledToBottom();

    const messagesList = document.getElementById('messagesList');
    messagesList.insertAdjacentHTML('beforeend', systemNotification);
    systemNotifications.push(messagesList.lastElementChild);

    // # Limit the number of system notifications shown to avoid lag
    if (systemNotifications.length > maxShownSystemNotifications) {
        const oldestNotification = systemNotifications.shift();
        if (oldestNotification) oldestNotification.remove();
    }

    // * Example: addSystemNotification({ text: 'Click here', clickFunction: () => console.log('Notification clicked') });
    if (clickFunction) {
        const notificationButton = messagesList.lastElementChild?.querySelector('.system-notification-btn');
        if (notificationButton) {
            notificationButton.style.pointerEvents = 'auto';
            notificationButton.addEventListener('click', clickFunction);
        }
    }

    if (wasAtBottom) {
        scrollToBottom(true);
    } else {
        unreadMessageCount++;
        updateUnreadBadge();
    }

}

function showUnreadMessages(oldMessagesCount) {
    try {
        const unreadMessagesCount = messageCount - oldMessagesCount;
        if (unreadMessagesCount <= 0) return;

        // ? Tagret message id that the unread badge will spawn before it
        const targetMessageId = messages[messages.length - unreadMessagesCount].id;
        const messageEl = document.querySelector(`[data-message-id="${targetMessageId}"]`);
        
        messageEl.insertAdjacentHTML('beforebegin', `<div class="unread-messages">
                <span class="unread-messages-text">Unread Messages</span>
            </div>`
        );
    } catch (e) {}
}

function updateMessageContent(messageId, newContent, edited = false) {
    const message = messages.find(m => m.id === messageId);
    if (message) {
        message.content = newContent;
        message.edited = edited;
        // ? Update only the affected DOM node to avoid re-rendering the whole list
        const messageEl = document.querySelector(`[data-message-id="${messageId}"]`);
        if (messageEl) {
            const textDiv = messageEl.querySelector('.message-text');
            if (textDiv) {
                textDiv.innerHTML = convertMarkdown(newContent);
            } else if (newContent) {
                const messageFooter = messageEl.querySelector('.message-footer');
                if (messageFooter) messageFooter.insertAdjacentHTML('beforebegin', `<div class="message-text">${convertMarkdown(newContent)}</div>`);
            }

            // ? Ensure edited badge exists
            const footer = messageEl.querySelector('.message-footer');
            if (footer && !footer.querySelector('.message-edited') && edited) {
                footer.insertAdjacentHTML('afterbegin', '<span class="message-edited">edited</span>');
            }
        } else if (!isUserBlocked(message.fingerprint)) {
            // # Fallback: if element not found and not blocked, re-render
            renderMessages();
        }
    }
}

function updateMessagePinned(messageId, pinned = false) {
    const message = messages.find(m => m.id === messageId);
    if (message) {
        message.pinned = pinned;
        // ? Update only the affected DOM node to avoid re-rendering the whole list
        const messageEl = document.querySelector(`[data-message-id="${messageId}"]`);
        if (messageEl) {
            // ? Ensure pinned badge exists
            const footer = messageEl.querySelector('.message-footer');
            if (footer) {
                if (!footer.querySelector('.message-pinned') && pinned) {
                    footer.insertAdjacentHTML('afterbegin', '<span class="message-pinned">📌</span>');
                } else if (footer.querySelector('.message-pinned') && !pinned) {
                    footer.querySelector('.message-pinned').remove();
                }
            }
        } else {
            // # Fallback: if element not found, re-render
            renderMessages();
        }
    }
}

function removeMessage(messageId) {
    // ? Locate the chunk holding the message, so the chunks older than it can re-align
    let containingOffset = null;

    for (const [offset, chunk] of loadedMessageChunks) {
        const filteredChunk = chunk.filter(message => message.id !== messageId);
        if (filteredChunk.length !== chunk.length) {
            containingOffset = offset;
            if (filteredChunk.length === 0) {
                loadedMessageChunks.delete(offset);
            } else {
                loadedMessageChunks.set(offset, filteredChunk);
            }
            break; // ? A message can only live in one chunk
        }
    }

    if (containingOffset !== null) {
        const realigned = new Map();
        for (const [offset, chunk] of loadedMessageChunks) {
            let newOffset = offset > containingOffset ? offset - 1 : offset;
            
            if (realigned.has(newOffset)) newOffset = offset;
            realigned.set(newOffset, chunk);
        }
        loadedMessageChunks = realigned;
    }
    rebuildLoadedMessages();

    const messageEl = document.querySelector(`[data-message-id="${messageId}"]`);
    if (messageEl) {
        messageEl.classList.add('no-animation');
        messageEl.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            releaseMessageMedia(messageEl);
            messageEl.remove();
        }, 300);
    }

    // ? Show the welcome box again if no messages remain, otherwise just update the status
    if (loadedMessagesCount <= 0 && !welcomeBoxVisible)
        toggleWelcomeBox(true);
    else
        updateRoomStatus();
}

function localToggleReaction(messageId, emoji, added) {
    const message = messages.find(m => m.id === messageId);
    if (!message) return null;

    const reactions = message.reactions ? JSON.parse(JSON.stringify(message.reactions)) : {};
    if (added) {
        // ? Ensure array exists for this emoji
        if (!Array.isArray(reactions[emoji])) reactions[emoji] = [];

        // ? Remove any existing reaction from this fingerprint for this emoji (mimic server logic)
        reactions[emoji] = reactions[emoji].filter(r => r && r.fingerprint !== currentFingerPrint);

        reactions[emoji].push({
            fingerprint: currentFingerPrint,
            name: currentUser.name,
            avatar: currentUser.avatar,
        });
    } else {
        // ? Remove our reaction for this emoji (if exists)
        if (Array.isArray(reactions[emoji])) {
            reactions[emoji] = reactions[emoji].filter(r => r && r.fingerprint !== currentFingerPrint);
            // ? If no reactions left for emoji, delete the key
            if (reactions[emoji].length === 0) {
                delete reactions[emoji];
            }
        }
    }

    // ? Immediately update the UI
    updateMessageReactions(messageId, reactions);
}

function updateMessageReactions(messageId, reactions) {
    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    // ? Return it the data is unchanged
    if (JSON.stringify(message.reactions) === JSON.stringify(reactions)) return;

    // ? Remove reactions from blocked users
    for (const emoji in reactions) {
        reactions[emoji] = reactions[emoji].filter(r => r && !isUserBlocked(r.fingerprint));
        if (reactions[emoji].length === 0) {
            delete reactions[emoji];
        }
    }
    message.reactions = reactions;
    
    const messageEl = document.querySelector(`[data-message-id="${messageId}"]`);
    if (!messageEl) return;

    const wasAtBottom = isScrolledToBottom();
    const messageFooter = messageEl.querySelector('.message-footer');
    const oldReactionsContainer = messageEl.querySelector('.message-reactions');
    const messageFingerprint = message.fingerprint || '';
    const isOwn = messageFingerprint === currentFingerPrint;

    // ! Prepare the Crossfade Clone
    let crossfadeEl = null;
    if (oldReactionsContainer) {
        crossfadeEl = document.createElement('div');
        crossfadeEl.className = `message-reactions-crossfade ${isOwn ? 'own' : ''}`;
        crossfadeEl.innerHTML = oldReactionsContainer.innerHTML;
        crossfadeEl.style.opacity = '1';
        crossfadeEl.style.marginBottom = `-${oldReactionsContainer.offsetHeight + 5}px`;
        
        oldReactionsContainer.parentNode.insertBefore(crossfadeEl, oldReactionsContainer);
        oldReactionsContainer.remove();
    }

    // ! Build the New Container
    const hasReactions = reactions && Object.keys(reactions).length > 0;
    if (hasReactions) {
        let reactionsHTML = `<div class="message-reactions ${isOwn ? 'own' : ''}" style="opacity: 0;">`;
        for (const [emoji, users] of Object.entries(reactions)) {
            const isOwnReaction = users.some(u => u.fingerprint === currentFingerPrint);
            const safeEmoji = escapeHtml(emoji);
            let avatarsHTML = '';
            users.forEach((user, index) => {
                avatarsHTML += `<img class="reaction-avatar${index === users.length - 1 ? ' last' : ''}" 
                                src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                                alt="${user.name}" 
                                title="${user.name}">`;
            });
            reactionsHTML += `
                <div class="reaction ${isOwnReaction ? 'own' : ''}" 
                    data-message-id="${messageId}" 
                    data-emoji="${safeEmoji}">
                    <span class="emoji" style="margin-left: 1px; ${rawEmojiRegex.test(safeEmoji) ? 'margin-top: 5px;' : 'margin-top: 0;'}">${safeEmoji}</span>${avatarsHTML}
                </div>
            `;
        }
        reactionsHTML += '</div>';

        // ? Insert new reactions
        messageFooter.insertAdjacentHTML('beforebegin', reactionsHTML);
        const newReactionsContainer = messageEl.querySelector('.message-reactions');

        // ? Execute the Crossfade
        requestAnimationFrame(() => {
            newReactionsContainer.style.opacity = '1';
            if (crossfadeEl) crossfadeEl.style.opacity = '0';
        });

        attachMessageEventListeners(newReactionsContainer);
        if (wasAtBottom) {
            scrollToBottom(false);
        }
    } else if (crossfadeEl) {
        // ? If reactions were cleared, just fade out the clone
        requestAnimationFrame(() => {
            crossfadeEl.style.opacity = '0';
        });
    }

    if (crossfadeEl) {
        setTimeout(() => {
            crossfadeEl.remove();
        }, 150);
    }
}


function updateMessageSeen(messageId, seenBy) {
    const message = messages.find(m => m.id === messageId);
    if (message) {
        message.seen_by = seenBy;
        
        if (seenBy.includes(currentFingerPrint)) {
            recallMentions(true);
        }

        const messageEl = document.querySelector(`[data-message-id="${messageId}"]`);
        const messageFingerprint = message.fingerprint || '';
        if (messageEl && messageFingerprint === currentFingerPrint) {
            const footer = messageEl.querySelector('.message-footer');
            const existingStatus = footer.querySelector('.message-status');
            
            if (seenBy.length > 0) {
                message.status = 'seen';
                const title = `Views: ${seenBy.length}`;

                if (existingStatus && existingStatus.dataset.spriteSheet === 'T2DT') {
                    existingStatus.title = title;
                    existingStatus.setAttribute('aria-label', title);
                
                } else {
                    const seenStatus = createMessageStatusSprite('T2DT', title, true);

                    if (existingStatus) existingStatus.replaceWith(seenStatus);
                    else footer.appendChild(seenStatus);
                }
            
            } else if (message.status === 'sent' && !existingStatus) {
                footer.appendChild(createMessageStatusSprite('C2T', 'Sent', true));
            }
        }
    }
}

function formatDataTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return (hours > 0 ? hours + ':' : '') + 
            (minutes < 10 ? '0' : '') + minutes + ':' + 
            (secs < 10 ? '0' : '') + secs;
}

// ! ============================================
// ! Message Actions
// ! ============================================

function sendMessage() {
    if (editingMessage) {
        const newContent = messageInput.value;
        if (!newContent.trim()) return;

        if (newContent.trim() !== editingMessage.content) {
            socket.emit('edit_message', {
                room: currentRoom,
                message_id: editingMessage.id,
                content: newContent,
                token: loadedToken,
                fingerprint: currentFingerPrint
            });
        }

        cancelMessageEdit();
        return;
    }

    if (pendingFile) {
        uploadFile(pendingFile);
        return;
    }

    const messageContent = messageInput.value.trim();
    if (!messageContent && !replyingTo) return;
    
    // ? Create temporary message
    const tempMessage = {
        id: 'temp_' + Date.now(),
        content: messageContent,
        type: 'text',
        sender: currentUser,
        timestamp: new Date().toISOString(),
        fingerprint: currentFingerPrint,
        reply_to: replyingTo,
        status: 'sending' // pending, sending, sent, seen
    };
    
    // ? Add to messages and render
    addMessage(tempMessage);
    
    // ? Clear input and reply
    messageInput.value = '';
    messageInput.style.height = 'auto'; // ? Reset height
    const replyToSend = replyingTo; // ? Store before canceling
    cancelReply();
    stopTyping();
    
    // * Hide Android keyboard (unused since messageInputBlurred)
    // // setTimeout(() => {
    // //     if (window.self === window.top)
    // //     {
    // //         if (!messageInputBlurred) {
    // //             messageInput.focus(); // Keep keyboard active if chat-only
    // //             messageInputBlurred = false;
    // //         }
    // //     }
    // //     else if (isPhone && window.parent.document.fullscreenElement)
    // //     {
    // //         if (messageInputBlurred) {
    // //             messageInput.blur(); // Hide keyboard on phone
    // //             messageInputBlurred = true;
    // //         }
    // //     }
    // // }, 10);
    
    // ? Send to server
    emitMessage(
        room = currentRoom,
        content = messageContent,
        type = 'text',
        media_url = null,
        reply_to = replyToSend,
        fingerprint = currentFingerPrint
    );
    updateSendBtnState('voice');
}

function emitMessage(room, content, type, media_url, reply_to, fingerprint) {
    let emitted = false;

    const emitInterval = setInterval(() => {
        emit();
    }, 100);

    function emit() {
        if (emitted) {
            clearInterval(emitInterval);
            return;
        }

        if (isConnected && messagesLoaded) {
            socket.emit('send_message', {
                room: room,
                content: content,
                type: type,
                media_url: media_url,
                reply_to: reply_to,
                token: loadedToken,
                fingerprint: fingerprint
            });
            emitted = true;
            clearInterval(emitInterval);
        }
    }
    
    emit();
}

function editMessage(messageId, currentText) {
    if (pendingFile) {
        showToast('Remove the pending attachment before editing a message');
        return;
    }

    if (editingMessage) cancelMessageEdit();
    cancelReply();
    editingMessage = { id: messageId, content: currentText };

    const preview = document.getElementById('replyPreview');
    const previewContent = preview.querySelector('.reply-content');
    previewContent.innerHTML = `<span class="reply-to-name">Editing message
        <span class="reply-to-text">${convertMarkdown(currentText)}</span></span>`;
    
    previewContent._replyClickHandler = () => tryScrollingToMessage(messageId);
    previewContent.addEventListener('click', previewContent._replyClickHandler);
    preview.classList.add('active');

    sendBtnReady.src = '/static/images/edit.png';
    sendBtnReady.alt = 'Edit Message';

    messageInput.value = currentText;
    messageInput.style.height = 'auto';

    messageInput.focus();
    messageInputBlurred = false;

    setTimeout(() => {
        const lineHeight = parseInt(getComputedStyle(messageInput).lineHeight);
        messageInput.style.height = Math.min(messageInput.scrollHeight, lineHeight * 6) + 'px';
    }, 250);

    updateSendBtnState('ready');
    liquidAssEffectInput.classList.add('reply-active');
    liquidAssShineInput.classList.add('reply-active');
}

function deleteMessage(messageId) {
    if (confirm('Delete this message?')) {
        socket.emit('delete_message', {
            room: currentRoom,
            message_id: messageId,
            token: loadedToken,
            fingerprint: currentFingerPrint
        });
    }
}

function downloadMessageMedia(messageMedia) {
    const a = document.createElement('a');
    a.href = `${messageMedia}?sid=${socket.id}&room=${currentRoom}`;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function pinMessage(messageId) {
    socket.emit('pin_message', {
        room: currentRoom,
        message_id: messageId,
        fingerprint: currentFingerPrint
    });
}

function unpinMessage(messageId) {
    if (confirm('Unpin this message?')) {
        socket.emit('unpin_message', {
            room: currentRoom,
            message_id: messageId,
            fingerprint: currentFingerPrint
        });
    }
}

function addReaction(messageId, emoji) {
    localToggleReaction(messageId, emoji, true);

    socket.emit('add_reaction', {
        room: currentRoom,
        message_id: messageId,
        emoji: emoji,
        fingerprint: currentFingerPrint
    });
}

function removeReaction(messageId, emoji) {
    localToggleReaction(messageId, emoji, false);

    socket.emit('remove_reaction', {
        room: currentRoom,
        message_id: messageId,
        emoji: emoji,
        fingerprint: currentFingerPrint
    });
}

function replyToMessage(messageId) {
    const message = messages.find(m => m.id === messageId);
    if (!message) return;
    if (editingMessage) cancelMessageEdit();
    
    //navigator.vibrate(10);
    replyingTo = messageId;
    
    const preview = document.getElementById('replyPreview');
    const previewContent = preview.querySelector('.reply-content');

    preview.classList.add('active');
    let previewContentName = `<span class="reply-to-name">Reply to ${message.sender.name}
    <span class="reply-to-text">${message.content ? convertMarkdown(message.content) : (message.type.charAt(0).toUpperCase() + message.type.slice(1))}</span></span>`;

    let previewMediaHTML = '';
    if (message.type === 'image') {
        previewMediaHTML = `<img src="${message.media_url}?sid=${socket.id}&room=${currentRoom}" style="pointer-events: none; max-block-size: 40px; border-radius: 8px;" alt="Photo" loading="lazy">`;
    } else if (message.type === 'gif' || message.type === 'video') {
        previewMediaHTML = `<video src="${message.media_url}?sid=${socket.id}&room=${currentRoom}" preload="metadata" style="pointer-events: none; max-block-size: 40px; border-radius: 8px;"></video>`;
    } else if (message.type === 'audio') {
        previewMediaHTML = `<span style="font-size: 24px">🎧</span>`;
    } else {
        previewMediaHTML = '';
    }
    previewContent.innerHTML = previewMediaHTML + previewContentName;

    // ? Remove the earlier reply click handler if any
    if (previewContent._replyClickHandler)
        previewContent.removeEventListener('click', previewContent._replyClickHandler);
    
    // # Scroll to the message being replied to when the preview is clicked
    previewContent._replyClickHandler = () => tryScrollingToMessage(messageId);
    previewContent.addEventListener('click', previewContent._replyClickHandler);
    
    liquidAssEffectInput.classList.add('reply-active');
    liquidAssShineInput.classList.add('reply-active');

    messageInput.focus();
    messageInputBlurred = false;
}

function cancelReply() {
    replyingTo = null;
    const preview = document.getElementById('replyPreview');
    const previewContent = preview.querySelector('.reply-content');

    if (previewContent?._replyClickHandler) {
        previewContent.removeEventListener('click', previewContent._replyClickHandler);
        previewContent._replyClickHandler = null;
    }

    if (preview) preview.classList.remove('active');
    liquidAssEffectInput.classList.remove('reply-active');
    liquidAssShineInput.classList.remove('reply-active');
}

function cancelMessageEdit() {
    editingMessage = null;
    messageInput.value = '';
    messageInput.style.height = 'auto';
    sendBtnReady.src = '/static/images/send.png';
    sendBtnReady.alt = 'Send Message';
    cancelReply();
    stopTyping();
    updateSendBtnState(pendingFile || messageInput.value.trim() ? 'ready' : 'voice');
}

function tryScrollingToMessage(messageId) {
    // // const messageEl = [...messagesContainer.querySelectorAll('.message')]
    // //     .find(el => el.dataset.messageId === messageId);
    const messageEl = messagesContainer.querySelector(`[data-message-id="${messageId}"]`);
    // ? Faster lookup method
    
    if (messageEl) {
        scrollMessageIntoView(messageEl);
    } else {
        locateAndScrollToChunk(messageId);
    }
}

function updateSendBtnState(state) {
    if (sendBtnState === state) return;

    sendBtnState = state;
    switch (state) {
        case "voice":
            sendBtnVoice.style.display = 'block';
            sendBtnReady.style.display = 'none';
            sendBtnLoading.style.display = 'none';
            sendBtnLoading.pauseAnimation();
            sendBtnLoading.resetAnimation();

            attachBtn.style.display = 'block';
            setTimeout(() => {
                sendBtnVoice.style.opacity = 1;
                sendBtnReady.style.opacity = 0;
                sendBtnLoading.style.opacity = 0;
            }, 0);
            break;
        
        case "ready":
            sendBtnVoice.style.display = 'none';
            sendBtnReady.style.display = 'block';
            sendBtnLoading.style.display = 'none';
            sendBtnLoading.pauseAnimation();
            sendBtnLoading.resetAnimation();

            attachBtn.style.display = 'none';
            setTimeout(() => {
                sendBtnVoice.style.opacity = 0;
                sendBtnReady.style.opacity = 1;
                sendBtnLoading.style.opacity = 0;
            }, 0);
            break;
        
        case "loading":
            sendBtnVoice.style.display = 'none';
            sendBtnReady.style.display = 'none';
            sendBtnLoading.style.display = 'block';
            sendBtnLoading.restartAnimation();

            attachBtn.style.display = 'none';
            setTimeout(() => {
                sendBtnVoice.style.opacity = 0;
                sendBtnReady.style.opacity = 1;
                sendBtnLoading.style.opacity = 1;
            }, 0);
            break;
    }
}

function sendBtnConsideration() {
    if (sendBtnState === 'ready') {
        sendMessage();
    } else if (sendBtnState === 'voice') {
        showVoiceRecorder();
    }
}

function appendMessageInput(input) {
    messageInput.focus();
    messageInputBlurred = false;

    messageInput.value = messageInput.value + input;
    closeMentionList();
}

function getUserColors() {
    return [
        "#FFB3BA", // # Light Pink
        "#FFD6A5", // # Peach
        "#9BF6FF", // # Sky Blue
        "#A0C4FF", // # Baby Blue
        "#BDB2FF", // # Lavender
        "#FFC6FF", // # Light Magenta
        "#FFA500", // # Orange
        "#3939da", // # Dark Blue
        "#FF00FF", // # Magenta
        "#00FFFF", // # Cyan
        "#FF0033", // # Neon Red
        "#FF6BFF", // # Hot Pink
        "#FF7518", // # Vivid Orange
        "#FF4500", // # Sunset Orange
        "#FF7F50", // # Coral
        "#D400FF", // # Electric Purple
        "#00F3FF", // # Electric Blue
        "#00FF7F", // # Spring Green
        "#FF69B4", // # Hot Pink
        "#FF1493", // # Deep Pink
        "#FF6347", // # Tomato
        "#FF8C00", // # Dark Orange
        "#FF0080", // # Neon Magenta
        "#00FFA0", // # Electric Green
        "#00BFFF", // # Bright Blue
        "#3390ec", // # Beautiful Blue
    ];
}

function generate_user_color(input) {
    let hash = 5380;
    for (let i = 0; i < input.length; i++) {
        hash = ((hash << 5) + hash) + input.charCodeAt(i);
    }
    return userColors[Math.abs(hash) % userColors.length];
}

function scrollMessageIntoView(messageEl) {
    // ? Ensure message is visible and not hidden
    messageEl.style.display = '';
    messageEl.style.opacity = '1';
    messageEl.style.visibility = 'visible';
    messageEl.style.height = '';
    messageEl.style.overflow = '';
    
    // ? Scroll to message first
    //messageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    scrollAnimator(messagesContainer, { 
        element: messageEl 
    });
    
    // ? Wait for scroll to complete, then animate
    setTimeout(() => {
        // ? Ensure message is still visible
        messageEl.style.display = '';
        messageEl.style.opacity = '1';
        messageEl.style.visibility = 'visible';
        
        // ? Reset any existing animation
        messageEl.style.animation = 'none';
        // ! Force reflow
        void messageEl.offsetWidth;
        // ? Apply pulse animation (opacity only, no transform that could hide it)
        messageEl.style.animation = 'pulse 0.5s ease';
        
        // ? Remove animation after it completes
        setTimeout(() => {
            messageEl.style.animation = '';
            // ? Ensure message stays visible
            messageEl.style.opacity = '1';
            messageEl.style.visibility = 'visible';
        }, 500);
    }, 500);
}

// ! ============================================
// ! Typing Indicators
// ! ============================================

function startTyping() {
    const now = Date.now();

    if (now - lastTypingEmit > 1000) {
        lastTypingEmit = now;
        socket.emit('typing_start', { room: currentRoom });
    }

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(stopTyping, 3000);
}

function stopTyping() {
    socket.emit('typing_stop', { room: currentRoom });
    clearTimeout(typingTimeout);
    lastTypingEmit = 0;
}

function updateTypingIndicator(typingUsers) {
    currentTypingUsers = typingUsers.filter(user => user.fingerprint !== currentUser.fingerprint);
    updateRoomStatus();
}

// ! ============================================
// ! Custom Status
// ! ============================================

let customStatusTimeout;

function sendCustomStatus(currentCustomStatus) {
    socket.emit('custom_status_start', { 
        room: currentRoom, 
        custom_status: currentCustomStatus 
    });
    
    clearTimeout(customStatusTimeout);
    customStatusTimeout = setTimeout(endCustomStatus, 30000);
}

function endCustomStatus() {
    socket.emit('custom_status_end', { room: currentRoom });
    clearTimeout(customStatusTimeout);
}

function updateCustomStatus(customStatus) {
    currentCustomStatus = customStatus;
    debugLog.info(currentCustomStatus);
    updateRoomStatus();
}

// ! ============================================
// ! File Upload
// ! ============================================

async function uploadFile(file) {
    debugLog.info(`Uploading file: ${file.name}`);
    
    const formData = new FormData();
    formData.append('file', file);
    
    return new Promise(async (resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const startTime = Date.now();
        
        // ? Determine message type
        let type = 'file';
        if (file.type.startsWith('image/')) {
            type = 'image';
        }
        else if (file.type.startsWith('video/')) {
            const hasAudio = await videoHasAudio(file);
            type = hasAudio ? 'video' : 'gif';
        }
        else if (file.type.startsWith('audio/')) {
            type = 'audio';
        }

        xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
                //const elapsedTime = (Date.now() - startTime) / 1000;
                //const speed = (event.loaded / elapsedTime / 1024).toFixed(2);
                //debugLog.info(`Upload Progress: ${percent}%, Speed: ${speed} KB/s`);

                const percent = ((event.loaded / event.total) * 100).toFixed(1);
                if (percent < 99) {
                    sendCustomStatus(`${currentUser.name} is sending ${type}, ${percent}%`);
                }
            }
        });

        xhr.upload.addEventListener('loadstart', () => {
            sendCustomStatus(`${currentUser.name} is sending ${type}`);
        });

        xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                const data = JSON.parse(xhr.responseText);
                
                if (data.success) {
                    debugLog.success('File uploaded successfully');
                    
                    // ? Get caption from message input
                    const caption = messageInput.value.trim() || '';
                    
                    // ! Send message with media
                    emitMessage (
                        room = currentRoom,
                        content = caption,
                        type = type,
                        media_url = data.url,
                        reply_to = replyingTo,
                        fingerprint = currentFingerPrint
                    );
                    
                    // ? Clear message input
                    messageInput.value = '';
                    messageInput.style.height = 'auto';
                    pendingFile = null;
                    hidePendingFile();
                    cancelReply();
                    closeVoiceRecorder();
                    updateSendBtnState('voice');
                    endCustomStatus();
                    
                    resolve(data);
                } else {
                    showToast('File upload failed for no reason');
                    endCustomStatus();
                    resolve(data);
                }
            } else {
                updateSendBtnState('ready');
                showToast(`Upload error: ${xhr.status}, Maybe try again?`, 5000);
                endCustomStatus();
                reject(new Error(`Upload failed: ${xhr.status}`));
            }
        });

        xhr.addEventListener('error', () => {
            updateSendBtnState('ready');
            showToast('Upload Finalization Failed. Maybe try again?', 5000);
            endCustomStatus();
            reject(new Error('Upload failed'));
        });

        updateSendBtnState('loading');
        xhr.open('POST', `/api/upload/${currentRoom}?sid=${socket.id}`);
        xhr.send(formData);
    });
}

async function videoHasAudio(file) {
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.muted = true;
        video.playsInline = true;

        video.src = URL.createObjectURL(file);

        let resolved = false;

        const cleanup = (result) => {
            if (resolved) return;
            resolved = true;
            URL.revokeObjectURL(video.src);
            resolve(result);
        };

        video.onplaying = () => {
            setTimeout(() => {
                cleanup(video.webkitAudioDecodedByteCount > 0);
            }, 200);
        };

        video.onerror = () => cleanup(true);

        video.play().catch(() => cleanup(true));
    });
}

function removePendingFile() {
    pendingFile = null;
    hidePendingFile();
    if (messageInput.value.length > 0) {
        updateSendBtnState('ready');
    } else {
        updateSendBtnState('voice');
    }
}

function revokePendingFileObjectUrl() {
    if (!pendingFileObjectUrl) return;
    URL.revokeObjectURL(pendingFileObjectUrl);
    pendingFileObjectUrl = null;
}

function showPendingFile(file) {
    pendingFileCloseBtn.style.display = 'block';
    const previousPreview = document.getElementById('pendingFilePreview');
    if (previousPreview) previousPreview.remove();
    revokePendingFileObjectUrl();

    if (file.type.startsWith('image/')) {
        pendingFileObjectUrl = URL.createObjectURL(file);
        pendingFileCloseBtn.insertAdjacentHTML('beforebegin', `<img id="pendingFilePreview" src="${pendingFileObjectUrl}" class="pending-file-preview-img">`);
    }
    else if (file.type.startsWith('video/')) {
        pendingFileObjectUrl = URL.createObjectURL(file);
        pendingFileCloseBtn.insertAdjacentHTML('beforebegin', `<video id="pendingFilePreview" src="${pendingFileObjectUrl}" preload="metadata" class="pending-file-preview-video"></video>`);
    }
    else if (file.type.startsWith('audio/')) {
        pendingFileCloseBtn.insertAdjacentHTML('beforebegin', `<span id="pendingFilePreview" class="pending-file-preview-audio"><span class="emoji">🎧</span></span>`);
    } else {
        pendingFileCloseBtn.insertAdjacentHTML('beforebegin', `<span id="pendingFilePreview" class="pending-file-text">📎 ${escapeHtml(file.name)}</span>`);
    }
}

function hidePendingFile() {
    pendingFileCloseBtn.style.display = 'none';
    const preview = document.getElementById('pendingFilePreview');
    if (preview) preview.remove();
    revokePendingFileObjectUrl();
}

// ! ============================================
// ! Drag, Drop & Paste File Attachment
// ! ============================================

function initDragAndDrop() {
    const dragDropOverlay = document.getElementById('dragDropOverlay');
    if (!dragDropOverlay) return;

    let dragCounter = 0;

    function dragHasFiles(e) {
        if (!e.dataTransfer) return false;
        const types = e.dataTransfer.types;
        if (!types) return false;

        for (let i = 0; i < types.length; i++) {
            if (types[i] === 'Files') return true;
        }
        return false;
    }

    function getClipboardFile(e) {
        if (!e.clipboardData) return null;

        let file = null;
        if (e.clipboardData.files && e.clipboardData.files.length > 0) {
            file = e.clipboardData.files[0];
        } else if (e.clipboardData.items) {
            for (let i = 0; i < e.clipboardData.items.length; i++) {
                const item = e.clipboardData.items[i];
                if (item.kind === 'file') {
                    file = item.getAsFile();
                    if (file) break;
                }
            }
        }

        if (file && (!file.name || file.name === 'blob')) {
            const ext = (file.type && file.type.split('/')[1]) || 'png';
            file = new File([file], `pasted_file.${ext}`, { type: file.type });
        }

        return file;
    }

    function attachFile(file) {
        if (!file) return;
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    document.addEventListener('dragenter', (e) => {
        if (!dragHasFiles(e)) return;
        e.preventDefault();

        if (!pendingFile) {
            dragCounter++;
            dragDropOverlay.classList.add('active');
        }
    });

    document.addEventListener('dragleave', (e) => {
        if (!dragHasFiles(e)) return;
        e.preventDefault();

        dragCounter--;
        if (dragCounter <= 0) {
            dragCounter = 0;
            dragDropOverlay.classList.remove('active');
        }
    });

    document.addEventListener('dragover', (e) => {
        if (!dragHasFiles(e)) return;
        e.preventDefault();
    });

    document.addEventListener('drop', (e) => {
        if (!dragHasFiles(e)) return;
        e.preventDefault();

        dragCounter = 0;
        dragDropOverlay.classList.remove('active');
        const files = e.dataTransfer.files;

        if (!pendingFile && files && files.length > 0) {
            attachFile(files[0]);
        }
    });

    document.addEventListener('paste', (e) => {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) return;

        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable) && activeEl !== messageInput) {
            return;
        }

        const file = getClipboardFile(e);
        if (!file) return;

        e.preventDefault();
        attachFile(file);

        if (messageInput) {
            messageInput.focus();
        }
    });
}

// ! ============================================
// ! Recent Media
// ! ============================================

function updateRecentMedia(message) {
    if (message.type === 'text') return;
    if (!message.media_url) return;

    // ? Check if media already exists (by media_url)
    const existingIndex = recentMedia.findIndex(m => m.media_url === message.media_url);
    
    if (existingIndex !== -1) {
        // ? Remove existing entry to avoid duplicates
        recentMedia.splice(existingIndex, 1);
    }
    
    // ? Add to recent media (keep last 200)
    recentMedia.unshift(message);
    if (recentMedia.length > 200) {
        recentMedia = recentMedia.slice(0, 200);
    }
    
    saveRecentMedia();
    if (document.getElementById('recentMedia').classList.contains('active')) {
        showRecentMedia();
    }
}

function saveRecentMedia() {
    setCookie('recent_media', JSON.stringify(recentMedia));
}

function loadRecentMedia() {
    const saved = getCookie('recent_media');
    if (saved) {
        try {
            recentMedia = JSON.parse(saved);
        } catch (e) {
            recentMedia = [];
        }
    }
}

function showRecentMedia() {
    const container = document.getElementById('recentMedia');
    const grid = document.getElementById('recentMediaGrid');
    setTimeout(() => {
        hideContextMenu(true);
        hideReactionPicker(true);
    }, 300);
    
    if (recentMedia.length === 0) {
        grid.innerHTML = '<p class="empty-state" style="position: absolute; left: 0; right: 0; align-self: center;">You have no recent media</p>';
        // ! Make visible immediately (keeps original UX)
        container.style.display = 'block';
        // ? Small timeout to ensure layout applied before transition
        setTimeout(() => container.classList.add('active'), 10);
        return;
    }

    // ? Clear previous content
    grid.innerHTML = '';

    // # Media loading is done one by one if isPhone ##########################
    const phoneMediaQueue = [];
    let phoneMediaLoading = false;

    function loadNextPhoneMedia() {
        if (!isPhone || phoneMediaLoading) return;
        const next = phoneMediaQueue.shift();
        if (!next) return;

        if (!grid.contains(next.item)) {
            loadNextPhoneMedia();
            return;
        }

        phoneMediaLoading = true;
        let ready = false;
        const finishLoading = () => {
            if (ready) return;
            ready = true;

            next.item.classList.remove('is-loading');
            if (next.media instanceof HTMLVideoElement) next.item.style.opacity = 1;

            phoneMediaLoading = false;
            loadNextPhoneMedia();
        };

        next.media.addEventListener(next.media instanceof HTMLVideoElement ? 'loadeddata' : 'load', finishLoading, { once: true });
        next.media.addEventListener('error', finishLoading, { once: true });

        next.media.src = next.src;
        if (next.media instanceof HTMLVideoElement) next.media.load();
    }
    // # ######################################################################

    // ! IntersectionObserver: will set video.src when the video is near viewport
    const videoObserver = new IntersectionObserver((entries, obs) => {
        for (const e of entries) {
            const v = e.target;
            if (e.isIntersecting) {
                const dataSrc = v.dataset.src;
                if (dataSrc && !v.src) {
                    v.src = dataSrc;
                    // ? Hint the browser to start loading
                    try { v.load(); } catch (err) { /* ignore */ }
                    v.addEventListener('loadeddata', () => {
                        v.parentElement.classList.remove('is-loading');
                        v.parentElement.style.opacity = 1;
                    });
                    v.addEventListener('error', () => v.parentElement.classList.remove('is-loading'), { once: true });
                }
                obs.unobserve(v);
            }
        }
    }, {
        root: null,
        rootMargin: '400px 0px', // ? Preload somewhat before it appears
        threshold: 0.01
    });

    // ? Make visible immediately (keeps original UX)
    container.style.display = 'block';
    // ? Small timeout to ensure layout applied before transition
    setTimeout(() => container.classList.add('active'), 10);

    // ? Build DOM in small batches to avoid long single-frame work
    let i = 0;
    function appendBatch() {
        const start = performance.now();
        // # Keep each batch short (time budget ~8ms)
        while (i < recentMedia.length && (performance.now() - start) < 1) {
            const msg = recentMedia[i];
            const index = i;

            // ? Create item container
            const item = document.createElement('div');
            item.className = 'recent-media-item';
            item.classList.add('is-loading');
            item.dataset.mediaType = msg.type;
            item.dataset.mediaUrl = msg.media_url;
            item.dataset.index = String(index);

            let suppressLongPressClick = false;
            let longPressTimer;
            let suppressClickTimer;

            if (isPhone) {
                item.classList.add('phone-media-item');
                let pointerStart;

                item.addEventListener('pointerdown', (e) => {
                    if (e.pointerType !== 'touch') return;
                    pointerStart = { x: e.clientX, y: e.clientY };
                    longPressTimer = setTimeout(() => {
                        item.classList.add('remove-visible');
                        suppressLongPressClick = true;
                        suppressClickTimer = setTimeout(() => {
                            suppressLongPressClick = false;
                        }, 1000);
                    }, 500);
                });

                item.addEventListener('pointermove', (e) => {
                    if (!pointerStart) return;
                    if (Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > 10) {
                        clearTimeout(longPressTimer);
                        pointerStart = null;
                    }
                });

                const cancelLongPress = () => {
                    clearTimeout(longPressTimer);
                    pointerStart = null;
                };
                item.addEventListener('pointerup', cancelLongPress);
                item.addEventListener('pointercancel', cancelLongPress);
                item.addEventListener('contextmenu', (e) => e.preventDefault());
                item.addEventListener('click', (e) => {
                    if (!suppressLongPressClick) return;
                    suppressLongPressClick = false;
                    clearTimeout(suppressClickTimer);
                    e.preventDefault();
                    e.stopImmediatePropagation();
                }, true);
            }

            if (msg.type === 'image') {
                const img = document.createElement('img');
                img.alt = 'Photo';
                img.style.width = '100%';
                img.style.height = '100%';
                img.style.objectFit = 'cover';

                // ? Allow browser to lazy-load images on phones
                img.loading = isPhone ? 'eager' : 'lazy';
                item.appendChild(img);

                const finishLoading = () => item.classList.remove('is-loading');
                img.addEventListener('load', finishLoading, { once: true });
                img.addEventListener('error', finishLoading, { once: true });
                
                const src = `${msg.media_url}?sid=${socket.id}&room=${currentRoom}`;
                if (isPhone) phoneMediaQueue.push({ media: img, item, src });
                else img.src = src;

                requestAnimationFrame(() => {
                    item.style.opacity = 1;
                });
            } else if (msg.type === 'gif') {
                // ? Create video but do not set src yet
                const video = document.createElement('video');
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;
                video.style.width = '100%';
                video.style.height = '100%';
                video.style.objectFit = 'cover';
                video.preload = 'none';

                const src = `${msg.media_url}?sid=${socket.id}&room=${currentRoom}`;
                if (isPhone) phoneMediaQueue.push({ media: video, item, src });
                else {
                    // ? Store the real URL in dataset, will be applied by IntersectionObserver
                    video.dataset.src = src;
                }
                item.appendChild(video);

                // ? Observe videos off phones so they'll load when near the viewport
                if (!isPhone) videoObserver.observe(video);
            }

            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-media-btn';
            removeBtn.dataset.index = String(index);
            removeBtn.textContent = '×';
            item.appendChild(removeBtn);

            removeBtn.addEventListener('click', (e) => {
                if (window.getComputedStyle(removeBtn).getPropertyValue('opacity') != '1') return;
                e.stopPropagation();
                const idx = parseInt(removeBtn.dataset.index, 10);
                recentMedia.splice(idx, 1);
                saveRecentMedia();
                showRecentMedia(); // ? Refresh the display (rebuilds with updated indices)
            });

            // ! Append to grid
            grid.appendChild(item);
            loadNextPhoneMedia();

            // ? Attach click listener (preserve original behavior)
            item.addEventListener('click', (e) => {
                // ? Don't trigger if clicking the remove button
                if (e.target.classList.contains('remove-media-btn')) return;

                const url = item.dataset.mediaUrl;
                const mediaType = item.dataset.mediaType;

                // ? Create a message object for updateRecentMedia (it will handle deduplication)
                const messageObj = {
                    type: mediaType,
                    media_url: url,
                    content: '',
                    timestamp: new Date().toISOString()
                };

                emitMessage(
                    room = currentRoom,
                    content = '',
                    type = mediaType,
                    media_url = url,
                    reply_to = replyingTo,
                    fingerprint = currentFingerPrint
                );
                cancelReply();
                closeRecentMedia();
            });

            i++;
        }

        if (i < recentMedia.length) {
            if ('requestIdleCallback' in window) requestIdleCallback(appendBatch, { timeout: 100 });
            else setTimeout(appendBatch, 16);
        }
    }

    appendBatch();
}

function closeRecentMedia() {
    const container = document.getElementById('recentMedia');
    if (!container) return;

    // ? If not active, just hide immediately
    if (!container.classList.contains('active')) {
        container.style.display = 'none';
        return;
    }

    // ? Remove active to trigger CSS transition out
    container.classList.remove('active');

    // ? After transition ends, hide it from layout
    const onEnd = (ev) => {
        if (ev.propertyName === 'opacity' || ev.propertyName === 'transform') {
            container.style.display = 'none';
            container.removeEventListener('transitionend', onEnd);
        }
    };
    container.addEventListener('transitionend', onEnd);
    
    setTimeout(() => {
        document.getElementById('recentMediaGrid').innerHTML = '';
    }, 250);
}

// ! ============================================
// ! Voice Recorder
// ! ============================================

function showVoiceRecorder() {
    const container = document.getElementById('voiceRecorder');
    setTimeout(() => {
        hideContextMenu(true);
        hideReactionPicker(true);
    }, 300);
    
    // ? Make visible immediately (keeps original UX)
    container.style.display = 'block';

    // ? Small timeout to ensure layout applied before transition
    setTimeout(() => container.classList.add('active'), 10);
    return;
}

function closeVoiceRecorder() {
    const container = document.getElementById('voiceRecorder');
    if (!container) return;

    // ? If not active, just hide immediately
    if (!container.classList.contains('active')) {
        container.style.display = 'none';
        return;
    }

    // ? Remove active to trigger CSS transition out
    container.classList.remove('active');

    // ? After transition ends, hide it from layout
    const onEnd = (ev) => {
        if (ev.propertyName === 'opacity' || ev.propertyName === 'transform') {
            container.style.display = 'none';
            container.removeEventListener('transitionend', onEnd);
            document.getElementById('voiceRecorderDeleteBtn').click();
        }
    };
    container.addEventListener('transitionend', onEnd);
}

(async function(){
	const voiceRecorderRecordBtn = document.getElementById('voiceRecorderRecordBtn');
	const voiceRecorderPlaybackBtn = document.getElementById('voiceRecorderPlaybackBtn');
	const voiceRecorderDeleteBtn = document.getElementById('voiceRecorderDeleteBtn');
	const voiceRecorderHint = document.getElementById('voiceRecorderHint');
    const voiceRecorderPlayer = document.getElementById('voiceRecorderPlayer');
	const voiceRecorderWaveform = document.getElementById('voiceRecorderWaveform');
	const voiceRecorderCTX = voiceRecorderWaveform.getContext('2d');

	let mediaStream = null;
	let recorder = null;
	let chunks = [];
	let blobUrl = null;
	let audioBuffer = null;
	let cachedWaveImage = null;
	let rafId = null;

	function chooseMime(){
		if (typeof MediaRecorder === 'undefined') return null;
		if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return 'audio/webm;codecs=opus';
		if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) return 'audio/ogg;codecs=opus';
		if (MediaRecorder.isTypeSupported('audio/wav')) return 'audio/wav';
		return '';
	}

	function drawBlank(){
		voiceRecorderCTX.clearRect(0, 0, voiceRecorderWaveform.width, voiceRecorderWaveform.height);
        voiceRecorderHint.style.display = 'block';
        voiceRecorderHint.innerHTML = '<br><br>Start recording your voice by pressing the Emoji below<br><br>';
        voiceRecorderWaveform.style.display = 'none';
	}

	function cacheWaveformImage(buffer){
		// ? Create offscreen canvas (same dimensions)
		const off = document.createElement('canvas');
		off.width = voiceRecorderWaveform.width;
		off.height = voiceRecorderWaveform.height;
		const octx = off.getContext('2d');

		// ? Background
		octx.fillStyle = '#00000000';
		octx.fillRect(0,0,off.width,off.height);

		const raw = buffer.getChannelData(0); // ? Mono (use first channel)
		const w = off.width, h = off.height;
		const mid = h / 2;
		octx.lineWidth = 1;
		octx.strokeStyle = '#3390ec';
		octx.beginPath();

		// ? Downsample to canvas width
		const step = Math.max(1, Math.floor(raw.length / w));
		for (let x=0; x<w; x++){
			const start = x*step;
			let min = 1.0, max = -1.0;
			for (let i=0; i<step && (start+i) < raw.length; i++){
				const v = raw[start+i];
				if (v < min) min = v;
				if (v > max) max = v;
			}
			const y1 = mid + min * mid;
			const y2 = mid + max * mid;
			octx.moveTo(x, y1);
			octx.lineTo(x, y2);
		}
		octx.stroke();

		// ? Subtle center line
		octx.strokeStyle = '#ffffff4d';
		octx.beginPath();
		octx.moveTo(0, mid);
		octx.lineTo(w, mid);
		octx.stroke();

		return off;
	}

	function drawWaveformWithProgress(progress = 0){
		voiceRecorderCTX.clearRect(0, 0, voiceRecorderWaveform.width, voiceRecorderWaveform.height);
		if (!cachedWaveImage){
			drawBlank();
			return;
		}
		// ? Draw waveform image
		voiceRecorderCTX.drawImage(cachedWaveImage, 0, 0, voiceRecorderWaveform.width, voiceRecorderWaveform.height);

		// ? Overlay progress
		if (progress > 0 && progress <= 1){
			voiceRecorderCTX.fillStyle = '#338fec8f'; // ? Accent translucent
			voiceRecorderCTX.fillRect(0, 0, voiceRecorderWaveform.width * progress, voiceRecorderWaveform.height);
			// ? Keep waveform visible: redraw small bright strip on leading edge
			const w = Math.max(2, Math.floor(voiceRecorderWaveform.width * 0.005));
			voiceRecorderCTX.fillStyle = '#3390ec';
			voiceRecorderCTX.fillRect(voiceRecorderWaveform.width * progress - w/2, 0, w, voiceRecorderWaveform.height);
		}
	}

	async function decodeBlobToBuffer(blob){
		const arrayBuffer = await blob.arrayBuffer();
		const ac = new (window.AudioContext || window.webkitAudioContext)();
		try {
			const decoded = await ac.decodeAudioData(arrayBuffer);
			// ? Close context after decoding (best-effort)
			try { ac.close(); } catch(e){}
			return decoded;
		} catch (e){
			// ? DecodeAudioData may reject for some codecs; return null
			debugLog.warning('decodeAudioData failed', e);
			try { ac.close(); } catch(e){}
			return null;
		}
	}

	voiceRecorderRecordBtn.addEventListener('click', async ()=>{
		if (!recorder || recorder.state === 'inactive'){
			// ! Start recording
			try {
				mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
			} catch (e){
				showToast('Microphone access denied or not available.\n' + (e && e.message ? e.message : ''), 4000);
				return;
			}
			chunks = [];
			const mime = chooseMime();
			try {
				recorder = new MediaRecorder(mediaStream, mime ? { mimeType: mime } : undefined);
			} catch (err) {
				recorder = new MediaRecorder(mediaStream);
			}

			recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };

			recorder.onstart = () => {
				//setStatus('recording…');
				voiceRecorderRecordBtn.innerHTML = '<span class="emoji">⏹️</span>';
				voiceRecorderPlaybackBtn.style.pointerEvents = 'none';
				voiceRecorderPlaybackBtn.style.opacity = 0;

				voiceRecorderDeleteBtn.style.pointerEvents = 'none';
				voiceRecorderDeleteBtn.style.opacity = 0;

                voiceRecorderHint.style.display = 'block';
                voiceRecorderHint.innerHTML = '<br><br>Recording your voice... Press the Emoji below to stop<br><br>';
                voiceRecorderWaveform.style.display = 'none';
                //voiceRecorderWaveform.style.display = 'block';
				//drawBlank();
                sendCustomStatus(`${currentUser.name} is recording a voice`);
			};

			recorder.onstop = async () => {
				//setStatus('processing...');
				voiceRecorderRecordBtn.innerHTML = '<span class="emoji">🎙️</span>';
				const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' });
				if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch(e){} }
				blobUrl = URL.createObjectURL(blob);
				voiceRecorderPlayer.src = blobUrl;
				voiceRecorderPlaybackBtn.style.pointerEvents = 'auto';
				voiceRecorderPlaybackBtn.style.opacity = 1;

				voiceRecorderDeleteBtn.style.pointerEvents = 'auto';
				voiceRecorderDeleteBtn.style.opacity = 1;

                voiceRecorderHint.style.display = 'none';
                voiceRecorderWaveform.style.display = 'block';
				//setStatus('decoding waveform...');

				// ? Decode and cache waveform
				const decoded = await decodeBlobToBuffer(blob);
				if (decoded && decoded.numberOfChannels > 0) {
					audioBuffer = decoded;
					cachedWaveImage = cacheWaveformImage(decoded);
					drawWaveformWithProgress(0);
					//setStatus('ready');
				} else {
					// ! Decoding failed -> we can at least show a placeholder
					audioBuffer = null;
					cachedWaveImage = null;
					drawBlank();
					//setStatus('ready (no waveform)');
				}

				// ? Stop microphone tracks
				if (mediaStream) {
					for (const t of mediaStream.getTracks()) t.stop();
					mediaStream = null;
				}

                pendingFile = new File([blob], "watchat_recording.mp3", { type: blob.type });
                showPendingFile(pendingFile);
                updateSendBtnState('ready');
                endCustomStatus();
			};

			recorder.start();
		} else if (recorder.state === 'recording'){
			recorder.stop();
		}
	});

	voiceRecorderPlaybackBtn.addEventListener('click', ()=>{
		if (voiceRecorderPlayer.paused) {
			voiceRecorderPlayer.play();
			voiceRecorderPlaybackBtn.innerHTML = '<span class="emoji">⏸️</span>';
		} else {
			voiceRecorderPlayer.pause();
			voiceRecorderPlaybackBtn.innerHTML = '<span class="emoji">▶️</span>';
		}
	});

	voiceRecorderDeleteBtn.addEventListener('click', ()=>{
		if (recorder && recorder.state === 'recording') recorder.stop();
		if (blobUrl) {
			try { URL.revokeObjectURL(blobUrl); } catch(e){}
			blobUrl = null;
		}
		voiceRecorderPlayer.pause(); voiceRecorderPlayer.removeAttribute('src'); voiceRecorderPlayer.load();
        voiceRecorderPlaybackBtn.style.pointerEvents = 'none';
        voiceRecorderPlaybackBtn.style.opacity = 0;

        voiceRecorderDeleteBtn.style.pointerEvents = 'none';
        voiceRecorderDeleteBtn.style.opacity = 0;
        
		cachedWaveImage = null;
		audioBuffer = null;
		drawBlank();
		//setStatus('idle');
		chunks = [];
		if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
		voiceRecorderPlaybackBtn.innerHTML = '<span class="emoji">▶️</span>';
        removePendingFile();
	});

	// ! Update waveform progress while playing
	function updateProgress(){
		if (!voiceRecorderPlayer || voiceRecorderPlayer.paused || voiceRecorderPlayer.ended) {
			drawWaveformWithProgress(voiceRecorderPlayer && voiceRecorderPlayer.currentTime && voiceRecorderPlayer.duration ? (voiceRecorderPlayer.currentTime / voiceRecorderPlayer.duration) : 0 );
			if (!voiceRecorderPlayer.paused) rafId = requestAnimationFrame(updateProgress);
			return;
		}
		const prog = (voiceRecorderPlayer.currentTime / voiceRecorderPlayer.duration) || 0;
		drawWaveformWithProgress(prog);
		rafId = requestAnimationFrame(updateProgress);
	}

	voiceRecorderPlayer.addEventListener('play', ()=>{
		voiceRecorderPlaybackBtn.innerHTML = '<span class="emoji">⏸️</span>';
		if (rafId) cancelAnimationFrame(rafId);
		rafId = requestAnimationFrame(updateProgress);
	});

	voiceRecorderPlayer.addEventListener('pause', ()=>{
		voiceRecorderPlaybackBtn.innerHTML = '<span class="emoji">▶️</span>';
		if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
		drawWaveformWithProgress(voiceRecorderPlayer.currentTime && voiceRecorderPlayer.duration ? voiceRecorderPlayer.currentTime / voiceRecorderPlayer.duration : 0);
	});

	voiceRecorderPlayer.addEventListener('ended', ()=>{
		voiceRecorderPlaybackBtn.innerHTML = '<span class="emoji">▶️</span>';
		if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
		drawWaveformWithProgress(1);
	});

	// ? Set initial blank canvas
	drawBlank();

	window.addEventListener('beforeunload', ()=>{
		if (mediaStream) for (const t of mediaStream.getTracks()) t.stop();
		if (blobUrl) try { URL.revokeObjectURL(blobUrl); } catch {}
	});
})();

// ! ============================================
// ! Mention List
// ! ============================================

function showMentionList() {
    const container = document.getElementById('mentionList');
    const body = document.getElementById('mentionListBody');
    setTimeout(() => {
        hideContextMenu(true);
        hideReactionPicker(true);
    }, 300);

    const recentUsers = generateRecentUsers();
    body.innerHTML = `<div class="mention-list-item recent-user-list-item" data-append="everyone ">
                        <img style="width: 35px; height: 35px;" src="/static/images/info.png" 
                        alt="everyone" 
                        class="user-avatar">
                        <span>everyone</span>
                    </div>` + renderRecentUserItems(recentUsers);

    // ? Make visible immediately (keeps original UX)
    container.style.display = 'block';
    // ? Small timeout to ensure layout applied before transition
    setTimeout(() => container.classList.add('active'), 10);
    body.scrollTop = 0;
    
    body.querySelectorAll('.mention-list-item').forEach(el => {
        el.onclick = () => appendMessageInput(el.dataset.append);
    });
    
    return;
}

function renderRecentUserItems(users) {
    return users.map(user => {
        const avatar = user.avatar || defaultAvatarAPI + escapeHtml(user.name);
        const avatarUrl = `${avatar}?sid=${encodeURIComponent(socket.id)}&room=${encodeURIComponent(currentRoom)}`;
        const color = generate_user_color(avatar);
        return `
            <div class="mention-list-item recent-user-list-item"
                 data-user-fingerprint="${escapeHtml(user.fingerprint)}"
                 data-append="${escapeHtml(user.name)} ">
                <img style="border: 2px solid ${color}; width: 35px; height: 35px;"
                     src="${escapeHtml(avatarUrl)}"
                     alt="${escapeHtml(user.name)}"
                     class="user-avatar">
                <span>${escapeHtml(user.name)}</span>
            </div>`;
    }).join('');
}

function updateSearchControls() {
    const hasQuery = Boolean(searchInput.value.trim());
    const hasFingerprint = Boolean(searchInput.dataset.fromFingerprint);
    const hasSearch = hasQuery || hasFingerprint;
    sendSearchBtn.style.opacity = hasSearch ? 1 : 0;
    sendSearchBtn.style.pointerEvents = hasSearch ? 'auto' : 'none';

    searchInputCalendar.style.opacity = hasSearch ? 0 : 1;
    searchInputFingerprint.style.opacity = hasFingerprint ? 0 : 1;
    clearTimeout(searchInputControlsTimeout);
    searchInputControlsTimeout = setTimeout(() => {
        searchInputCalendar.style.display = hasSearch ? 'none' : 'inherit';
        searchInputFingerprint.style.display = hasFingerprint ? 'none' : 'inherit';
    }, hasSearch || hasFingerprint ? 300 : 0);
}

function updateSearchFingerprintChip(user = null) {
    const fingerprint = searchInput.dataset.fromFingerprint;
    if (!fingerprint) {
        searchFingerprintChip.hidden = true;
        searchFingerprintChip.textContent = '';
        searchFingerprintChip.style.removeProperty('--search-fingerprint-color');
        searchInput.placeholder = 'Type in your query or Pick a date...';
        return;
    }

    const selectedUser = user || generateRecentUsers().find(recent => recent.fingerprint === fingerprint);
    const name = selectedUser ? selectedUser.name : searchInput.dataset.fromName || 'Selected user';
    const avatar = selectedUser && (selectedUser.avatar || defaultAvatarAPI + escapeHtml(name));
    const color = avatar ? generate_user_color(avatar) : 'var(--accent-primary)';
    searchInput.dataset.fromName = name;
    searchFingerprintChip.textContent = `@${name} ×`;
    searchFingerprintChip.style.setProperty('--search-fingerprint-color', color);
    searchFingerprintChip.hidden = false;
    searchFingerprintChip.title = 'Click to remove user filter';
    searchInput.placeholder = 'Search from this user...';
}

function showSearchFingerprintList() {
    const container = document.getElementById('searchRecentUserList');
    const body = document.getElementById('searchRecentUserListBody');
    const users = generateRecentUsers();
    body.innerHTML = users.length
        ? renderRecentUserItems(users)
        : '<p class="empty-state">No recent users found</p>';
    container.style.display = 'block';
    requestAnimationFrame(() => container.classList.add('active'));

    body.querySelectorAll('.recent-user-list-item').forEach(item => {
        item.addEventListener('click', () => {
            const user = users.find(recent => recent.fingerprint === item.dataset.userFingerprint);
            if (!user) return;

            searchInput.dataset.fromFingerprint = user.fingerprint;
            updateSearchFingerprintChip(user);
            updateSearchControls();
            closeSearchFingerprintList();
            //searchInput.focus();
        });
    });
}

function closeSearchFingerprintList() {
    const container = document.getElementById('searchRecentUserList');
    if (!container) return;
    container.classList.remove('active');
    setTimeout(() => {
        if (!container.classList.contains('active')) container.style.display = 'none';
    }, 250);
}

function closeMentionList() {
    const container = document.getElementById('mentionList');
    if (!container) return;

    // ? If not active, just hide immediately
    if (!container.classList.contains('active')) {
        container.style.display = 'none';
        return;
    }

    // ? Remove active to trigger CSS transition out
    container.classList.remove('active');
    // ? Wait until the opacity has reached 0
    setTimeout(() => container.style.display = 'none', 250);
}

function generateRecentUsers() {
    if (cachedRecentUsers !== null) return cachedRecentUsers;

    let reversedMessages;
    try {
        reversedMessages = messages.toReversed();
    } catch (e) {
        reversedMessages = [...messages];
        reversedMessages.reverse();
    }
    
    // ! Filter out blocked users by fingerprint
    const filteredMessages = reversedMessages.filter(msg => !isUserBlocked(msg.fingerprint));
    
    cachedRecentUsers = [
        ...new Map(
            [
                ...new Map(
                    filteredMessages.map(msg => [
                        msg.sender.sid, { ...msg.sender, fingerprint: msg.fingerprint }
                    ])
                ).values()
            ].map(recent => [
                recent.avatar === '' ? recent.sid : recent.avatar, recent
            ])
        ).values()
    ];
    return cachedRecentUsers;
}

// ! ============================================
// ! Modals
// ! ============================================

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    setTimeout(() => {
        hideMoreDebugMenu(true);
        hideMoreMenu(true);
        hideContextMenu(true);
        hideReactionPicker(true);
    }, 300);

    messageInput.blur();
    messageInputBlurred = true;
    
    if (modalId === 'pinnedModal') {
        renderPinnedMessages();
    } else if (modalId === 'onlineModal') {
        renderOnlineUsers();
    } else if (modalId === 'debugModal') {
        debugLogOpen = true;
        debugLog.render();
    } else if (modalId === 'blockedModal') {
        renderBlockedUsers();
    }
    anyModalOpen = true;
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    anyModalOpen = false;
    
    if (modalId == 'pinnedModal') {
        setTimeout(() => {
            releaseMessageMedia(pinnedList);
            pinnedList.innerHTML = `<p class="empty-state">No pinned messages</p>`;
        }, 150);
    
    } else if (modalId == 'searchModal') {
        searchState = null;
        setTimeout(() => {
            releaseMessageMedia(searchList);
            searchList.innerHTML = `<p class="empty-state">Search results will be shown here</p>`;

            searchInput.value = '';
            searchInput.dispatchEvent(new Event('input'));
        }, 150);
    
    } else if (modalId == 'debugModal') {
        debugLogOpen = false;
    }
}


function renderPinnedMessages() {
    if (pinnedMessages.length === 0) {
        releaseMessageMedia(pinnedList);
        pinnedList.innerHTML = '<p class="empty-state">No pinned messages</p>';
        return;
    }

    releaseMessageMedia(pinnedList);
    pinnedList.innerHTML = pinnedMessages.map(msg => {
        const isOwn = msg.fingerprint === currentFingerPrint;
        const userBlocked = isUserBlocked(msg.fingerprint);

        return (userBlocked ? '' : `
            <button class="pinned-btn ${isOwn ? 'own' : ''} icon-btn" data-id="${msg.id}">📍</button>`) + `
            ${userBlocked ? addSystemNotification({ text: "Message From Blocked User", returnDiv: true }) : createMessageHTML(msg, false, false)}
        `;
    }).join('');

    attachMessageTargetClick(pinnedList);
    
    document.querySelectorAll('.pinned-btn').forEach(el => {
        el.onclick = () => unpinMessage(el.dataset.id);
    });

    setTimeout(() => {
        pinnedList.scrollTop = pinnedList.scrollHeight;
    }, 0);
}

function renderOnlineUsers() {
    const container = document.getElementById('onlineList');
    
    if (onlineUsers.length === 0) {
        container.innerHTML = '<p class="empty-state">Refreshing online users...</p>';
        return;
    }

    const onlineUsersFiltered = onlineUsers.filter(user => !isUserBlocked(user.fingerprint));
    if (onlineUsersFiltered.length === 0) {
        container.innerHTML = '<p class="empty-state">No one is online...</p>';
        return;
    }

    container.innerHTML = onlineUsersFiltered.map(user => `
        <div class="single-shine user-item" data-user='${JSON.stringify(user)}'>
            <img src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                 alt="${escapeHtml(user.name)}"
                 style="border: 2px solid ${generate_user_color(user.avatar || defaultAvatarAPI + escapeHtml(user.name))};"
                 class="user-avatar">
            <div class="user-details">
                <div class="user-name">${user.device_type ? renderDeviceType(user.device_type) : ''} ${escapeHtml(user.name)}</div>
                <div class="user-status" id="${user.name} status">No video playing</div>
            </div>
            <div class="online-indicator"></div>
        </div>
    `).join('');

    document.querySelectorAll('.user-item').forEach(el => {
        el.onclick = () => showUserProfile(JSON.parse(el.dataset.user));
    });
}

function renderOnlineVoiceUsers() {
    const container = document.getElementById('voiceChatBody');
    syncRemoteVoiceUserAssignments();
    
    const onlineVoiceUsersFiltered = onlineVoiceUsers.filter(user => !isUserBlocked(user.fingerprint));
    if (onlineVoiceUsersFiltered.length === 0) {
        container.innerHTML = '<p class="empty-state">Voice chat is empty...</p>';
        return;
    }

    container.innerHTML = onlineVoiceUsersFiltered.map(user => {
        const isTalking = voiceTalkingUsers.has(getVoiceUserKey(user));
        const avatarBorder = isTalking
            ? `2px solid ${generate_user_color(user.avatar || defaultAvatarAPI + escapeHtml(user.name))}`
            : 'none';

        return `
        <div class="single-shine user-item" data-user='${JSON.stringify(user)}'>
            <img src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                 alt="${escapeHtml(user.name)}"
                 style="border: ${avatarBorder};"
                 class="user-avatar">
            <div class="user-details">
                <div class="user-name">${escapeHtml(user.name)}${isTalking ? '<span class="voice-speaking-indicator" aria-label="Talking"></span>' : ''}</div>
            </div>
            <div class="online-indicator"></div>
        </div>
    `;
    }).join('');

    document.querySelectorAll('.user-item').forEach(el => {
        el.onclick = () => showUserProfile(JSON.parse(el.dataset.user));
    });
}

function renderBlockedUsers() {
    const container = document.getElementById('blockedList');
    
    let blockedUsers = blockedUsersList();

    if (blockedUsers.length === 0) {
        container.innerHTML = '<p class="empty-state">No one is Blocked</p>';
        return;
    }
    
    container.innerHTML = blockedUsers.map(user => `
        <div class="single-shine user-item" data-user='${JSON.stringify(user)}'>
            <img src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                 alt="${escapeHtml(user.name)}"
                 style="border: 2px solid ${generate_user_color(user.avatar || defaultAvatarAPI + escapeHtml(user.name))};"
                 class="user-avatar">
            <div class="user-details">
                <div class="user-name">${user.device_type ? renderDeviceType(user.device_type) : ''} ${escapeHtml(user.name)}</div>
            </div>
            <div class="${onlineUsers.some(u => u.sid === user.sid) || onlineUsers.some(u => u.avatar === user.avatar && u.name === user.name) ? 'online' : 'offline'}-indicator"></div>
        </div>
    `).join('');

    document.querySelectorAll('.user-item').forEach(el => {
        el.onclick = () => showUserProfile(JSON.parse(el.dataset.user));
    });
}

function renderSeenUsers(seenBy) {
    const container = document.getElementById('seenList');
    
    if (!seenBy || seenBy.length === 0) {
        container.innerHTML = '<p class="empty-state">No one has seen this message</p>';
        return;
    }
    
    // ! For now, assume seenBy contains user objects. If not, we'll need to adjust
    container.innerHTML = seenBy.map(user => {
        // ? If user is just a string (fingerprint), try to find in online users
        if (typeof user === 'string') {
            const onlineUser = onlineUsers.find(u => u.fingerprint === user || u.sid === user) || generateRecentUsers().find(u => u.fingerprint === user || u.sid === user);
            if (onlineUser) {
                user = onlineUser;
            } else {
                // ? Fallback for unknown users
                return `
                    <div class="single-shine user-item" data-user="unknown">
                        <img src="${defaultAvatarAPI + "offline"}?sid=${socket.id}&room=${currentRoom}"
                             alt="Unknown User" 
                             class="user-avatar">
                        <div class="user-details">
                            <div class="user-name">Unknown User</div>
                            <div class="user-status">Seen</div>
                        </div>
                    </div>
                `;
            }
        }
        
        return `
            <div class="single-shine user-item" data-user='${JSON.stringify(user)}'>
                <img src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                     alt="${escapeHtml(user.name)}"
                     style="border: 2px solid ${generate_user_color(user.avatar || defaultAvatarAPI + escapeHtml(user.name))};"
                     class="user-avatar">
                <div class="seen-user-details">
                    <div class="user-name">${user.device_type ? renderDeviceType(user.device_type) : ''} ${escapeHtml(user.name)}</div>
                    <div class="${onlineUsers.some(u => u.sid === user.sid) || onlineUsers.some(u => u.avatar === user.avatar && u.name === user.name) ? 'online' : 'offline'}-indicator"></div>
                </div>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.user-item').forEach(el => {
        el.onclick = () => showUserProfile(el.dataset.user === 'unknown' ? el.dataset.user : JSON.parse(el.dataset.user));
    });
}

function showRoomProfile() {
    const statusText = `${onlineUsers.length <= 0 ? 'No' : onlineUsers.length} User${onlineUsers.length == 1 ? '' : 's'} Online`;
    const statusClass = `${onlineUsers.length <= 0 ? 'offline' : 'online'}`;
    
    const container = document.getElementById('roomProfileView');
    const roomAvatarUrl = avatarUrl || defaultAvatarAPI + escapeHtml(currentRoom);

    const recentUsers = generateRecentUsers().map(user => {
        const onlineUser = onlineUsers.find(online => online.fingerprint === user.fingerprint);
        return onlineUser ? { ...user, device_type: onlineUser.device_type } : user;
    });

    const fullDate = new Date(createdAt).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    container.innerHTML = `
        <img src="${roomAvatarUrl}?sid=${socket.id}&room=${currentRoom}"
             alt="${escapeHtml(currentRoom)}" id="roomProfileImg"
             style="border: 3px solid ${generate_user_color(roomAvatarUrl)};"
             class="profile-avatar-large">
        <div class="profile-name">${escapeHtml(currentRoom)}</div>
        <div class="single-shine profile-status ${statusClass}">
            <span class="profile-status-dot"></span>
            <span>${statusText}</span>
        </div>
        <br>
        <div class="profile-options">
            <div class="single-shine profile-options-item" data-action="debug-log">🪲 Debug Log</div>
            <div class="single-shine profile-options-item" data-action="set-room-avatar">📸 Set Avatar</div>
        </div>
        <br>
        <div class="single-shine profile-status" style="cursor: auto; user-select: text;">
            <span>Date Created: ${fullDate}</span>
        </div>
        <br>
        <br>
        <div class="mention-list-header">
            <span>Recent Users</span>
        </div>
    ` + (recentUsers.length > 0 ? recentUsers.map(user => `
        <div class="single-shine user-item" data-user='${JSON.stringify(user)}'>
            <img src="${user.avatar || defaultAvatarAPI + escapeHtml(user.name)}?sid=${socket.id}&room=${currentRoom}" 
                 alt="${escapeHtml(user.name)}"
                 style="border: 2px solid ${generate_user_color(user.avatar || defaultAvatarAPI + escapeHtml(user.name))};"
                 class="user-avatar">
            <div class="room-user-details">
                <div class="user-name">${user.device_type ? renderDeviceType(user.device_type) : ''} ${escapeHtml(user.name)}</div>
                <div class="${onlineUsers.some(u => u.sid === user.sid) || onlineUsers.some(u => u.avatar === user.avatar && u.name === user.name) ? 'online' : 'offline'}-indicator"></div>
            </div>
        </div>
    `).join('') : '<p class="empty-state">No users found</p>');

    document.querySelectorAll('.user-item').forEach(el => {
        el.onclick = () => showUserProfile(JSON.parse(el.dataset.user));
    });

    document.querySelector('.profile-status').addEventListener('click', () => openModal('onlineModal'));
    document.getElementById('roomProfileImg').addEventListener('click', () => showMedia(withMediaAccessParams(roomAvatarUrl), 'image', ''));

    document.querySelectorAll('.profile-options-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // ? Prevent click-outside handler from firing
            handleProfileOptionsAction(item.dataset.action);
        });
    });
    
    container.scrollTop = 0;
    openModal('roomProfileModal');
}

function showOwnProfile() {
    showUserProfile(currentUser);
}

function showUserProfile(user) {
    //closeModal('onlineModal');
    let ownOverride = false;
    
    if (user === 'unknown')
        return showToast("This user is unknown");
    
    let isOnline = onlineUsers.some(u => u.sid === user.sid) || onlineUsers.some(u => u.fingerprint === user.fingerprint);

    if (user.fingerprint === currentFingerPrint) {
        ownOverride = true;
        isOnline = true;
    }

    const statusText = isOnline ? 'Online' : 'Offline';
    const statusClass = isOnline ? 'online' : 'offline';
    
    const container = document.getElementById('profileView');
    const userAvatarUrl = user.avatar || defaultAvatarAPI + escapeHtml(user.name);

    const userBlocked = ownOverride ? false : isUserBlocked(user.fingerprint);

    const options = ownOverride ? `
    <div class="single-shine profile-options-item" data-extra-data='' data-action="set-own-name">🧬 Change Name</div>
    <div class="single-shine profile-options-item" data-extra-data='' data-action="set-own-avatar">📸 Set Avatar</div>` 
    : `
    <div class="single-shine profile-options-item" data-extra-data='${JSON.stringify(user)}' data-action="${userBlocked ? 'unblock-user' : 'block-user'}">${userBlocked ? '❤️‍🩹 Unblock User' : '💔 Block User'}</div>`;

    container.innerHTML = `
        <img src="${userAvatarUrl}?sid=${socket.id}&room=${currentRoom}" 
             alt="${escapeHtml(user.name)}" 
             ${ownOverride ? 'id="ownOverrideAvatar"' : ''}
             style="border: 3px solid ${generate_user_color(userAvatarUrl)};"
             class="profile-avatar-large user-avatar-img">
        <div class="profile-name" ${ownOverride ? 'id="ownOverrideName"' : ''}>${escapeHtml(user.name)}</div>
        <div class="single-shine profile-status ${statusClass}" style="cursor: auto;">
            <span class="profile-status-dot"></span>
            ${statusText}
        </div>
        <div class="profile-options">
            ${options}
        </div>
    `;
    document.getElementById('profileViewH3').textContent = ownOverride ? "Your Profile" : "User Profile";
    document.querySelector('.user-avatar-img').addEventListener('click', () => showMedia(withMediaAccessParams(userAvatarUrl), 'image', ''));
    
    document.querySelectorAll('.profile-options-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // ? Prevent click-outside handler from firing
            handleProfileOptionsAction(item.dataset.action, item.dataset.extraData);
        });
    });

    openModal('profileModal');
}

function handleProfileOptionsAction(action, extraData=null) {
    switch (action) {
        case 'debug-log':
            openModal('debugModal');
            break;
        
        case 'set-room-avatar':
            document.getElementById('roomAvatarFileInput').click();
            break;
        
        case 'set-own-name':
            changeNameRequest();
            break;
        
        case 'set-own-avatar':
            document.getElementById('ownAvatarFileInput').click();
            break;
        
        case 'block-user':
            if (confirm('Are you sure you want to block this user?')) {
                blockUser(JSON.parse(extraData));
            }
            break;
        
        case 'unblock-user':
            unblockUser(JSON.parse(extraData));
            break;
    }
}

function changeNameRequest() {
    const newName = prompt('Enter your new name:', currentUser.name);
    if (newName !== null && newName.trim() !== '' && newName.trim() !== currentUser.name) {
        setCookie('userName', newName);
        currentUser.name = newName;
        notifyUserUpdateMessage();

        // ! Updating elements here
        const ownOverrideName = document.getElementById('ownOverrideName');
        if (ownOverrideName) {
            ownOverrideName.textContent = escapeHtml(currentUser.name);
        }
        socket.disconnect();
        socket.connect();
    }
}

function isUserBlocked(fingerprint) {
    if (cachedBlockedFingerprints === null) blockedUsersList();
    return cachedBlockedFingerprints.has(fingerprint);
}

function invalidateBlockedCache() {
    cachedBlockedList = null;
    cachedBlockedFingerprints = null;
    cachedRecentUsers = null;
}

window.addEventListener('storage', event => {
    if (event.key === 'blockedUsers' || event.key === null) {
        invalidateBlockedCache();
    }
});

function blockUser(user) {
    const blockedUsers = [...blockedUsersList()];
    
    // ! Add user if not already blocked
    if (!blockedUsers.some(u => u.fingerprint === user.fingerprint)) {
        blockedUsers.push(user);
        setCookie('blockedUsers', JSON.stringify(blockedUsers));
        invalidateBlockedCache();

        showToast(`${user.name} Blocked!`);
    } else {
        showToast(`${user.name} is already Blocked!`);
    }
    
    showUserProfile(user);
    const blockedModal = document.getElementById('blockedModal');

    if (blockedModal.classList.contains('active')) {
        renderBlockedUsers();
    }
    renderMessages();
}

function unblockUser(user) {
    const blockedUsers = blockedUsersList();
    
    // ! Remove user if not already unblocked
    if (blockedUsers.some(u => u.fingerprint === user.fingerprint)) {
        const updatedBlockedUsers = blockedUsers.filter(u => u.fingerprint !== user.fingerprint);
        setCookie('blockedUsers', JSON.stringify(updatedBlockedUsers));
        invalidateBlockedCache();

        showToast(`${user.name} Unblocked!`);
    } else {
        showToast(`${user.name} is already Unblocked!`);
    }
    
    showUserProfile(user);
    const blockedModal = document.getElementById('blockedModal');

    if (blockedModal.classList.contains('active')) {
        renderBlockedUsers();
    }
    renderMessages();
}

function blockedUsersList() {
    if (cachedBlockedList === null) {
        const raw = getCookie('blockedUsers');
        cachedBlockedList = raw ? JSON.parse(raw) : [];
        cachedBlockedFingerprints = new Set(cachedBlockedList.map(user => user.fingerprint));
    }
    return cachedBlockedList;
}

document.getElementById('roomAvatarFileInput').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const avatarIdent = generateHash(32);
    const formData = new FormData();
    formData.append('avatar', file);

    fetch(`/upload-avatar/${avatarIdent}`, { method: 'POST', body: formData })
        .then(response => {
            if (response && response.status === 200) {
                socket.emit('set_room_avatar', {
                    room: currentRoom,
                    fingerprint: currentFingerPrint,
                    avatar: `${window.location.origin}/avatars/${avatarIdent}`
                });
            }
        })
        .catch(err => {
            showToast(`Error uploading avatar: ${err}`)
        });
});

document.getElementById('ownAvatarFileInput').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const avatarIdent = generateHash(32);
    const formData = new FormData();
    formData.append('avatar', file);

    fetch(`/upload-avatar/${avatarIdent}`, { method: 'POST', body: formData })
        .then(response => {
            if (response && response.status === 200) {
                const avatarUrl = `${window.location.origin}/avatars/${avatarIdent}`;
                setCookie('avatarUrl', avatarUrl);
                currentUser.avatar = avatarUrl;
                socket.disconnect();
                socket.connect();
                // ownAvatar.src & ownOverrideAvatar.src will be set in initializeUserData();
            }
        })
        .catch(err => {
            showToast(`Error uploading avatar: ${err}`)
        });
});

function hideMenus(e) {
    if (!contextMenuActive && !reactionPickerActive && !moreMenuActive && !moreDebugMenuActive) return;

    if (e.target.closest('.context-menu-item, .reaction-picker, .reaction-item, .more-menu-item, .more-debug-menu-item')) {
        return;
    }

    if (!e.target.closest('.context-menu, .reaction-picker')) {
        hideContextMenu();
        hideMoreDebugMenu();
        hideMoreMenu();
        hideReactionPicker();
    }
}

// ! ============================================
// ! More Debug Menu
// ! ============================================

function showMoreDebugMenu(x, y) {
    const menu = document.getElementById('moreDebugMenu');
    
    moreDebugMenuActive = true;
    // ? Start protection timer - moreMenu cannot close for 250ms
    moreDebugMenuProtectionActive = true;
    setTimeout(() => {
        moreDebugMenuProtectionActive = false;
    }, 250);

    liquidAssDisabled = getCookie('liquidAssDisabled') === '1' ? true : false;
    mutationObserversDisabled = getCookie('mutationObserversDisabled') === '1' ? true : false;
    prettyEmojisDisabled = getCookie('prettyEmojisDisabled') === '1' ? true : false;
    animationsDisabled = getCookie('animationsDisabled') === '1' ? true : false;
    greyColorsEnabled = getCookie('greyColorsEnabled') === '1' ? true : false;

    // ? Show/hide options based on state
    menu.querySelector('[data-action="disable-liquid-ass"]').style.display = liquidAssDisabled ? 'none' : 'block';
    menu.querySelector('[data-action="disable-mutation-observers"]').style.display = mutationObserversDisabled ? 'none' : 'block';
    menu.querySelector('[data-action="disable-pretty-emojis"]').style.display = prettyEmojisDisabled ? 'none' : 'block';
    menu.querySelector('[data-action="disable-animations"]').style.display = animationsDisabled ? 'none' : 'block';
    menu.querySelector('[data-action="disable-grey-colors"]').style.display = greyColorsEnabled ? 'block' : 'none';
    
    menu.querySelector('[data-action="enable-liquid-ass"]').style.display = liquidAssDisabled ? 'block' : 'none';
    menu.querySelector('[data-action="enable-mutation-observers"]').style.display = mutationObserversDisabled ? 'block' : 'none';
    menu.querySelector('[data-action="enable-pretty-emojis"]').style.display = prettyEmojisDisabled ? 'block' : 'none';
    menu.querySelector('[data-action="enable-animations"]').style.display = animationsDisabled ? 'block' : 'none';
    menu.querySelector('[data-action="enable-grey-colors"]').style.display = greyColorsEnabled ? 'none' : 'block';

    // # Position menu
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    // ? Use CSS class toggle so transitions can animate both in and out
    menu.classList.add('active');
    
    // ? Ensure menu stays on screen
    setTimeout(() => {
        const rect = menu.getBoundingClientRect();

        const padding = 5;
        let left = x + padding;
        let top = y + padding;

        if (left + rect.width > window.innerWidth) left = x - rect.width - padding;
        if (left < 0) left = padding;

        if (top + rect.height > window.innerHeight) top = y - rect.height - padding;
        if (top < 0) top = padding;

        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
    }, 0);
}

function hideMoreDebugMenu(protectionOverride = false) {
    if (moreDebugMenuProtectionActive && !protectionOverride) return; // ? Don't hide if protection is active
    const menu = document.getElementById('moreDebugMenu');
    menu.classList.remove('active');
    moreDebugMenuActive = false;
}

function handleMoreDebugMenuAction(action, event) {
    switch (action) {
        // ! Disables
        case 'disable-liquid-ass':
            if (confirm('Liquid Ass Effects will be Disabled. Do you want to reload the page to apply?')) {
                setCookie('liquidAssDisabled', 1);
                setCookie('greyColorsEnabled', 1);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'disable-mutation-observers':
            if (confirm('Mutation Observers will be Disabled. Do you want to reload the page to apply?')) {
                setCookie('mutationObserversDisabled', 1);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'disable-pretty-emojis':
            if (confirm('Pretty Emojis will be Disabled. Do you want to reload the page to apply?')) {
                setCookie('prettyEmojisDisabled', 1);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'disable-animations':
            if (confirm('Animations will be Disabled. Do you want to reload the page to apply?')) {
                setCookie('animationsDisabled', 1);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'disable-grey-colors':
            if (confirm('Grey Helper Colors will be Disabled. Do you want to reload the page to apply?')) {
                setCookie('greyColorsEnabled', 0);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        // ! Enables
        case 'enable-liquid-ass':
            if (confirm('Liquid Ass Effects will be Enabled. Do you want to reload the page to apply?')) {
                setCookie('liquidAssDisabled', 0);
                setCookie('greyColorsEnabled', 0);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'enable-mutation-observers':
            if (confirm('Mutation Observers will be Enabled. Do you want to reload the page to apply?')) {
                setCookie('mutationObserversDisabled', 0);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'enable-pretty-emojis':
            if (confirm('Pretty Emojis will be Enabled. Do you want to reload the page to apply?')) {
                setCookie('prettyEmojisDisabled', 0);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'enable-animations':
            if (confirm('Animations will be Enabled. Do you want to reload the page to apply?')) {
                setCookie('animationsDisabled', 0);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        case 'enable-grey-colors':
            if (confirm('Grey Helper Colors will be Enabled. Do you want to reload the page to apply?')) {
                setCookie('greyColorsEnabled', 1);
                setWindowLocation(window.parent.location.href);
            }
            break;
        
        // ! Caches
        case 'clear-dynamic-cache':
            if (confirm("The app's cached pages will be reset. Continue?")) {
                postMessageToSW({type: "CLEAR_DYNAMIC_CACHE"});
            }
            break;
        
        case 'clear-static-cache':
            if (confirm("All of your downloaded files will be REMOVED. This might free some storage, are you sure you want to continue?")) {
                postMessageToSW({type: "CLEAR_STATIC_CACHE"});
            }
            break;
    }
    
    hideMoreDebugMenu();
    hideMoreMenu();
}

// ! ============================================
// ! More Menu
// ! ============================================

function showMoreMenu(x, y) {
    const menu = document.getElementById('moreMenu');

    moreMenuActive = true;
    // ? Start protection timer - moreMenu cannot close for 250ms
    moreMenuProtectionActive = true;
    setTimeout(() => {
        moreMenuProtectionActive = false;
    }, 250);
    
    // ? Show/hide options based on state
    menu.querySelector('[data-action="video-mode"]').style.display = window.self === window.top ? 'block' : 'none';
    menu.querySelector('[data-action="chat-mode"]').style.display = window.self !== window.top ? 'block' : 'none';

    isNotificationsEnabled(function(isEnabled) {
        menu.querySelector('[data-action="enable-notifications"]').style.display = isEnabled ? 'none' : 'block';
        menu.querySelector('[data-action="disable-notifications"]').style.display = isEnabled ? 'block' : 'none';
    });

    // # Position menu
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    // ? Use CSS class toggle so transitions can animate both in and out
    menu.classList.add('active');
    
    // ? Ensure menu stays on screen
    setTimeout(() => {
        const rect = menu.getBoundingClientRect();

        const padding = 5;
        let left = x + padding;
        let top = y + padding;

        if (left + rect.width > window.innerWidth) left = x - rect.width - padding;
        if (left < 0) left = padding;

        if (top + rect.height > window.innerHeight) top = y - rect.height - padding;
        if (top < 0) top = padding;

        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
    }, 0);
}

function hideMoreMenu(protectionOverride = false) {
    if (moreMenuProtectionActive && !protectionOverride) return; // ? Don't hide if protection is active
    const menu = document.getElementById('moreMenu');
    menu.classList.remove('active');
    moreMenuActive = false;
}

function handleMoreMenuAction(action, event) {
    switch (action) {
        case 'enable-notifications':
            subscribeToNotifications();
            break;
        
        case 'disable-notifications':
            unsubscribeFromNotifications();
            break;
        
        case 'search':
            openSearchModal();
            break;
        
        case 'voice-chat':
            openModal('voiceChatModal');
            break;
        
        case 'switch-room':
            setWindowLocation(window.location.origin);
            break;
        
        case 'video-mode':
            setWindowLocation(`${window.location.origin}/room/${encodeURIComponent(currentRoom)}`);
            break;
        
        case 'chat-mode':
            setWindowLocation(`${window.location.origin}/room/${encodeURIComponent(currentRoom)}/chat`);
            break;
        
        case 'share-room':
            shareRoomLink();
            break;
        
        case 'app-theme':
            setWindowLocation(`${window.location.origin}/theme`);
            break;
        
        case 'blocked-users':
            openModal('blockedModal');
            break;
        
        case 'settings':
            showMoreDebugMenu(event.clientX, event.clientY);
            return; // ? Return early so more menu stays open
    }
    
    hideMoreMenu();
    hideMoreDebugMenu(true);
}

function shareRoomLink() {
    if (navigator.share) {
        navigator.share({
            title: `WatChat - ${currentRoom}`,
            text: `Join us at WatChat to chat & watch movies in ${currentRoom} room!`,
            url: window.parent.location.href
        }).catch(debugLog.error);
    } else {
        navigator.clipboard.writeText(window.parent.location.href)
            .then(() => showToast('Room Link copied to clipboard!'))
            .catch(() => showToast('Could not copy Room Link.'));
    }
}

// ! ============================================
// ! Context Menu
// ! ============================================

function showContextMenu(x, y, messageId, messageFingerprint, selectedLink=null) {
    const menu = document.getElementById('contextMenu');
    const isOwnMessage = messageFingerprint === currentFingerPrint;
    const message = messages.find(m => m.id === messageId);
    const isPinned = pinnedMessages.some(m => m.id === messageId);
    const isMedia = !!(message && message.media_url && String(message.media_url).trim() !== '');
    const isImgOrGif = !!(message && (message.type == "image" || message.type == "gif"));
    
    contextMenuActive = true;
    contextMenuMessage = messageId;
    
    // ? Start protection timer - contextMenu cannot close for 250ms
    contextMenuProtectionActive = true;
    setTimeout(() => {
        contextMenuProtectionActive = false;
    }, 250);

    // ? Update pin/unpin item
    const pinItem = menu.querySelector('[data-action="pin"], [data-action="unpin"]');
    if (isPinned) {
        pinItem.textContent = '📍 Unpin';
        pinItem.dataset.action = 'unpin';
    } else {
        pinItem.textContent = '📌 Pin';
        pinItem.dataset.action = 'pin';
    }

    // ? If the context menu has called with a selected link, store the link into the button's dataset
    if (selectedLink)
        menu.querySelector('[data-action="selectedlink"]').dataset.link = selectedLink;
    
    // ? Show/hide options based on ownership and message state
    menu.querySelector('[data-action="postlink"]').style.display = !selectedLink ? 'block' : 'none';
    menu.querySelector('[data-action="selectedlink"]').style.display = selectedLink ? 'block' : 'none';
    menu.querySelector('[data-action="download"]').style.display = isMedia ? 'block' : 'none';
    menu.querySelector('[data-action="save"]').style.display = isImgOrGif ? 'block' : 'none';
    menu.querySelector('[data-action="edit"]').style.display = isOwnMessage ? 'block' : 'none';
    menu.querySelector('[data-action="delete"]').style.display = isOwnMessage ? 'block' : 'none';
    menu.querySelector('[data-action="seen"]').style.display = (message && message.seen_by && message.seen_by.length > 0) ? 'block' : 'none';
    
    // # Position menu
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    // ? Use CSS class toggle so transitions can animate both in and out
    menu.classList.add('active');
    
    // ? Ensure menu stays on screen
    setTimeout(() => {
        const rect = menu.getBoundingClientRect();

        const padding = 5;
        let left = x + padding;
        let top = y + padding;

        if (left + rect.width > window.innerWidth) left = x - rect.width - padding;
        if (left < 0) left = padding;

        if (top + rect.height > window.innerHeight) top = y - rect.height - padding;
        if (top < 0) top = padding;

        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
    }, 0);
}

function hideContextMenu(protectionOverride = false) {
    if (contextMenuProtectionActive && !protectionOverride) return; // ? Don't hide if protection is active
    const menu = document.getElementById('contextMenu');
    menu.classList.remove('active');
    // keep reference but clear the context
    contextMenuMessage = null;
    contextMenuActive = false;
}

function handleContextMenuAction(item, action, event) {
    if (!contextMenuMessage) return;
    
    const message = messages.find(m => m.id === contextMenuMessage);
    
    switch (action) {
        case 'reply':
            replyToMessage(contextMenuMessage);
            break;
        
        case 'copy':
            if (message) {
                copyText(message.content);
            }
            break;
        
        case 'postlink':
            if (message) {
                copyText(`${location.origin}/room/${currentRoom}/chat/${message.id}`, "Message link copied to clipboard");
            }
            break;
        
        case 'selectedlink':
            if (message) {
                copyText(item.dataset.link, "Selected link copied to clipboard");
            }
            break;
        
        case 'pin':
            pinMessage(contextMenuMessage);
            break;
        
        case 'unpin':
            unpinMessage(contextMenuMessage);
            break;
        
        case 'react':
            // ! Get context menu position to show reaction picker nearby
            const menu = document.getElementById('contextMenu');
            const menuRect = menu.getBoundingClientRect();
            const x = event ? event.clientX : menuRect.left + menuRect.width / 2;
            const y = event ? event.clientY : menuRect.top - 50; // ? Position above menu
            // ? Prevent event from bubbling to click-outside handler
            if (event) {
                event.stopPropagation();
                event.preventDefault();
            }
            showReactionPicker(x, y, contextMenuMessage);
            // # Don't hide context menu immediately, let user pick reaction
            return; // ? Return early so context menu stays open
        
        case 'download':
            downloadMessageMedia(message.media_url);
            break;
        
        case 'save':
            updateRecentMedia(message)
            showToast("Saved to ®️ecent!");
            break;
        
        case 'edit':
            if (message) editMessage(contextMenuMessage, message.content);
            break;
        
        case 'delete':
            deleteMessage(contextMenuMessage);
            break;
        
        case 'seen':
            if (message && message.seen_by && message.seen_by.length > 0) {
                renderSeenUsers(message.seen_by);
                openModal('seenModal');
            }
            break;
    }
    
    hideContextMenu();
}

function copyText(text, copied_toast="Copied to clipboard") {
    if (!isPhone) showToast(copied_toast);
    
    if (navigator.clipboard?.writeText) {
        return navigator.clipboard.writeText(text);
    }

    // ! Fallback for Android
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
        document.execCommand('copy');
    } finally {
        document.body.removeChild(textarea);
    }
}

// ! ============================================
// ! Reaction Picker
// ! ============================================

function showReactionPicker(x, y, messageId) {
    const picker = document.getElementById('reactionPicker');
    if (!picker) return;
    
    picker.dataset.messageId = messageId;
    
    reactionPickerActive = true;

    // ? Start protection timer - reactionPicker cannot close for 250ms
    reactionPickerProtectionActive = true;
    setTimeout(() => {
        reactionPickerProtectionActive = false;
    }, 250);

    // ? Position picker
    picker.style.left = x + 'px';
    picker.style.top = y + 'px';
    // ? Show via class so CSS transitions handle enter/exit
    picker.classList.add('active');
    picker.style.left = x + 'px';
    picker.style.top = y + 'px';
    
    // ? Ensure picker stays on screen
    setTimeout(() => {
        const rect = picker.getBoundingClientRect();

        const padding = 5;
        let left = x + padding;
        let top = y + padding;

        if (left + rect.width > window.innerWidth) left = x - rect.width - padding;
        if (left < 0) left = padding;

        if (top + rect.height > window.innerHeight) top = y - rect.height - padding;
        if (top < 0) top = padding;

        picker.style.left = left + 'px';
        picker.style.top = top + 'px';
    }, 0);
}

function expandReactionPicker(x, y, messageId) {
    const expandedPicker = document.getElementById('reactionPickerExpanded');
    if (!expandedPicker) return;
    
    expandedPicker.dataset.messageId = messageId;
    
    // # Position picker
    expandedPicker.style.left = x + 'px';
    expandedPicker.style.top = y + 'px';
    expandedPicker.classList.add('active');
    expandedPicker.style.left = x + 'px';
    expandedPicker.style.top = y + 'px';

    // ? Focus reactionInput
    if (!isPhone) reactionInput.focus();
    
    // ? Ensure picker stays on screen
    setTimeout(() => {
        expandedPicker.scrollTop = 0;
        const rect = expandedPicker.getBoundingClientRect();
        let adjustedX = x;
        let adjustedY = y;
        
        if (rect.right > window.innerWidth) {
            adjustedX = window.innerWidth - rect.width - 10;
        }
        if (rect.left < 0) {
            adjustedX = 10;
        }
        if (rect.bottom > window.innerHeight) {
            adjustedY = window.innerHeight - rect.height - 10;
        }
        if (rect.top < 0) {
            adjustedY = 10;
        }
        
        expandedPicker.style.left = adjustedX + 'px';
        expandedPicker.style.top = adjustedY + 'px';
    }, 0);
}

function hideReactionPicker(protectionOverride = false) {
    if (!reactionPickerActive) return;
    if (reactionPickerProtectionActive && !protectionOverride) return;

    const picker = document.getElementById('reactionPicker');
    const expanded = document.getElementById('reactionPickerExpanded');

    if (picker) picker.classList.remove('active');
    if (expanded) expanded.classList.remove('active');
    reactionPickerActive = false;

    if (reactionInput.value) {
        reactionInput.value = '';
        reactionInput.dispatchEvent(new Event('input'));
    }
}

// ! ============================================
// ! Voice Chat
// ! ============================================

function waitForVoiceIceGathering(peerConnection) {
    if (peerConnection.iceGatheringState === 'complete') {
        return Promise.resolve();
    }

    return new Promise(resolve => {
        let completed = false;
        const finish = () => {
            if (completed) return;
            completed = true;
            clearTimeout(timeout);
            peerConnection.removeEventListener('icegatheringstatechange', onStateChange);
            resolve();
        };
        const onStateChange = () => {
            if (peerConnection.iceGatheringState === 'complete') finish();
        };
        const timeout = setTimeout(finish, 10000);
        peerConnection.addEventListener('icegatheringstatechange', onStateChange);
    });
}

function requestVoiceMediaSession() {
    return new Promise((resolve, reject) => {
        socket.emit('voice_mediamtx_session', { room: currentRoom }, response => {
            if (!response || !response.ok) {
                reject(new Error((response && response.message) || 'Voice relay rejected the connection.'));
                return;
            }
            resolve(response);
        });
    });
}

function mediaAuthorization(media) {
    return `Basic ${btoa(`${media.username}:${media.password}`)}`;
}

async function createMediaMtxSession(media, { tracks = [], receiveKinds = [], onTrack } = {}) {
    const peerConnection = new RTCPeerConnection({ iceServers: [], bundlePolicy: 'max-bundle' });
    for (const track of tracks) {
        const transceiver = peerConnection.addTransceiver(track, { direction: 'sendonly' });
        if (track.kind === 'audio') {
            try {
                const parameters = transceiver.sender.getParameters();
                if (!parameters.encodings || !parameters.encodings.length) parameters.encodings = [{}];
                parameters.encodings[0].maxBitrate = VOICE_AUDIO_BITRATE;
                await transceiver.sender.setParameters(parameters);
            } catch (error) {
                console.warn('Could not apply the preferred voice audio bitrate; using the browser default.', error);
            }
        }
    }
    for (const kind of receiveKinds) peerConnection.addTransceiver(kind, { direction: 'recvonly' });
    if (onTrack) peerConnection.addEventListener('track', onTrack);

    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    await waitForVoiceIceGathering(peerConnection);
    const response = await fetch(media.endpoint, {
        method: 'POST',
        headers: {
            'Authorization': mediaAuthorization(media),
            'Content-Type': 'application/sdp'
        },
        body: peerConnection.localDescription.sdp
    });

    if (!response.ok) {
        peerConnection.close();
        throw new Error(`Media relay returned ${response.status}.`);
    }

    await peerConnection.setRemoteDescription({ type: 'answer', sdp: await response.text() });
    const location = response.headers.get('location');
    const resource = location
        ? new URL(location, new URL(media.endpoint, window.location.origin)).toString()
        : null;
    return { peerConnection, resource, media };
}

function closeMediaMtxSession(session) {
    if (!session) return;
    session.peerConnection.close();

    if (session.resource) {
        fetch(session.resource, {
            method: 'DELETE',
            headers: { 'Authorization': mediaAuthorization(session.media) }
        }).catch(() => {});
    }
}

function getVoiceUserKey(user) {
    return user && (user.sid || user.fingerprint);
}

function scheduleVoiceUsersRender() {
    if (voiceUsersRenderFrame !== null) return;

    voiceUsersRenderFrame = requestAnimationFrame(() => {
        voiceUsersRenderFrame = null;
        renderOnlineVoiceUsers();
    });
}

function refreshVoiceUserTalkingState(userKey) {
    if (!userKey) return;

    const isTalking = [...voiceActivityMonitors].some(monitor =>
        monitor.userKey === userKey && monitor.isTalking
    );
    const wasTalking = voiceTalkingUsers.has(userKey);

    if (isTalking === wasTalking) return;
    if (isTalking) {
        voiceTalkingUsers.add(userKey);
    } else {
        voiceTalkingUsers.delete(userKey);
    }
    scheduleVoiceUsersRender();
}

function setVoiceActivityMonitorUser(monitor, userKey) {
    if (monitor.userKey === userKey) return;

    const previousUserKey = monitor.userKey;
    monitor.userKey = userKey;
    refreshVoiceUserTalkingState(previousUserKey);
    refreshVoiceUserTalkingState(userKey);
}

function setVoiceActivityMonitorTalking(monitor, isTalking) {
    if (monitor.isTalking === isTalking) return;

    monitor.isTalking = isTalking;
    refreshVoiceUserTalkingState(monitor.userKey);
}

function getVoiceActivityAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!voiceActivityAudioContext || voiceActivityAudioContext.state === 'closed') {
        voiceActivityAudioContext = new AudioContextClass();
    }
    if (voiceActivityAudioContext.state === 'suspended') {
        voiceActivityAudioContext.resume().catch(() => {});
    }
    return voiceActivityAudioContext;
}

function createVoiceActivityMonitor(stream, userKey = null, isLocal = false) {
    const audioContext = getVoiceActivityAudioContext();
    if (!audioContext) return null;

    try {
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.2;
        source.connect(analyser);

        const monitor = {
            analyser,
            data: new Uint8Array(analyser.fftSize),
            frame: null,
            isActive: true,
            isLocal,
            isTalking: false,
            lastSpeechAt: 0,
            source,
            userKey
        };
        voiceActivityMonitors.add(monitor);

        const checkVoiceActivity = () => {
            if (!monitor.isActive) return;

            const now = performance.now();
            let speakingNow = false;

            if (!monitor.isLocal || !voiceChatMuted) {
                monitor.analyser.getByteTimeDomainData(monitor.data);
                let sum = 0;
                for (const value of monitor.data) {
                    const sample = (value - 128) / 128;
                    sum += sample * sample;
                }
                speakingNow = Math.sqrt(sum / monitor.data.length) >= VOICE_ACTIVITY_THRESHOLD;
            }

            if (speakingNow) monitor.lastSpeechAt = now;
            setVoiceActivityMonitorTalking(
                monitor,
                speakingNow || now - monitor.lastSpeechAt < VOICE_ACTIVITY_HOLD_MS
            );
            monitor.frame = requestAnimationFrame(checkVoiceActivity);
        };

        monitor.frame = requestAnimationFrame(checkVoiceActivity);
        return monitor;
    } catch (error) {
        debugLog.warning('Could not monitor voice activity', error);
        return null;
    }
}

function stopVoiceActivityMonitor(monitor) {
    if (!monitor) return;

    monitor.isActive = false;
    if (monitor.frame !== null) cancelAnimationFrame(monitor.frame);
    setVoiceActivityMonitorTalking(monitor, false);
    voiceActivityMonitors.delete(monitor);

    const userKey = monitor.userKey;
    monitor.userKey = null;
    refreshVoiceUserTalkingState(userKey);

    monitor.source.disconnect();
    monitor.analyser.disconnect();
}

function stopVoiceActivityMonitoring() {
    [...voiceActivityMonitors].forEach(stopVoiceActivityMonitor);
    if (voiceTalkingUsers.size) {
        voiceTalkingUsers.clear();
        scheduleVoiceUsersRender();
    }
    if (voiceActivityAudioContext) {
        voiceActivityAudioContext.close().catch(() => {});
        voiceActivityAudioContext = null;
    }
}

function syncRemoteVoiceUserAssignments() {
    remoteVoiceAudio.forEach(audio => {
        const user = onlineVoiceUsers.find(candidate => candidate.sid === audio.sourceSid);
        setVoiceActivityMonitorUser(audio.voiceActivityMonitor, getVoiceUserKey(user));
    });
}

function attachRemoteVoiceTrack(event, sourceSid) {
    if (event.track.kind !== 'audio') return;

    const audio = document.createElement('audio');
    audio.autoplay = true;
    audio.playsInline = true;
    audio.muted = voiceChatDeafened;
    audio.style.display = 'none';
    audio.srcObject = new MediaStream([event.track]);
    audio.sourceSid = sourceSid;
    audio.voiceActivityMonitor = createVoiceActivityMonitor(audio.srcObject, getVoiceUserKey(
        onlineVoiceUsers.find(user => user.sid === sourceSid)
    ));

    remoteVoiceAudio.push(audio);
    syncRemoteVoiceUserAssignments();
    document.body.appendChild(audio);
    audio.play().catch(() => {});
}

function removeVoiceReader(sourceSid) {
    const session = voiceReaderSessions.get(sourceSid);
    if (session) closeMediaMtxSession(session);

    voiceReaderSessions.delete(sourceSid);
    remoteVoiceAudio = remoteVoiceAudio.filter(audio => {
        if (audio.sourceSid !== sourceSid) return true;
        stopVoiceActivityMonitor(audio.voiceActivityMonitor);
        audio.pause();
        audio.srcObject = null;
        audio.remove();
        return false;
    });
}

async function syncVoiceMediaReaders(sessionData = null) {
    if (!inVoiceChat) return;

    const data = sessionData || await requestVoiceMediaSession();
    const sources = new Map((data.sources || []).map(source => [source.sid, source]));
    [...voiceReaderSessions.keys()].forEach(sid => {
        if (!sources.has(sid)) removeVoiceReader(sid);
    });
    
    for (const [sourceSid, source] of sources) {
        if (voiceReaderSessions.has(sourceSid)) continue;
        const reader = await createMediaMtxSession(source.media, {
            receiveKinds: ['audio'],
            onTrack: event => attachRemoteVoiceTrack(event, sourceSid)
        });

        if (!inVoiceChat) {
            closeMediaMtxSession(reader);
            return;
        }
        voiceReaderSessions.set(sourceSid, reader);
    }
}

function joinVoiceChat() {
    if (inVoiceChat || voiceChatJoining) return;

    if (!socket || !socket.connected) {
        showToast('Wait for the chat connection before joining voice.');
        return;
    }
    if (!window.RTCPeerConnection || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('This browser does not support WebRTC voice chat.');
        return;
    }

    // ! Preserve the original presence-first lifecycle. WebRTC starts only after the server adds this user to the room's voice-user list.
    voiceChatJoining = true;
    voiceStateIndicator.classList.add('loading-shine');

    // * Failsafe
    setTimeout(() => voiceStateIndicator.classList.remove('loading-shine'), 5000);
    
    socket.emit('join_room_voice', {
        room: currentRoom,
        name: currentUser.name,
        avatar: currentUser.avatar,
        fingerprint: currentFingerPrint
    });
}

async function startVoiceWebRtc() {
    if (voiceChatStarting || voicePublisherSession || !inVoiceChat) return;
    voiceChatStarting = true;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: VOICE_AUDIO_CONSTRAINTS
        });
        if (!inVoiceChat) {
            stream.getTracks().forEach(track => track.stop());
            return;
        }

        audioStream = stream;
        audioStream.getAudioTracks().forEach(track => {
            track.enabled = !voiceChatMuted;
        });
        createVoiceActivityMonitor(audioStream, socket.id, true);

        const microphoneTrack = audioStream.getAudioTracks()[0];
        if (!microphoneTrack) throw new Error('No microphone track is available.');
        const sessionData = await requestVoiceMediaSession();

        if (!inVoiceChat) return;
        voicePublisherSession = await createMediaMtxSession(sessionData.publish, {
            tracks: [microphoneTrack]
        });

        voicePeerConnection = voicePublisherSession.peerConnection;
        const publisherConnection = voicePeerConnection;
        publisherConnection.addEventListener('connectionstatechange', () => {
            if (voicePeerConnection === publisherConnection && publisherConnection.connectionState === 'failed') {
                handleVoiceWebRtcFailure('Voice connection to the relay failed.');
            }
        });

        socket.emit('voice_mediamtx_ready', { room: currentRoom });
        await syncVoiceMediaReaders(sessionData);
    
    } catch (error) {
        if (inVoiceChat) {
            handleVoiceWebRtcFailure(
                'Microphone access failed.\n' +
                (error && error.message ? error.message : '')
            );
        }
    } finally {
        voiceChatStarting = false;
    }
}

function leaveVoiceChat(forceOverride = false) {
    if (!inVoiceChat && !voiceChatJoining && !forceOverride) return;

    voiceChatJoining = false;
    if (socket && socket.connected) {
        socket.emit('leave_room_voice', {
            room: currentRoom,
            name: currentUser.name,
            avatar: currentUser.avatar,
            fingerprint: currentFingerPrint
        });
    }

    if (!inVoiceChat) shutdownVoiceChat();
}

function setInVoiceChat(inside) {
    inVoiceChat = inside;
    voiceStateIndicator.classList.remove('loading-shine');

    voiceChatBtn.style.display = inside ? 'block' : 'none';
    voiceStateIndicator.textContent = inside ? 'Leave' : 'Join';

    micMuteIndicator.style.display = inside ? 'block' : 'none';
    speakersMuteIndicator.style.display = inside ? 'block' : 'none';

    if (inside) {
        if (voiceChatMuted) {
            showToast("Press the 🎤Mic button to UnMute");
        }
        startVoiceWebRtc();
    } else {
        shutdownVoiceChat();
    }
}

function setVoiceChatMuted(muted) {
    voiceChatMuted = muted;
    micMuteDisplay.innerHTML = `<span class="emoji">${muted ? '❌' : '✔️'}</span>`;
    showToast(`Microphone ${muted ? 'muted' : 'activated'}`, 1000);

    if (audioStream) {
        audioStream.getAudioTracks().forEach(track => {
            track.enabled = !muted;
        });
    }

    if (muted) {
        voiceActivityMonitors.forEach(monitor => {
            if (monitor.isLocal) {
                monitor.lastSpeechAt = 0;
                setVoiceActivityMonitorTalking(monitor, false);
            }
        });
    }
}

function setVoiceChatDeafened(deafened) {
    voiceChatDeafened = deafened;
    speakersMuteIndicator.innerHTML = `<span class="emoji">${deafened ? '🔇' : '🔊'}</span>`;
    showToast(`Sound ${deafened ? 'muted' : 'resumed'}`, 1000);

    remoteVoiceAudio.forEach(audio => audio.muted = deafened);
}

function shutdownVoiceChat() {
    voiceChatStarting = false;
    const publisher = voicePublisherSession;
    voicePublisherSession = null;
    voicePeerConnection = null;
    closeMediaMtxSession(publisher);
    [...voiceReaderSessions.keys()].forEach(removeVoiceReader);

    stopVoiceActivityMonitoring();
    remoteVoiceAudio.forEach(audio => {
        audio.pause();
        audio.srcObject = null;
        audio.remove();
    });
    remoteVoiceAudio = [];
    if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
        audioStream = null;
    }

    setVoiceChatMuted(true);
}

function handleVoiceWebRtcFailure(message) {
    const hadVoicePresence = inVoiceChat;
    voiceChatJoining = false;

    if (hadVoicePresence && socket && socket.connected) {
        socket.emit('leave_room_voice', {
            room: currentRoom,
            name: currentUser.name,
            avatar: currentUser.avatar,
            fingerprint: currentFingerPrint
        });
    }
    setInVoiceChat(false);
    if (message) showToast(message, 5000);
}

// ! ============================================
// ! Scroll Management
// ! ============================================

function isScrolledToBottom() {
    return messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 250;
}

function scrollToBottom(smooth = true) {
    if (animationsDisabled) smooth = false;
    //debugLog.info(`scroll to bottom,${smooth ? '' : ' not'} smooth action`);

    if(!smooth) {
        scrollAnimator(messagesContainer, {
            instant: true
        });
    } else {
        scrollAnimator(messagesContainer);
    }
    
    // ? Reset unread count when scrolling to bottom
    unreadMessageCount = 0;
    scrollToBottomBtn.classList.remove('loading-shine');
    updateUnreadBadge();
}

function scrollAnimator(container, {
    element = null,
    minDuration = 140,
    maxDuration = 420,
    pixelsPerMs = 2.0,
    minPower = 2.0,
    maxPower = 4.8,
    easing = null,
    instant = false,

    // # Warp / Fake Scroller Options
    teleportThreshold = 1200, // ? Distance (px) beyond which warp scroller engages
    launchDistance = 220,     // ? Pixels scrolled during launch burst
    launchDuration = 80,      // ? Duration (ms) of the launch burst
    landingDistance = 380,    // ? Distance (px) before target to reappear
    landingDuration = 220,    // ? Duration (ms) of landing deceleration
    landingPower = 4.5,       // ? Easing curve exponent for landing (extreme ease-out)
    onComplete = null
} = {}) {
    if (activeScrollAnim) {
        cancelAnimationFrame(activeScrollAnim);
        activeScrollAnim = null;
    }

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function getMaxScroll() {
        return Math.max(0, container.scrollHeight - container.clientHeight);
    }

    function getTargetScrollTop() {
        if (element && element instanceof HTMLElement) {
            const containerRect = container.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();

            const containerCenter = containerRect.top + container.clientHeight / 2;
            const elementCenter = elementRect.top + elementRect.height / 2;

            const delta = elementCenter - containerCenter;
            return container.scrollTop + delta;
        }

        return container.scrollHeight - container.clientHeight;
    }

    function getClampedTarget() {
        return clamp(getTargetScrollTop(), 0, getMaxScroll());
    }

    const start = container.scrollTop;
    const end = getClampedTarget();
    const distance = end - start;
    const absDistance = Math.abs(distance);
    const dir = Math.sign(distance);

    if (absDistance < 1) {
        if (typeof onComplete === 'function') onComplete();
        return;
    }

    // ? Instant jump without animation
    if (instant) {
        container.scrollTop = end;
        if (typeof onComplete === 'function') onComplete();
        return;
    }

    // ! ============================================
    // ! Short scroll: Smooth scroll with ease-out
    // ! ============================================
    if (absDistance <= teleportThreshold) {
        const duration = clamp(absDistance / pixelsPerMs, minDuration, maxDuration);
        const progressPower = clamp(
            minPower + (maxPower - minPower) * Math.min(absDistance / 1200, 1),
            minPower,
            maxPower
        );
        const localEasing = easing || (t => 1 - Math.pow(1 - t, progressPower));
        const startTime = performance.now();

        function stepDirect(now) {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);
            const eased = localEasing(t);

            const currentEnd = getClampedTarget();
            container.scrollTop = start + (currentEnd - start) * eased;

            if (t < 1 && Math.abs(container.scrollTop - currentEnd) > 1) {
                activeScrollAnim = requestAnimationFrame(stepDirect);
            } else {
                container.scrollTop = currentEnd;
                activeScrollAnim = null;
                if (typeof onComplete === 'function') onComplete();
            }
        }

        activeScrollAnim = requestAnimationFrame(stepDirect);
        return;
    }

    // ! ============================================
    // ! Long Scroll: Launch -> Teleport -> Land
    // ! ============================================
    const actualLaunchDist = Math.min(launchDistance, absDistance * 0.2);
    const actualLandingDist = Math.min(landingDistance, absDistance * 0.3);

    const launchEase = t => t * t; // ? Accelerating departure
    const landingEase = t => 1 - Math.pow(1 - t, landingPower); // ? Extreme deceleration

    let currentPhase = 'launch'; // * 'launch' | 'landing'
    let phaseStartTime = performance.now();
    let landingStartPos = null;

    function stepWarp(now) {
        if (currentPhase === 'launch') {
            const elapsed = now - phaseStartTime;
            const t = Math.min(elapsed / launchDuration, 1);

            container.scrollTop = clamp(
                start + actualLaunchDist * dir * launchEase(t),
                0,
                getMaxScroll()
            );

            if (t < 1) {
                activeScrollAnim = requestAnimationFrame(stepWarp);
            } else {
                // # Teleporting here
                currentPhase = 'landing';
                phaseStartTime = now;

                const freshTarget = getClampedTarget();
                landingStartPos = clamp(
                    freshTarget - actualLandingDist * dir,
                    0,
                    getMaxScroll()
                );

                // ? Instantly position container at the landing approach
                container.scrollTop = landingStartPos;
                activeScrollAnim = requestAnimationFrame(stepWarp);
            }
        } else if (currentPhase === 'landing') {
            const elapsed = now - phaseStartTime;
            const t = Math.min(elapsed / landingDuration, 1);
            const eased = landingEase(t);

            const currentEnd = getClampedTarget();
            container.scrollTop = landingStartPos + (currentEnd - landingStartPos) * eased;

            if (t < 1 && Math.abs(container.scrollTop - currentEnd) > 1) {
                activeScrollAnim = requestAnimationFrame(stepWarp);
            } else {
                container.scrollTop = currentEnd;
                activeScrollAnim = null;
                if (typeof onComplete === 'function') onComplete();
            }
        }
    }

    activeScrollAnim = requestAnimationFrame(stepWarp);
}

function isElementVisible(el) {
    const rect = el.getBoundingClientRect();

    // # Element is partially OR fully visible
    return rect.top < window.innerHeight && rect.bottom > 0;
}

function markVisibleMessagesAsSeen() {
    const visibleMessages = [];
    const messageElements = messagesContainer.querySelectorAll('.message');

    messageElements.forEach(el => {
        // # Element is partially OR fully visible
        const partiallyVisible = isElementVisible(el);

        if (partiallyVisible) {
            const messageId = el.dataset.messageId;
            const messageFingerprint = el.dataset.messageFingerprint || '';

            if (messageFingerprint !== currentFingerPrint) {
                visibleMessages.push(messageId);
            }
        }
    });

    if (visibleMessages.length > 0) {
        socket.emit('mark_seen', {
            room: currentRoom,
            message_ids: visibleMessages,
            fingerprint: currentFingerPrint
        });
    }
}


// ! ============================================
// ! Scroll to Mentions
// ! ============================================

function recallMentions(fromMessageSeen = false) {
    scrollToMentionsBtn.style.opacity = '0';
    scrollToMentionsBtn.style.pointerEvents = 'none';

    let unreadMentionsCount = 0;
    for (const message of messages.filter(m => (m.content.includes(`@${currentUser.name}`) || m.content.includes(`@everyone`)) || (m.reply_to && messages.find(msg => msg.id === m.reply_to)?.fingerprint === currentFingerPrint))) {
        if (message.seen_by && !message.seen_by.includes(currentFingerPrint) && message.fingerprint != currentFingerPrint) {
            unreadMentionsCount++;
        }
    }

    if (unreadMentionsCount > 0) {
        clearTimeout(mentionsBtnTimeout);
        
        mentionsBtnTimeout = setTimeout(() => {
            unreadMentionsBadge.textContent = `+${unreadMentionsCount}`;
            unreadMentionsBadge.style.display = 'flex';

            scrollToMentionsBtn.style.opacity = '1';
            scrollToMentionsBtn.style.pointerEvents = 'auto';
        }, fromMessageSeen ? 0 : 1500); // ? Display only if message is off-screen (not instanly seen)
    } else {
        clearTimeout(mentionsBtnTimeout);
        unreadMentionsBadge.style.display = 'none';

        scrollToMentionsBtn.style.opacity = '0';
        scrollToMentionsBtn.style.pointerEvents = 'none';
    }
}

function scrollToMentions() {
    // ! Find the first unseen mention in your data
    const unseenMention = messages.find(m => {
        const isMention = m.content.includes(`@${currentUser.name}`) || m.content.includes(`@everyone`);
        const isReply = m.reply_to && messages.find(msg => msg.id === m.reply_to)?.fingerprint === currentFingerPrint;
        const isUnseen = m.seen_by && !m.seen_by.includes(currentFingerPrint);
        const isOwn = m.fingerprint === currentFingerPrint;
        return (isMention || isReply) && isUnseen && !isOwn;
    });

    // ? If found, select the element and scroll to it
    if (unseenMention) tryScrollingToMessage(unseenMention.id);
    else recallMentions();

    setTimeout(() => {
        scrollToMentionsBtn.classList.remove('loading-shine');
    }, 500);
}

// ! ============================================
// ! Notification System
// ! ============================================

function isNotificationsEnabled(callback) {
    if (!("serviceWorker" in navigator)) {
        callback(false);
        return;
    }

    navigator.serviceWorker.getRegistration().then(reg => {
        if (!reg) {
            callback(false);
            return;
        }

        return reg.pushManager.getSubscription().then(sub => {
            const subscribedRooms = JSON.parse(getCookie('subscribedNotifications') || "[]");

            // ? Require both a valid push subscription and that this room is saved locally
            callback(!!sub && subscribedRooms.includes(currentRoom));
        });
    }).catch(() => {
        callback(false);
    });
}

async function ensureSubscription() {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return false;
    // * If no registration possible, return false

    let sub = await reg.pushManager.getSubscription();
    if (sub) return sub.toJSON();
    // ! If a subscription already exists, return it. Continue if not

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
        showToast("Notification permission was not granted");
        return false;
        // ? No notification permission
    }

    sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
    });

    return sub.toJSON();
}

async function subscribeToNotifications() {
    const subscription = await ensureSubscription();

    if (subscription) {
        const response = await fetch(`/set-notifications?sid=${socket.id}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fingerprint: currentFingerPrint,
                room: currentRoom,
                subscription: subscription // ? Send only if subscribing
            })
        });

        const message = await response.text();
        if (response.ok) {
            updateSavedNotifications(true);
        }

        showToast(message);
    } else {
        showToast("Not allowed on this device!");
    }
}

async function unsubscribeFromNotifications() {
    const response = await fetch(`/set-notifications?sid=${socket.id}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            fingerprint: currentFingerPrint,
            room: currentRoom 
            // ? Not sending subscription makes the server aware of unsubscribing request
        })
    });

    const message = await response.text();
    if (response.ok) {
        updateSavedNotifications(false);
    }
    
    showToast(message);
}

function updateSavedNotifications(add = false) {
    let subscribedRooms;

    try {
        subscribedRooms = JSON.parse(getCookie('subscribedNotifications') || "[]");
    } catch {
        subscribedRooms = [];
    }

    if (!Array.isArray(subscribedRooms)) {
        subscribedRooms = [];
    }

    if (add) {
        if (!subscribedRooms.includes(currentRoom)) {
            subscribedRooms.push(currentRoom);
        }
    } else {
        subscribedRooms = subscribedRooms.filter(room => room !== currentRoom);
    }

    setCookie('subscribedNotifications', JSON.stringify(subscribedRooms));
}

// ! ============================================
// ! Event Listeners
// ! ============================================

function attachMessageEventListeners(root = document) {
    const roots = Array.isArray(root) ? root : [root];
    const findElements = (selector) => {
        const elements = [];
        for (const scope of roots) {
            if (!scope) continue;
            if (typeof scope.matches === 'function' && scope.matches(selector)) {
                elements.push(scope);
            }
            elements.push(...scope.querySelectorAll(selector));
        }
        return elements;
    };
    const addMessageCleanup = (target, cleanup) => {
        const cleanups = messageEventListenersCleanup.get(target) || [];
        cleanups.push(cleanup);
        messageEventListenersCleanup.set(target, cleanups);
    };
    const addMessageEventListener = (target, type, listener, options) => {
        target.addEventListener(type, listener, options);
        addMessageCleanup(target, () => {
            target.removeEventListener(type, listener, options);
        });
    };

    // ! Avatar and sender click
    findElements('.message-avatar, .message-sender').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        addMessageEventListener(el, 'click', (e) => {
            e.stopPropagation();

            const name = el.dataset.userName;
            const avatar = el.dataset.userAvatar;
            const fingerprint = el.dataset.userFingerprint;
            
            // ? Find full user data
            const user = onlineUsers.find(u => u.fingerprint === fingerprint) || {
                name: name,
                avatar: avatar,
                fingerprint: fingerprint,
                sid: null
            };
            
            showUserProfile(user);
        });
    });

    // ! Jump to linked messages in the current room
    findElements('a[data-message-jump-id]').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        addMessageEventListener(el, 'click', (e) => {
            e.preventDefault();
            tryScrollingToMessage(el.dataset.messageJumpId);
        });
    });

    // ! Copy message links on right-click or long press (context menu override)
    findElements('.message-text a:not([data-message-jump-id])').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        const messageEl = el.closest('.message');
        const messageFingerprint = messageEl.dataset.messageFingerprint || '';

        addMessageEventListener(el, 'contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showContextMenu(e.clientX, e.clientY, messageEl.dataset.messageId, messageFingerprint, selectedLink=el.href);
        });
    });

    // ! Context menu (right-click or long press)
    const newMessagesForSizing = [];
    findElements('.message').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        const messageEl = el.closest('.message');
        const messageFingerprint = messageEl.dataset.messageFingerprint || '';
        newMessagesForSizing.push(messageEl);
        
        // ? Right click
        addMessageEventListener(el, 'contextmenu', (e) => {
            e.preventDefault();
            if(!isPhone) {
                showContextMenu(e.clientX, e.clientY, messageEl.dataset.messageId, messageFingerprint);
            }
        });

        let pressTimer;
        let touchStartX;
        let touchStartY;
        let menuProtectionTimer;
        let isSwiping = false;
        let swipeStartX = 0;
        let swipeStartY = 0;
        let alreadyVibrated = false;
        const maxMovement = 10; // ? Pixels
        const swipeThreshold = 50; // ? Pixels for swipe to trigger
        const MAX_SWIPE = 85;
        let gestureAxis = null; // ? null | 'vertical' | 'horizontal'
        
        addMessageEventListener(el, 'touchstart', (e) => {
            const touch = e.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            swipeStartX = touch.clientX;
            swipeStartY = touch.clientY;
            isSwiping = false;
            gestureAxis = null;
        }, { passive: true });
        
        addMessageEventListener(el, 'click', (e) => {
            if (isPhone && !contextMenuActive && !reactionPickerActive && !e.target.closest(".message-reactions") && !e.target.closest("a") && !e.target.closest(".mentioned-span") && !e.target.closest(".hashtag-span")) {
                pressTimer = setTimeout(() => {
                    // ? Check if reactionPicker hasn't opened (not dblclick)
                    if(!reactionPickerActive) {
                        showContextMenu(e.clientX, e.clientY, messageEl.dataset.messageId, messageFingerprint);
                    }
                }, 300); // ? 0.3 second delay
            }
        });

        addMessageEventListener(el, 'touchmove', (e) => {
            if (gestureAxis === 'vertical') return;

            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - swipeStartX;
            const deltaY = touch.clientY - swipeStartY;

            if (!gestureAxis) {
                if (Math.abs(deltaX) > maxMovement || Math.abs(deltaY) > maxMovement) {
                    if (pressTimer) {
                        clearTimeout(pressTimer);
                        pressTimer = null;
                    }

                    if (Math.abs(deltaX) > Math.abs(deltaY) * 1.5 && !e.target.closest("pre")) {
                        gestureAxis = 'horizontal';
                        isSwiping = true;
                    
                    } else {
                        gestureAxis = 'vertical';
                        return;
                    }
                
                } else return;
            }

            if (isSwiping) {
                if (e.cancelable) e.preventDefault();
                const clampedX = Math.max(-MAX_SWIPE, Math.min(deltaX, MAX_SWIPE));
                messageEl.style.transform = `translateX(${clampedX}px)`;
                messageEl.style.transition = 'none';

                // ? Vibrate if reached threshold
                if (Math.abs(deltaX) > swipeThreshold && !alreadyVibrated) {
                    navigator.vibrate(10);
                    alreadyVibrated = true;
                } else if (Math.abs(deltaX) < swipeThreshold) {
                    alreadyVibrated = false;
                }
            }
        });
        
        addMessageEventListener(el, 'touchend', (e) => {
            if (pressTimer) {
                clearTimeout(pressTimer);
                pressTimer = null;
            }
            
            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - swipeStartX;
            
            // ? Reset transform
            messageEl.style.transform = '';
            messageEl.style.transition = 'transform 0.3s ease';
            
            // ? If swiped enough horizontally, reply
            if (isSwiping && Math.abs(deltaX) > swipeThreshold) {
                replyToMessage(messageEl.dataset.messageId);
            }
            
            isSwiping = false;
        });
        
        // ? Double click to reply
        addMessageEventListener(el, 'dblclick', (e) => {
            if(isPhone) {
                e.preventDefault();
                showReactionPicker(e.clientX, e.clientY, messageEl.dataset.messageId);
            } else {
                e.preventDefault();
                replyToMessage(messageEl.dataset.messageId);
            }
        });
        addMessageCleanup(el, () => {
            if (pressTimer) {
                clearTimeout(pressTimer);
                pressTimer = null;
            }
        });

    });

    if (newMessagesForSizing.length > 0) {
        // ? Read all rendered heights before applying the visibility styles
        requestAnimationFrame(() => {
            const connectedMessages = newMessagesForSizing.filter(el => el.isConnected);
            const heights = connectedMessages.map(el => el.offsetHeight);

            connectedMessages.forEach((el, index) => {
                el.style.containIntrinsicHeight = `${heights[index]}px`;
                el.style.contentVisibility = 'auto';
            });
        });
    }
    
    // ! Reply reference click
    findElements('.reply-reference').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        addMessageEventListener(el, 'click', async (e) => {
            e.stopPropagation();
            const messageEl = messagesContainer.querySelector(`[data-message-id="${el.dataset.replyTo}"]`);

            if (messageEl) {
                scrollMessageIntoView(messageEl);
            
            // ? If the message needs to be fetched, add a loading shine for indication
            } else {
                el.classList.add('loading-shine-bright');
                await locateAndScrollToChunk(el.dataset.replyTo);
                el.classList.remove('loading-shine-bright');
            }
        });
    });
    
    // ! Reaction clicks
    findElements('.reaction').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        addMessageEventListener(el, 'click', () => {
            const messageId = el.dataset.messageId;
            const emoji = el.dataset.emoji;
            const isOwn = el.classList.contains('own');
            
            if (isOwn) {
                removeReaction(messageId, emoji);
            } else {
                addReaction(messageId, emoji);
            }
        });
    });

    // ! Media click -> open viewer
    findElements('.message-media').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        const mediaEl = el.querySelector('img, video');
        const messageBubEl = el.closest('.message-bubble');
        const messageEl = el.closest('.message');

        function setupMessageSize() {
            messageEl.style.contentVisibility = 'visible';
            messageBubEl.style.maxWidth = `${mediaEl.getBoundingClientRect().width + 25}px`;

            // # Set the reserved height again since original height might be changed
            messageEl.style.containIntrinsicHeight = `${messageEl.offsetHeight}px`;
            messageEl.style.contentVisibility = 'auto';

            // # Reveal the media while its wrapper keeps the shimmer visible.
            mediaEl.style.opacity = 1;
            el.classList.remove('is-loading');

            if (isElementVisible(mediaEl) && isScrolledToBottom()) {
                //scrollToBottom(true);
                
                // ? Native smooth scroll
                messagesContainer.scrollTo({
                    top: messagesContainer.scrollHeight,
                    behavior: 'smooth'
                });
            }
        }

        if (mediaEl && messageBubEl && !messageEventListenersCleanup.has(mediaEl)) {
            if (mediaEl.tagName === 'IMG') {
                addMessageEventListener(mediaEl, 'load', () => {
                    setupMessageSize();
                });
                if (mediaEl.complete) setupMessageSize();
            } else if (mediaEl.tagName === 'VIDEO') {
                const isGif = messageEl.dataset.messageType === 'gif';
                if (isGif && messageVideoObserver) {
                    mediaEl.dataset.viewportGif = '1';
                    messageVideoObserver.observe(mediaEl);
                } else if (messageVideoObserver) {
                    messageVideoObserver.unobserve(mediaEl);
                    delete mediaEl.dataset.viewportGif;
                }

                addMessageEventListener(mediaEl, 'loadeddata', () => {
                    setupMessageSize();
                });
                if (mediaEl.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) setupMessageSize();
            } else {
                // ? Set message media opacity as fallback
                mediaEl.style.opacity = 1;
                el.classList.remove('is-loading');
            }
        }

        addMessageEventListener(el, 'click', (e) => {
            e.stopPropagation();
            const messageEl = el.closest('.message');
            if (!messageEl) return;

            const messageId = messageEl.dataset.messageId;
            const msg = messages.find(m => m.id === messageId);

            if (msg) {
                showMedia(withMediaAccessParams(msg.media_url), msg.type, msg.content ? convertMarkdown(msg.content) : '');
            }
        });
    });
    
    // ! Mentioned span click
    findElements('.mentioned-span').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        addMessageEventListener(el, 'click', () => {
            el.dataset.user ? showUserProfile(JSON.parse(el.dataset.user)) : showToast("This is a mention to everyone");
        });
    });
    
    // ! Hashtag span click
    findElements('.hashtag-span').forEach(el => {
        if (messageEventListenersCleanup.has(el)) return;
        addMessageEventListener(el, 'click', () => openSearchModal(el.textContent, true));
    });
}

// ! IntersectionObserver: plays GIF previews near the viewport and pauses them otherwise
messageVideoObserver = new IntersectionObserver((entries, obs) => {
    for (const e of entries) {
        const v = e.target;
        if (!v.isConnected || v.dataset.viewportGif !== '1') {
            v.pause();
            obs.unobserve(v);
            continue;
        }
        if (e.isIntersecting) {
            v.play().catch(() => {});
        } else {
            v.pause();
        }
    }
}, {
    root: null,
    rootMargin: '400px 0px', // ? Preload somewhat before it appears
    threshold: 0.01
});

function themeToggle() {
    const body = document.body;
    const btn = document.getElementById('themeToggle');
    
    if (body.classList.contains('dark-mode')) {
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
        btn.textContent = '🌙';
        setCookie('theme', 'light');
    } else {
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
        btn.textContent = '☀️';
        setCookie('theme', 'dark');
    }
    applyCurrentChatTheme();
}

function postMessageToSW(message) {
    if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage(message);
    }
}

function initializeEventListeners() {
    initDragAndDrop();
    document.getElementById('themeToggle').addEventListener('click', () => {
        themeToggle();
    });

    // ! Message input
    messageInput.addEventListener('keypress', (e) => {
        //if (e.key === 'Enter' && !e.shiftKey && (!isPhone || window.self !== window.top)) { //Send with enter, only if not chat-only or not phone
        if (e.key === 'Enter' && !e.shiftKey && !isPhone) { // ? Send with enter, only if not phone
            e.preventDefault();
            if (sendBtnState === 'ready') sendBtnConsideration();
        }
    });
    
    messageInput.addEventListener('input', () => {
        // # Auto-resize textarea
        messageInput.style.height = 'auto';
        const scrollHeight = messageInput.scrollHeight;
        const lineHeight = parseInt(getComputedStyle(messageInput).lineHeight);
        const maxLines = 6;
        const maxHeight = lineHeight * maxLines;
        messageInput.style.height = Math.min(scrollHeight, maxHeight) + 'px';
        
        if (messageInput.value.trim().length > 0) {
            startTyping();
        } else {
            stopTyping();
        }

        if (pendingFile) {
            updateSendBtnState('ready');
        } else if (messageInput.value.trim().length > 0) {
            updateSendBtnState('ready');
        } else {
            updateSendBtnState('voice');
        }

        if (messageInput.value.slice(-1) === '@') {
            showMentionList();
        } else {
            closeMentionList();
        }
    });
    
    sendBtn.addEventListener("pointerdown", function (e) {
        e.preventDefault(); // ? Prevents focus shift
    });
    sendBtn.addEventListener('click', sendBtnConsideration);
    
    // ! Cancel reply
    document.getElementById('cancelReply').addEventListener('click', () => {
        if (editingMessage) cancelMessageEdit();
        else cancelReply();
    });
    
    // ! File attachment
    attachBtn.addEventListener('click', () => {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            pendingFile = file;
            showPendingFile(pendingFile);

            updateSendBtnState('ready');
        }
        e.target.value = '';
    });
    
    // ! Recent media
    document.getElementById('recentMediaBtn').addEventListener('click', showRecentMedia);
    document.getElementById('closeRecentMedia').addEventListener('click', closeRecentMedia);
    
    // ! Voice Recorder
    document.getElementById('closeVoiceRecorder').addEventListener('click', closeVoiceRecorder);
    
    // ! Mention List
    document.getElementById('closeMentionList').addEventListener('click', closeMentionList);
    
    // ! More actions button
    document.getElementById('moreBtn').addEventListener('click', (e) => {
        showMoreMenu(e.clientX, e.clientY);
    });

    // ! Modal buttons
    document.getElementById('pinnedBtn').addEventListener('click', () => openModal('pinnedModal'));
    document.getElementById('onlineBtn').addEventListener('click', () => openModal('onlineModal'));
    //document.getElementById('debugBtn').addEventListener('click', () => openModal('debugModal'));
    
    // ! Close modals on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });

    // ! Close active modals on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (MediaViewer.isOpen()) {
                MediaViewer.close();
                return;
            }

            const activeModal = document.querySelector('.modal.active');
            if (activeModal && activeModal.id) {
                closeModal(activeModal.id);
            }
        }

        if (e.key === 'ArrowUp' && !isPhone) {
            const message = messages.slice().reverse().find(message =>
                message.fingerprint === currentUser.fingerprint && !message.id.startsWith('temp_')
            );

            if (message) {
                const messageAge = Date.now() - new Date(message.timestamp).getTime();
                // ? Edit only if the message is younger than 15 seconds
                
                if (messageAge >= 0 && messageAge <= 15000) {
                    // ? Prevent the default browser scroll
                    e.preventDefault();
                    
                    editMessage(message.id, message.content);
                }
            }
        }
    });

    // ! Close active modals on Back Button
    window.addEventListener('popstate', () => {
        function close() {
            if (MediaViewer.isOpen()) {
                MediaViewer.close();
                return true;
            }

            const activeModal = document.querySelectorAll('.modal.active');
            const topActiveModal = activeModal[activeModal.length - 1];

            if (topActiveModal && topActiveModal.id) {
                closeModal(topActiveModal.id);
                return true;
            }

            const activeRecentMedia = document.querySelector('.recent-media.active');
            if (activeRecentMedia) {
                closeRecentMedia();
                return true;
            }

            const activeVoiceRecorder = document.querySelector('.voice-recorder.active');
            if (activeVoiceRecorder) {
                closeVoiceRecorder();
                return true;
            }

            if (reactionPickerActive) {
                hideReactionPicker();
                return true;
            }

            if (contextMenuActive) {
                hideContextMenu();
                return true;
            }

            if (moreDebugMenuActive) {
                hideMoreDebugMenu();
                return true;
            }

            if (moreMenuActive) {
                hideMoreMenu();
                return true;
            }

            return false;
        }

        // ? Add the page back to history to prevent going to previous page
        history.pushState(null, document.title, window.location.href);

        if (!close()) {
            // ? If no modal closed, go to the previous page
            setWindowLocation(window.location.origin);
        }

    });
    history.pushState(null, document.title, window.location.href);
    
    // ! More debug menu
    document.querySelectorAll('.more-debug-menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // ? Prevent click-outside handler from firing
            handleMoreDebugMenuAction(item.dataset.action, e);
        });
    });
    
    // ! More menu
    document.querySelectorAll('.more-menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // ? Prevent click-outside handler from firing
            handleMoreMenuAction(item.dataset.action, e);
        });
    });
    
    // ! Context menu
    document.querySelectorAll('.context-menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // ? Prevent click-outside handler from firing
            handleContextMenuAction(item, item.dataset.action, e);
        });
    });
    
    // ! Reaction picker - attach listener directly to picker container
    const reactionPicker = document.getElementById('reactionPicker');
    if (reactionPicker) {
        reactionPicker.addEventListener('click', (e) => {
            const item = e.target.closest('.reaction-item');
            if (item) {
                e.stopPropagation(); // ? Prevent click-outside handler
                const emoji = item.dataset.emoji;
                const messageId = reactionPicker.dataset.messageId;
                
                if (messageId && emoji) {
                    if(emoji == '➕') {
                        const rect = reactionPicker.getBoundingClientRect();
                        expandReactionPicker(rect.left, rect.top, messageId);
                    } else {
                        addReaction(messageId, emoji);
                        hideReactionPicker();
                        hideContextMenu();
                    }
                }
            }
        });
    }
    const reactionPickerExpanded = document.getElementById('reactionPickerExpanded');
    if (reactionPickerExpanded) {
        reactionPickerExpanded.addEventListener('click', (e) => {
            const item = e.target.closest('.reaction-item');
            if (item) {
                e.stopPropagation(); // ? Prevent click-outside handler
                const emoji = item.dataset.emoji;
                const messageId = reactionPicker.dataset.messageId;
                
                if (messageId && emoji) {
                    addReaction(messageId, emoji);
                    hideReactionPicker();
                    hideContextMenu();
                }
            }
        });

        reactionInput.addEventListener('keypress', (e) => {
            const reactionInputValue = reactionInput.value.trim();
            const messageId = reactionPicker.dataset.messageId;

            if (e.key === 'Enter' && reactionInputValue) {
                addReaction(messageId, reactionInputValue);
                hideReactionPicker();
                hideContextMenu();
            }
        });

        reactionInput.addEventListener('input', () => {
            const value = reactionInput.value.trim();

            if (value) {
                sendReactionBtn.style.opacity = 1;
                sendReactionBtn.style.pointerEvents = 'auto';
            } else {
                sendReactionBtn.style.opacity = 0;
                sendReactionBtn.style.pointerEvents = 'none';
            }
        });

        sendReactionBtn.addEventListener('click', () => {
            const reactionInputValue = reactionInput.value.trim();
            const messageId = reactionPicker.dataset.messageId;

            if (reactionInputValue) {
                addReaction(messageId, reactionInputValue);
                hideReactionPicker();
                hideContextMenu();
            }
        });
    }
    
    // ! Hide menus on click outside
    document.addEventListener('click', (e) => {
        closestInputBreaker = e.target.closest('.modal') || e.target.closest('.reaction-picker');
        // ? Classes that might have an input inside them, ignoring them prevents deadly focus

        if (closestInputBreaker) {
            updateKeyboardOpenClassList(false);
        }

        hideMenus(e);
    });
    document.addEventListener('touchmove', hideMenus, { passive: true });
    
    // ! Scroll detection for marking messages as seen and scroll to bottom button
    let scrollTimeout;
    messagesContainer.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if (!firstLoad) {
                const nearTop = messagesContainer.scrollTop < 2500;
                const nearBottom = messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 2500;

                if (nearTop) {
                    loadOlderMessages();
                } else if (nearBottom) {
                    loadNewerMessages();
                }
            }

            markVisibleMessagesAsSeen();
            // ? Show/hide scroll to bottom button with fade
            const shouldShow = !isScrolledToBottom();
            scrollToBottomBtn.style.opacity = shouldShow ? '1' : '0';
            scrollToBottomBtn.style.pointerEvents = shouldShow ? 'auto' : 'none';
            
            // ? Reset unread count when scrolled to bottom
            if (isScrolledToBottom()) {
                unreadMessageCount = 0;
                updateUnreadBadge();
            }
        }, 500);
    });
    
    // ! Scroll to bottom button
    scrollToBottomBtn.addEventListener('click', async () => {
        scrollToBottomBtn.classList.add('loading-shine');
        if (newestLoadedOffset > 0) {
            await loadLatestMessages();
        }
        scrollToBottom(true);
    });
    
    // ! Scroll to mentions button
    scrollToMentionsBtn.addEventListener('click', () => {
        scrollToMentionsBtn.classList.add('loading-shine');
        scrollToMentions();
    });
    
    // ! Request online voice & users periodically
    setInterval(() => {
        socket.emit('request_online_users', { room: currentRoom });
        socket.emit('request_online_voice_users', { room: currentRoom });
    }, 30000); // ? Every 30 seconds

    // ! Set fallback messageInput animations when not phone
    if (!isPhone) {
        messageInput.addEventListener('focus', () => {
            updateKeyboardOpenClassList(true);
        });

        messageInput.addEventListener('blur', () => {
            updateKeyboardOpenClassList(false);
        });
    }

    // ! Search input
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && (searchInput.value.trim() || searchInput.dataset.fromFingerprint)) {
            searchInput.blur();
            closeSearchFingerprintList();
            searchMessages(searchInput.value, searchInput.dataset.fromFingerprint || '');
        }
    });

    searchInput.addEventListener('input', () => {
        closeSearchFingerprintList();
        updateSearchControls();
    });

    sendSearchBtn.addEventListener('click', () => {
        closeSearchFingerprintList();
        searchMessages(searchInput.value, searchInput.dataset.fromFingerprint || '');
    });

    let searchScrollTimeout;
    searchList.addEventListener('scroll', () => {
        clearTimeout(searchScrollTimeout);
        searchScrollTimeout = setTimeout(() => {
            const state = searchState;
            if (!state || state.chunks.size === 0) return;

            const nearTop = searchList.scrollTop < 1500;
            const nearBottom = searchList.scrollHeight - searchList.scrollTop - searchList.clientHeight < 1500;

            if (nearTop) {
                loadOlderSearchResults(state);
            } else if (nearBottom) {
                loadNewerSearchResults(state);
            }
        }, 100);
    });

    searchInputFingerprint.addEventListener('click', () => {
        const container = document.getElementById('searchRecentUserList');
        if (container.classList.contains('active')) closeSearchFingerprintList();
        else showSearchFingerprintList();
    });

    searchFingerprintChip.addEventListener('click', () => {
        delete searchInput.dataset.fromFingerprint;
        delete searchInput.dataset.fromName;
        updateSearchFingerprintChip();
        updateSearchControls();
        //searchInput.focus();
    });

    searchInputCalendar.addEventListener('click', async () => {
        const pickedDate = await pickDate();
        locateAndScrollToChunk(null, pickedDate);
    });
    
    // ! Top Date
    messagesContainer.addEventListener('scroll', () => {
        if (firstLoad) return;
        
        const nowTime = Date.now();
        if (nowTime - lastMessagesContainerScrollUpdate < 500) return;
        lastMessagesContainerScrollUpdate = nowTime;

        if (messagesContainerScrollScheduled) return;
        messagesContainerScrollScheduled = true;
        
        requestAnimationFrame(() => {
            messagesContainerScrollScheduled = false;
            const rect = messagesContainerRect();
            const x = rect.left + 10;
            const y = rect.top + 1;

            let el = document.elementFromPoint(x, y);
            while (el && !el.classList.contains('message')) el = el.parentElement;
            if (!el) return;

            const topMessageId = el.dataset.messageId;
            const topMessage = messages.find(m => m.id === topMessageId);

            const date = new Date(topMessage.timestamp);
            const currentYear = new Date().getFullYear();

            // # Format the full date: Only include the year if it is less than currentYear
            const fullDate = date.getFullYear() < currentYear
                ? `${date.getFullYear()}, ${date.toLocaleString('en-US', {
                    month: 'long',
                    day: 'numeric'
                })}`
                : date.toLocaleString('en-US', {
                    month: 'long',
                    day: 'numeric'
                });

            topDateSpan.textContent = fullDate;
            
            topDate.style.opacity = '1';
            clearTimeout(messagesContainerScrollTimeout);
            messagesContainerScrollTimeout = setTimeout(() => topDate.style.opacity = '0', 1000);
        });
    });
    
    // ! Voice State Indicator Button
    voiceStateIndicator.addEventListener('click', () => {
        voiceStateIndicator.classList.add('loading-shine');

        if (inVoiceChat || voiceChatJoining) leaveVoiceChat();
        else joinVoiceChat();

        // * Failsafe
        setTimeout(() => voiceStateIndicator.classList.remove('loading-shine'), 5000);
    });
    
    // ! Voice State Indicator Button
    speakersMuteIndicator.addEventListener('click', () => {
        setVoiceChatDeafened(!voiceChatDeafened);
    });
    
    // ! Voice State Indicator Button
    micMuteIndicator.addEventListener('click', () => {
        setVoiceChatMuted(!voiceChatMuted);
    });
    
    // ! Basic startup clicks
    roomAvatar.addEventListener('click', () => showRoomProfile());
    roomName.addEventListener('click', () => showRoomProfile());
    roomStatus.addEventListener('click', () => showRoomProfile());

    voiceChatBtn.addEventListener('click', () => openModal('voiceChatModal'));
    ownAvatar.addEventListener('click', () => showOwnProfile());
    pendingFileCloseBtn.addEventListener('click', () => removePendingFile());

    voiceChatModalClose.addEventListener('click', () => closeModal('voiceChatModal'));
    searchModalClose.addEventListener('click', () => closeModal('searchModal'));
    pinnedModalClose.addEventListener('click', () => closeModal('pinnedModal'));
    roomProfileModalClose.addEventListener('click', () => closeModal('roomProfileModal'));
    onlineModalClose.addEventListener('click', () => closeModal('onlineModal'));
    blockedModalClose.addEventListener('click', () => closeModal('blockedModal'));
    seenModalClose.addEventListener('click', () => closeModal('seenModal'));
    profileModalClose.addEventListener('click', () => closeModal('profileModal'));
    debugModalClose.addEventListener('click', () => closeModal('debugModal'));

    // ? One last update until the page closes
    window.addEventListener('pagehide', () => {
        if (messageCount > 0) updateRecentRooms(currentRoom, false);
    });
}

function initializeUserData() {
    // ? Load own avatar
    const currentAvatar = currentUser.avatar || defaultAvatarAPI + escapeHtml(currentUser.name);
    ownAvatar.closest('.own-avatar-container').style.border = `2px solid ${generate_user_color(currentAvatar)}`;
    setLoadingAvatar(ownAvatar, `${currentAvatar}?sid=${socket.id}&room=${currentRoom}`);
    
    // ? Load recent media from cookies
    loadRecentMedia();

    // ? Refresh own profile if open
    const ownOverrideAvatar = document.getElementById('ownOverrideAvatar');
    if (ownOverrideAvatar) {
        ownOverrideAvatar.src = `${currentAvatar}?sid=${socket.id}&room=${currentRoom}`;
        ownOverrideAvatar.style = `border: 3px solid ${generate_user_color(currentAvatar)}`;
        ownOverrideAvatar.addEventListener('click', () => {
            showMedia(withMediaAccessParams(currentAvatar), 'image', '');
        });
    }
}

// ! ============================================
// ! Initialization
// ! ============================================

document.addEventListener('DOMContentLoaded', () => {
    // ? Load user data from cookies
    currentUser.name = getCookie('userName') || 'Guest';
    if (!currentUser.name || currentUser.name === 'Guest') {
        fetch('/generate_name')
            .then(res => {
                if (!res.ok) throw new Error('Name generation failed');
                return res.text();
            })
            .then(name => {
                name = (name || '').trim();
                if (name) {
                    currentUser.name = name;
                    setCookie('userName', name);

                    notifyUserUpdateMessage();
                    debugLog.info(`Generated name: ${name}`);
                }
            })
            .catch(() => {
                debugLog.warning('Name generation failed. Using default name: Guest');
            });
    }
    currentUser.avatar = getCookie('avatarUrl') || '';
    
    //if (!currentUser.name || currentUser.name === 'Guest') {
    //    window.parent.location.href = '/';
    //    return;
    //}
    
    // ! Apply saved theme
    const savedTheme = getCookie('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
        document.getElementById('themeToggle').textContent = '🌙';
    }
    applyCurrentChatTheme();

    debugLog.info('Application initialized');
    debugLog.info(`User: ${currentUser.name}`);
    debugLog.info(`Room: ${currentRoom}, adding to recent rooms`);
    
    // ! Initialize socket connection
    initializeSocket();
    
    // ! Initialize event listeners
    initializeEventListeners();

    // ? Failsafe for devices not signaling pageshow
    setTimeout(() => {
        fadeContent(true);
    }, 500);
});

// ! Add CSS animation for pulse effect
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
    }
    @keyframes fadeOut {
        to { opacity: 0; transform: translateX(-20px); }
    }
`;
document.head.appendChild(style);

function notifyUserUpdateMessage() {
    // ! Notify parent window to update video player
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({
            type: 'userDataUpdated',
            userName: currentUser.name,
            userAvatar: currentUser.avatar
        }, '*');
    }
}

(function() {
    let rafId = null;
    let isTransitioning = false;
    let lastInputHeight = 0;

    function updateMessageInputHeightVar(scroll = true) {
        const h = messageInputContainer.offsetHeight || 80;
        if (h !== lastInputHeight) {
            lastInputHeight = h;
            document.documentElement.style.setProperty('--message-input-height', h + 'px');
        }
        if (isScrolledToBottom() && scroll) scrollToBottom(false);
    }

    // ? Start continuous updates when transition begins
    function startTransitionLoop() {
        if (isTransitioning) return;
        isTransitioning = true;

        function loop() {
            if (!isTransitioning) return;
            updateMessageInputHeightVar(messageInput.value.trim() || replyingTo ? true : false);
            rafId = requestAnimationFrame(loop);
        }

        updateMessageInputHeightVar(messageInput.value.trim() || replyingTo ? true : false);
        rafId = requestAnimationFrame(loop);
    }

    // # Stop and do final update when transition ends
    function stopTransitionLoop() {
        isTransitioning = false;
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        updateMessageInputHeightVar(messageInput.value.trim() || replyingTo ? true : false);
    }

    // ! Listen for transition start (with end)
    if (messageInputContainer) {
        messageInputContainer.addEventListener('transitionrun', (ev) => {
            // ? Filter only layout-related transitions
            const layoutProps = ['height', 'max-height', 'min-height', 'transform', 'opacity', 'margin', 'padding'];
            if (layoutProps.includes(ev.propertyName)) {
                startTransitionLoop();
            }
        });

        messageInputContainer.addEventListener('transitionend', (ev) => {
            // ? Filter only layout-related transitions
            const layoutProps = ['height', 'max-height', 'min-height', 'transform', 'opacity', 'margin', 'padding'];
            if (layoutProps.includes(ev.propertyName)) {
                stopTransitionLoop();
            }
        });

        // ? Fallback: also use ResizeObserver for non-transition changes
        const ro = new ResizeObserver(() => {
            if (!isTransitioning) {
                updateMessageInputHeightVar(messageInput.value.trim() || replyingTo ? true : false);
            }
        });
        ro.observe(messageInputContainer);
    }

    // ! Input changes
    if (messageInput) {
        messageInput.addEventListener('input', () => updateMessageInputHeightVar(false));
    }

    // ! Window resize
    window.addEventListener('resize', () => updateMessageInputHeightVar(false));

    // ! Initial
    setTimeout(updateMessageInputHeightVar, 150);
})();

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

liquidAssDisabled = getCookie('liquidAssDisabled') === '1' ? true : false;
mutationObserversDisabled = getCookie('mutationObserversDisabled') === '1' ? true : false;
prettyEmojisDisabled = getCookie('prettyEmojisDisabled') === '1' ? true : false;
animationsDisabled = getCookie('animationsDisabled') === '1' ? true : false;
greyColorsEnabled = getCookie('greyColorsEnabled') === '1' ? true : false;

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

    if (liquidAssDisabled) {
        document.querySelectorAll('.liquidAss-effect').forEach(el => {
            el.style.display = 'none';
        });
    }

    if (animationsDisabled) {
        // ? Create a style element to override transitions and animations
        const styleEl = document.createElement('style');
        styleEl.textContent = `
            *:not(.message),
            *:not(.message)::before,
            *:not(.message)::after {
                transition: none !important;
                animation: none !important;
            }
        `;

		// ! Excluding: .message
        document.head.appendChild(styleEl);
    }

    if (greyColorsEnabled) {
        document.querySelectorAll('.liquidAss-shine').forEach(el => {
            el.classList.add('grey-colors');
        });
    }
});

(function () {
    if (mutationObserversDisabled || liquidAssDisabled) return;

    const parents = new Map();
    const qSelector = '.liquidAss-effect';

    function syncElement(el) {
        const parent = el.parentElement || document.documentElement;
        const cs = getComputedStyle(parent);

        if (el.style.opacity !== cs.opacity) {
            el.style.opacity = cs.opacity;
        }

        if (el.style.transition !== cs.transition) {
            el.style.transition = cs.transition;
        }
    }

    function syncParent(parent, entry) {
        const cs = getComputedStyle(parent);

        const op = cs.opacity;
        if (entry.lastOpacity !== op) {
            entry.lastOpacity = op;

            for (const child of entry.children) {
                if (child.style.opacity !== op) {
                    child.style.opacity = op;
                }
            }
        }

        const tr = cs.transition;
        if (entry.lastTransition !== tr) {
            entry.lastTransition = tr;

            for (const child of entry.children) {
                if (child.style.transition !== tr) {
                    child.style.transition = tr;
                }
            }
        }
    }

    function register(el) {
        const parent = el.parentElement || document.documentElement;
        let entry = parents.get(parent);
        const cs = getComputedStyle(parent);

        if (!entry) {
            entry = {
                children: new Set(),
                lastOpacity: cs.opacity,
                lastTransition: cs.transition
            };

            parents.set(parent, entry);
        }

        entry.children.add(el);

        if (el.style.opacity !== cs.opacity) {
            el.style.opacity = cs.opacity;
        }

        if (el.style.transition !== cs.transition) {
            el.style.transition = cs.transition;
        }
    }

    function rebuildAll() {
        parents.clear();
        document.querySelectorAll(qSelector).forEach(register);
    }

    rebuildAll();

    let rafId = null;

    function loop() {
        for (const [parent, entry] of parents) {
            syncParent(parent, entry);
        }

        rafId = requestAnimationFrame(loop);
    }

    loop();

    const mo = new MutationObserver((mutations) => {
        let needRebuild = false;

        for (const m of mutations) {
            if (m.type === 'childList') {
                for (const n of [...m.addedNodes, ...m.removedNodes]) {
                    if (
                        n.nodeType === 1 &&
                        (n.matches(qSelector) || n.querySelector(qSelector))
                    ) {
                        needRebuild = true;
                        break;
                    }
                }
            } else if (m.type === 'attributes' && m.attributeName === 'class') {
                const t = m.target;

                const hadEffectClass = (m.oldValue || '')
                    .split(/\s+/)
                    .includes('liquidAss-effect');

                const hasEffectClass = t.classList.contains('liquidAss-effect');

                if (hadEffectClass !== hasEffectClass) {
                    needRebuild = true;
                }
            } else if (m.type === 'attributes' && m.attributeName === 'style') {
                const t = m.target;

                // ? Restore the effect's styles without rebuilding the registry
                if (t.matches(qSelector)) {
                    syncElement(t);
                }

                // ? Update effects immediately when their direct parent's style changes
                const entry = parents.get(t);

                if (entry) {
                    syncParent(t, entry);
                }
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

            if (rafId) {
                cancelAnimationFrame(rafId);
            }

            parents.clear();
        }
    };
})();

function updateLayout(heightOverride = -1, offsetTopOverride = -1) {
    const vv = window.visualViewport;
    if (!vv && (heightOverride == -1 || offsetTopOverride == -1)) {
        debugLog.error('Visual Viewport is not accessible, Some dynamic features will not work.');
        return;
    } 

    const vvHeight = heightOverride == -1 ? vv.height : heightOverride;
    const vvOffsetTop = offsetTopOverride == -1 ? vv.offsetTop : offsetTopOverride;

    const heightDiff = baseHeight - vvHeight;
    const isOpen = heightDiff > 150;

    if (isOpen !== keyboardOpen) {
        keyboardOpen = isOpen;
        debugLog.info("Keyboard is " + (keyboardOpen ? "Up" : "Down"));
        
        if (!anyModalOpen && !reactionPickerActive) {
            updateKeyboardOpenClassList(keyboardOpen);
        }
    }

    // ! Attach header to visual viewport top
    chatHeader.style.top = `calc(3% + ${vvOffsetTop}px)`;

    // ! Attach input to visual viewport bottom only when necessary
    if (messagesContainer.scrollHeight > messagesContainer.clientHeight) {
        chatFrame.style.top = vvOffsetTop + vvHeight - chatFrame.offsetHeight + "px";
    }
}

function updateKeyboardOpenClassList(add) {
    //messageInputBlurred = !add;
    // ? Focusing and blurring messageInput causes window size change in some OS's, therefore the function gets stuck in a loop.
    
    if (add) { // ! Keyboard Up
        messageInputContainer.classList.add('active');
        scrollToBottomBtn.classList.add('active');
        scrollToMentionsBtn.classList.add('active');
        liquidAssEffectInput.classList.add('liquidAss-input-active');
        liquidAssShineInput.classList.add('liquidAss-input-active');
        //messageInput.focus();
        
    } else { // ! Keyboard Down
        messageInputContainer.classList.remove('active');
        scrollToBottomBtn.classList.remove('active');
        scrollToMentionsBtn.classList.remove('active');
        liquidAssEffectInput.classList.remove('liquidAss-input-active');
        liquidAssShineInput.classList.remove('liquidAss-input-active');
        //messageInput.blur();
    }
}

if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
        updateLayout();
    });
    window.visualViewport.addEventListener("scroll", () => {
        updateLayout();
    });
}

window.addEventListener("orientationchange", () => {
    setTimeout(() => {
        baseHeight = window.innerHeight;
        updateLayout();
    }, 300);
});

window.addEventListener("load", () => {
    baseHeight = window.innerHeight;
    updateLayout();
});

window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "viewport") {
        updateLayout(e.data.height, e.data.offsetTop);
    }
});

// ! Check for updates
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", event => {
        if (event.data.type === "VERSION") {
            setCookie('latestVersion', event.data.value);
        }
    });
}

// ! Global scrollbar fadeout
let globalScrollbarTimeout;
function handleGlobalScrollbar() {
    document.documentElement.classList.add("scrolling");

    clearTimeout(globalScrollbarTimeout);
    globalScrollbarTimeout = setTimeout(() => {
        document.documentElement.classList.remove("scrolling");
    }, 1000);
}

// ! Listen to all scrolling + nested containers
window.addEventListener("scroll", handleGlobalScrollbar, true);


// ! Display the content after fully loaded
function fadeContent(fadeIn=false) {
    chatFrame.style.opacity = fadeIn ? 1 : 0; 
}

function setWindowLocation(href, timeout=250, fallbackTimer=2000) {
    fadeContent();
    setTimeout(() => {
        window.parent.location.href = href;
        setTimeout(() => fadeContent(true), fallbackTimer);
    }, timeout);
}

window.addEventListener('pageshow', () => {
    fadeContent(true);
});
