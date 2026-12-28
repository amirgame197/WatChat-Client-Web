// ! =============================================
// ! Global Variables and State
// ! =============================================

let socket;
let currentUser = {
    name: getCookie('userName') || 'Guest',
    avatar: getCookie('avatarUrl') || ''
};
let currentRoom = ROOM_ALIAS;
let roomPassword = '';

const videoFileInput = document.getElementById('videoFileInput');
const videoPlayer = document.getElementById('videoPlayer');
const videoContainer = document.getElementById('videoContainer');
const videoTitle = document.getElementById('videoTitle');
const videoTitleText = document.getElementById('videoTitleText');
const videoTitleTextDuplicate = document.getElementById('videoTitleTextDuplicate');
const videoTitleTrack = document.getElementById('videoTitleTrack');
let currentVideoTitleSource = '';
const playPauseBtn = document.getElementById('playPauseBtn');
const muteUnmuteBtn = document.getElementById('muteUnmuteBtn');
const playPauseImg = playPauseBtn.querySelector('img');
const muteUnmuteImg = muteUnmuteBtn.querySelector('img');
const backwardBtn = document.getElementById('backwardBtn');
const forwardBtn = document.getElementById('forwardBtn');
const timeDisplay = document.getElementById('timeDisplay');
const currentTimeDisplay = document.getElementById('currentTime');
const durationTimeDisplay = document.getElementById('durationTime');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const subtitleBtn = document.getElementById('subtitleBtn');
const syncBtn = document.getElementById('syncBtn');
const slider = document.getElementById('timeSlider');
const track = document.getElementById('sliderTrack');
const subtitleDisplay = document.getElementById('subtitleDisplay');
const resetBtn = document.getElementById('resetBtn');
const homeBtn = document.getElementById('homeBtn');
const livestreamStage = document.getElementById('livestreamStage');
const livestreamPrimary = document.getElementById('livestreamPrimary');
const livestreamFilmstrip = document.getElementById('livestreamFilmstrip');
const livestreamGrid = document.getElementById('livestreamGrid');
const livestreamStopControls = document.getElementById('livestreamStopControls');
const livestreamStopBtn = document.getElementById('livestreamStopBtn');
const livestreamStopDropdown = document.getElementById('livestreamStopDropdown');
const livestreamStopList = document.getElementById('livestreamStopList');
const livestreamLayoutBtn = document.getElementById('livestreamLayoutBtn');
const stopOwnLivestreamBtn = document.getElementById('stopOwnLivestreamBtn');
const gstDisplay = document.getElementById('gstDisplay');
const volumeGestureIndicator = document.getElementById('volumeGestureIndicator');
const volumeGestureIcon = document.getElementById('volumeGestureIcon');
const volumeGestureFill = document.getElementById('volumeGestureFill');
const volumeGestureValue = document.getElementById('volumeGestureValue');
const floatingReactionLayer = document.getElementById('floatingReactionLayer');

const mainControls = document.getElementById('controls');
const upControls = document.getElementById('upControls');
const upControlsLeft = document.getElementById('upControlsLeft');
const bottomControls = document.getElementById('bottomControls');

const speedControls = document.querySelector('.speed-controls');
const speedBtn = document.getElementById('speedBtn');
const speedDropdown = document.getElementById('speedDropdown');

const videoControls = document.querySelector('.video-controls');
const videoFileBtn = document.getElementById('videoFileBtn');
const videoDropdown = document.getElementById('videoDropdown');
const screenShareBtn = videoDropdown.querySelector('[data-action="screen"]');
const cameraShareBtn = videoDropdown.querySelector('[data-action="camera"]');
const subtitleControls = document.querySelector('.subtitle-controls');
const subtitleDropdown = document.getElementById('subtitleDropdown');

const defaultAvatarAPI = '/robohash/';
const emojiRegex = /(?:\p{Extended_Pictographic}(?:\uFE0F)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F)?)*)|(?:[0-9#*]\uFE0F?\u20E3)/gu;
const isPhone = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

const { FFmpeg } = FFmpegWASM;
let ffmpeg = null; // ? Gets created in real-time

let liquidAssDisabled = false;
let mutationObserversDisabled = false;
let prettyEmojisDisabled = false;
let animationsDisabled = false;
let greyColorsEnabled = false;

socket = io({
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 1500,
    reconnectionAttempts: Infinity,
    timeout: 10000
});

let lastEmittedVideoTime = 0;
let controlTimeout;
let tapTimeout;
let volumeIndicatorTimeout;
let serverTime = 0;
const livestreams = new Map();
let livestreamLayout = 'focus';
let focusedLivestreamId = null;
let livestreamActive = false;

videoPlayer.controls = false;

let lastSubtitleText = null;
let subtitles = [], subtitleSize = 0;
let currentSpeed = 1.0;

const CONTROL_FADE_DELAY = 3000;
const DOUBLE_TAP_DELAY = 260;
const TAP_MOVEMENT_LIMIT = 12;
const VOLUME_SWIPE_START = 10;
const VOLUME_SWIPE_SIDE_RATIO = 0.6;
const DESKTOP_VOLUME_STEP = 0.05;

let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;
let touchStartX = 0;
let touchStartY = 0;
let touchStartVolume = 1;
let touchStartedOnControls = false;
let volumeGestureActive = false;
let suppressClickUntil = 0;
let lastMouseMoveTime = 0;

let trackDisplayed = 0;
let trackTarget = 0;
let trackAnimating = false;

const hideSubtitlesButton = document.getElementById('hideSubtitlesButton');
const showSubtitlesButton = document.getElementById('showSubtitlesButton');
let subtitlesHidden = false;

// ! YouTube player override states ///////////////////////////////////
let isPlayingYouTube = false;
let ytPlayer = null;
let ytReady = false;
let ytApiLoading = false;
let ytVolume = 100;
let ytMuted = getCookie('muted') === '1';
let ytWantedSpeed = 1.0;
// ! YouTube player override states ///////////////////////////////////

const trackPrefix = "linear-gradient(to right, #fff ";
const trackMid = "%, #ffffff4d ";

function updateVideoTitle(uri = "") {
    currentVideoTitleSource = uri;
    let title = 'No video loaded';

    if (uri) {
        if (typeof uri === 'object' && typeof uri.name === 'string') {
            title = uri.name;
        } else {
            let source = String(uri).trim();
            if (/^https?%3a%2f%2f/i.test(source)) {
                try { source = decodeURIComponent(source); } catch {}
            }

            try {
                const parsedUrl = new URL(source, window.location.href);
                const filename = parsedUrl.pathname.split('/').filter(Boolean).pop();
                title = filename ? decodeURIComponent(filename) : parsedUrl.hostname;
            } catch {
                let decodedSource = source;
                try { decodedSource = decodeURIComponent(source); } catch {}
                title = decodedSource.split(/[?#]/, 1)[0].split(/[\\/]/).pop() || decodedSource;
            }
        }
    }

    if (uri === '_') title = '';
    // ? Handle discard as empty title override

    videoTitleText.textContent = title;
    videoTitleTextDuplicate.textContent = title;
    videoTitle.title = title;

    requestAnimationFrame(() => {
        const overflowing = videoTitleText.scrollWidth > videoTitle.clientWidth;
        videoTitle.classList.toggle('is-overflowing', overflowing);
        videoTitleTrack.style.setProperty(
            '--video-title-scroll-duration',
            `${Math.max(8, videoTitleText.scrollWidth / 32)}s`
        );
    });
}

updateVideoTitle();
window.addEventListener('resize', () => updateVideoTitle(currentVideoTitleSource));

// ! Utility: cookies (permanent)
function getCookie(name) {
    return localStorage.getItem(name) || null;
}

function setCookie(name, value) {
    localStorage.setItem(name, value);
}

function escapeHtml(string) {
    return String(string || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function toggleElement(element, enable=true) {
    if (enable) {
        element.style.display = '';
    } else {
        element.style.display = 'none';
    }
}

function restartControlFadeTimer() {
    clearTimeout(controlTimeout);
    controlTimeout = setTimeout(hideControls, CONTROL_FADE_DELAY);
}

function closeControlDropdowns(exceptDropdown = null) {
    const dropdownPairs = [
        [speedBtn, speedDropdown],
        [videoFileBtn, videoDropdown],
        [subtitleBtn, subtitleDropdown],
        [livestreamStopBtn, livestreamStopDropdown]
    ];

    dropdownPairs.forEach(([button, dropdown]) => {
        if (dropdown !== exceptDropdown) dropdown.classList.remove('show');
        button.setAttribute('aria-expanded', dropdown.classList.contains('show') ? 'true' : 'false');
    });
}

function toggleControlDropdown(button, dropdown) {
    const shouldOpen = !dropdown.classList.contains('show');
    closeControlDropdowns(shouldOpen ? dropdown : null);
    dropdown.classList.toggle('show', shouldOpen);
    button.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    showControls();
}

function updateSpeedDropdown() {
    playerSetSpeed(currentSpeed);
    speedDropdown.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.dataset.speed) === currentSpeed);
    });
}

speedBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleControlDropdown(speedBtn, speedDropdown);
});

videoFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleControlDropdown(videoFileBtn, videoDropdown);
});

livestreamStopBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleControlDropdown(livestreamStopBtn, livestreamStopDropdown);
});

livestreamLayoutBtn.addEventListener('click', () => {
    livestreamLayout = livestreamLayout === 'focus' ? 'grid' : 'focus';
    renderLivestreams();
    showControls();
});

livestreamFilmstrip.addEventListener('dblclick', event => {
    if (event.target !== livestreamFilmstrip || livestreamLayout !== 'focus') return;
    livestreamLayout = 'grid';
    renderLivestreams();
    showControls();
});

livestreamStopList.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-stream-id]');
    if (!button) return;

    const stream = livestreams.get(button.dataset.streamId);
    if (!stream) return;
    const name = stream.user.name || 'this user';
    if (!confirm(`Are you sure you want to stop ${name}'s livestream? This will end it for everyone in this room.`)) return;

    livestreamStopDropdown.classList.remove('show');
    livestreamStopBtn.setAttribute('aria-expanded', 'false');
    try {
        await requestLivestreamStop(stream.sid);
    } catch (error) {
        alert(error.message || 'Could not stop that livestream.');
    }
});

document.addEventListener('click', (e) => {
    if (!speedControls.contains(e.target)) {
        speedDropdown.classList.remove('show');
        speedBtn.setAttribute('aria-expanded', 'false');
    }

    if (!videoControls.contains(e.target)) {
        videoDropdown.classList.remove('show');
        videoFileBtn.setAttribute('aria-expanded', 'false');
    }

    if (!subtitleControls.contains(e.target)) {
        subtitleDropdown.classList.remove('show');
        subtitleBtn.setAttribute('aria-expanded', 'false');
    }

    if (!livestreamStopControls.contains(e.target)) {
        livestreamStopDropdown.classList.remove('show');
        livestreamStopBtn.setAttribute('aria-expanded', 'false');
    }
});

speedDropdown.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        const speed = parseFloat(btn.dataset.speed);
        socket.emit('playbackspeed', { room: ROOM_ALIAS, speed: speed, doer: currentUser.name});
        speedDropdown.classList.remove('show');
        speedBtn.setAttribute('aria-expanded', 'false');
        restartControlFadeTimer();
    });
});

videoDropdown.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', async () => {
        switch (btn.dataset.action) {
            case 'local':
                videoFileInput.value = '';
                videoFileInput.click();
                break;
            
            case 'url':
                const fileUrl = prompt('Enter your online video URL (YouTube supported):');
                if (fileUrl !== null && fileUrl.trim() !== '') {
                    const youtubeId = getYouTubeVideoId(fileUrl);

                    if (youtubeId !== false) {
                        // ! YouTube source override: Spawn the iframe player
                        startYouTubePlayback(youtubeId);
                        showToast("Loading YouTube video...");
                    
                    } else {
                        // ? Normal source: Set the videoPlayer's src to the URL
                        if (isPlayingYouTube) stopYouTubePlayback();

                        updateVideoTitle(fileUrl);
                        videoFileInput.value = '';
                        videoPlayer.src = fileUrl;
                        videoPlayer.load();
                        showToast("Loading new URL source...");
                    }

                    videoFileInput.value = '';
                    socket.emit('videoState', { room: ROOM_ALIAS });
                    socket.emit('userVideoLoaded', { room: ROOM_ALIAS, doer: currentUser.name, locally: false});
                }
                break;
            
            case 'screen':
                await startLivestream('screen');
                break;
            
            case 'camera':
                await startLivestream('camera');
                break;

            case 'stop-livestream':
                await stopOwnLivestream();
                break;
        }

        videoDropdown.classList.remove('show');
        videoFileBtn.setAttribute('aria-expanded', 'false');
        restartControlFadeTimer();
    });
});

function waitForLivestreamIceGathering(peerConnection) {
    if (peerConnection.iceGatheringState === 'complete') return Promise.resolve();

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

function requestLivestreamMediaSession(role, sid) {
    return new Promise((resolve, reject) => {
        socket.emit('livestream_mediamtx_session', { room: currentRoom, role, sid }, response => {
            if (!response || !response.ok) {
                reject(new Error((response && response.message) || 'Livestream relay rejected the connection.'));
                return;
            }
            resolve(response.media);
        });
    });
}

function livestreamAuthorization(media) {
    return `Basic ${btoa(`${media.username}:${media.password}`)}`;
}

async function createLivestreamMediaSession(media, { tracks = [], receiveKinds = [], onTrack } = {}) {
    const peerConnection = new RTCPeerConnection({ iceServers: [], bundlePolicy: 'max-bundle' });
    let resource = null;
    try {
        for (const track of tracks) {
            const transceiver = peerConnection.addTransceiver(track, { direction: 'sendonly' });
            try {
                if (track.kind === 'video') await applyLivestreamSenderQuality(transceiver.sender);
                if (track.kind === 'audio') await applyLivestreamAudioQuality(transceiver.sender);
            } catch (error) {
                console.warn(`Could not apply the preferred livestream ${track.kind} quality; using the browser default.`, error);
            }
        }
        for (const kind of receiveKinds) peerConnection.addTransceiver(kind, { direction: 'recvonly' });
        if (onTrack) peerConnection.addEventListener('track', onTrack);

        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        await waitForLivestreamIceGathering(peerConnection);
        const response = await fetch(media.endpoint, {
            method: 'POST',
            headers: {
                'Authorization': livestreamAuthorization(media),
                'Content-Type': 'application/sdp'
            },
            body: peerConnection.localDescription.sdp
        });
        if (!response.ok) {
            throw new Error(`Media relay returned ${response.status}.`);
        }
        const location = response.headers.get('location');
        resource = location
            ? new URL(location, new URL(media.endpoint, window.location.origin)).toString()
            : null;
        await peerConnection.setRemoteDescription({ type: 'answer', sdp: await response.text() });
        return { peerConnection, resource, media };
    } catch (error) {
        closeLivestreamMediaSession({ peerConnection, resource, media });
        throw error;
    }
}

function closeLivestreamMediaSession(session) {
    if (!session) return;
    session.peerConnection.close();
    if (session.resource) {
        fetch(session.resource, {
            method: 'DELETE',
            headers: { 'Authorization': livestreamAuthorization(session.media) }
        }).catch(() => {});
    }
}

function reserveLivestream(kind) {
    return new Promise((resolve, reject) => {
        socket.emit('livestream_start', {
            room: currentRoom,
            kind,
            user: currentUser
        }, response => {
            if (!response || !response.ok) {
                reject(new Error((response && response.message) || 'Could not start livestream.'));
                return;
            }
            resolve(response.sid);
        });
    });
}

function requestLivestreamStop(sid) {
    return new Promise((resolve, reject) => {
        socket.emit('livestream_stop', { room: currentRoom, sid }, response => {
            if (!response || !response.ok) {
                reject(new Error((response && response.message) || 'Could not stop livestream.'));
                return;
            }
            resolve();
        });
    });
}

function stopOwnLivestream() {
    const ownStream = [...livestreams.values()].find(stream => stream.role === 'publisher');
    if (!ownStream) return;
    return requestLivestreamStop(ownStream.sid).catch(error => {
        alert(error.message || 'Could not stop your livestream.');
    });
}

function setLivestreamActive(active) {
    const wasActive = livestreamActive;
    livestreamActive = active;
    videoContainer.classList.toggle('livestream-active', active);

    toggleElement(mainControls, !active);
    toggleElement(bottomControls, !active);
    toggleElement(speedBtn, !active);
    toggleElement(subtitleBtn, !active);
    toggleElement(syncBtn, !active);
    toggleElement(muteUnmuteBtn, !active);
    toggleElement(videoTitle, !active);
    toggleElement(subtitleDisplay, !active);
    toggleElement(livestreamStopControls, active);
    toggleElement(livestreamLayoutBtn, active && livestreams.size > 1);

    if (active) {
        if (!wasActive) {
            videoPlayer.pause();
            if (isPlayingYouTube) stopYouTubePlayback();
            closeControlDropdowns();
        }
    } else {
        livestreamStage.classList.remove('is-active', 'is-focus', 'is-grid', 'has-filmstrip');
        livestreamPrimary.replaceChildren();
        livestreamFilmstrip.replaceChildren();
        livestreamGrid.replaceChildren();
    }

    syncLivestreamSourceMenu();
    updateLivestreamStopMenu();
}

function syncLivestreamSourceMenu() {
    const isPublishing = [...livestreams.values()].some(stream => stream.role === 'publisher');
    toggleElement(screenShareBtn, !isPublishing);
    toggleElement(cameraShareBtn, !isPublishing);
    toggleElement(stopOwnLivestreamBtn, isPublishing);
}

function updateLivestreamStopMenu() {
    livestreamStopList.replaceChildren();
    for (const stream of livestreams.values()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.streamId = stream.sid;
        button.textContent = `${stream.user.name || 'Guest'}${stream.role === 'publisher' ? ' (you)' : ''}`;
        
        livestreamStopList.appendChild(button);
    }
}

function getLivestreamVideoConstraints() {
    return {
        width: { ideal: LIVESTREAM_QUALITY.width },
        height: { ideal: LIVESTREAM_QUALITY.height },
        frameRate: {
            ideal: LIVESTREAM_QUALITY.frameRate,
            max: LIVESTREAM_QUALITY.frameRate
        }, 
        facingMode: "environment" // ? Prefer back-facing camera (for mobiles)
    };
}

async function applyLivestreamSenderQuality(sender) {
    const parameters = sender.getParameters();
    if (!parameters.encodings || !parameters.encodings.length) parameters.encodings = [{}];

    parameters.encodings[0].maxBitrate = LIVESTREAM_QUALITY.videoBitrate;
    parameters.encodings[0].maxFramerate = LIVESTREAM_QUALITY.frameRate;
    await sender.setParameters(parameters);
}

async function applyLivestreamAudioQuality(sender) {
    const parameters = sender.getParameters();
    if (!parameters.encodings || !parameters.encodings.length) parameters.encodings = [{}];

    parameters.encodings[0].maxBitrate = LIVESTREAM_QUALITY.audioBitrate;
    await sender.setParameters(parameters);
}

function createLivestreamRecord({ sid, kind, user, role, stream }) {
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.srcObject = stream;

    const tile = document.createElement('article');
    tile.className = 'livestream-tile';
    tile.dataset.streamId = sid;
    tile.appendChild(video);

    const label = document.createElement('div');
    label.className = 'livestream-tile-label';

    const name = document.createElement('span');
    name.className = 'livestream-streamer-name';
    name.textContent = user.name || 'Guest';
    
    const muteButton = document.createElement('button');
    muteButton.className = 'livestream-mute-btn';
    muteButton.type = 'button';

    const muteIcon = document.createElement('img');
    muteIcon.alt = '';
    muteButton.appendChild(muteIcon);

    muteButton.addEventListener('click', event => {
        event.stopPropagation();
        const record = livestreams.get(sid);
        if (!record) return;

        record.userMuted = !record.userMuted;
        if (record.role === 'publisher') {
            record.stream.getAudioTracks().forEach(track => {
                track.enabled = !record.userMuted;
            });
        }
        updateLivestreamAudio();
    });

    label.append(name, muteButton);
    tile.appendChild(label);
    tile.addEventListener('click', event => {
        if (event.target.closest('button')) return;
        focusedLivestreamId = sid;

        if (livestreamLayout === 'grid') livestreamLayout = 'focus';
        renderLivestreams();
    });

    return {
        sid,
        kind,
        user,
        role,
        stream,
        video,
        tile,
        muteButton,
        muteIcon,
        userMuted: false,
        session: null
    };
}

function updateLivestreamAudio() {
    for (const record of livestreams.values()) {
        if (record.connectionFailed) continue;

        const modeMuted = livestreamLayout === 'focus' && record.sid !== focusedLivestreamId;
        const ownStream = record.role === 'publisher';
        const muted = ownStream || record.userMuted || modeMuted;

        record.video.muted = muted;
        record.muteIcon.src = `/static/images/${muted ? 'mute' : 'unmute'}.png`;
        record.muteButton.setAttribute(
            'aria-label',
            `${record.userMuted ? 'Unmute' : 'Mute'} ${record.user.name || 'Guest'}'s livestream audio`
        );

        record.muteButton.title = record.muteButton.getAttribute('aria-label');
        if (!record.video.paused) continue;
        
        record.video.play().catch(() => {
            record.userMuted = true;
            record.video.muted = true;
            record.muteIcon.src = '/static/images/mute.png';
            
            record.muteButton.setAttribute('aria-label', `Unmute ${record.user.name || 'Guest'}'s livestream audio`);
            record.muteButton.title = record.muteButton.getAttribute('aria-label');
        });
    }
}

function showLivestreamConnectionError(record) {
    if (!livestreams.has(record.sid) || record.connectionFailed) return;
    closeLivestreamMediaSession(record.session);

    record.session = null;
    record.connectionFailed = true;
    record.stream.getTracks().forEach(track => track.stop());

    record.video.pause();
    record.video.srcObject = null;
    record.video.hidden = true;

    const message = document.createElement('div');
    message.className = 'livestream-unavailable';
    message.textContent = 'Stream unavailable';
    record.tile.appendChild(message);
}

function renderLivestreams() {
    if (!livestreams.size) {
        focusedLivestreamId = null;
        livestreamLayout = 'focus';
        setLivestreamActive(false);
        return;
    }

    setLivestreamActive(true);
    if (!livestreams.has(focusedLivestreamId)) {
        focusedLivestreamId = livestreams.keys().next().value;
    }

    livestreamStage.classList.add('is-active');
    livestreamStage.classList.toggle('is-focus', livestreamLayout === 'focus');
    livestreamStage.classList.toggle('is-grid', livestreamLayout === 'grid');
    livestreamStage.classList.toggle('has-filmstrip', livestreamLayout === 'focus' && livestreams.size > 1);

    livestreamPrimary.replaceChildren();
    livestreamFilmstrip.replaceChildren();
    livestreamGrid.replaceChildren();

    for (const record of livestreams.values()) {
        record.tile.classList.remove('is-focused', 'is-thumbnail');
        if (livestreamLayout === 'grid') {
            livestreamGrid.appendChild(record.tile);
        
        } else if (record.sid === focusedLivestreamId) {
            record.tile.classList.add('is-focused');
            livestreamPrimary.appendChild(record.tile);
        
        } else {
            record.tile.classList.add('is-thumbnail');
            livestreamFilmstrip.appendChild(record.tile);
        }
    }

    livestreamLayoutBtn.textContent = livestreamLayout === 'focus' ? 'Grid' : 'Focus';
    const nextLayout = livestreamLayout === 'focus' ? 'grid' : 'focused';

    livestreamLayoutBtn.setAttribute('aria-label', `Switch to ${nextLayout} layout`);
    livestreamLayoutBtn.title = `Switch to ${nextLayout} layout`;

    toggleElement(livestreamLayoutBtn, livestreams.size > 1);
    updateLivestreamAudio();
}

async function startLivestream(kind) {
    if ([...livestreams.values()].some(stream => stream.role === 'publisher')) {
        alert('You already have a livestream in this room.');
        return;
    }

    if (!socket.connected || !window.RTCPeerConnection || !navigator.mediaDevices) {
        alert('This browser does not support WebRTC livestreaming.');
        return;
    }

    if (kind === 'screen' && !navigator.mediaDevices.getDisplayMedia) {
        alert('Screen sharing is not supported on this browser.');
        return;
    }

    if (kind === 'camera' && !navigator.mediaDevices.getUserMedia) {
        alert('Camera sharing is not supported on this browser.');
        return;
    }

    let stream;
    let streamSid;
    try {
        const video = getLivestreamVideoConstraints();
        stream = kind === 'screen'
            ? await navigator.mediaDevices.getDisplayMedia({ video, audio: true })
            : await navigator.mediaDevices.getUserMedia({
                video,
                audio: {
                    channelCount: { ideal: 2 },
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });
        streamSid = await reserveLivestream(kind);
    
    } catch (error) {
        if (stream) stream.getTracks().forEach(track => track.stop());
        alert(`${kind === 'screen' ? 'Screen' : 'Camera'} sharing could not start.\n${error.message || error}`);
        return;
    }

    const record = createLivestreamRecord({
        sid: streamSid,
        kind,
        user: currentUser,
        role: 'publisher',
        stream
    });

    livestreams.set(streamSid, record);
    focusedLivestreamId = streamSid;
    renderLivestreams();

    const videoTrack = stream.getVideoTracks()[0];
    videoTrack.addEventListener('ended', () => {
        if (livestreams.has(streamSid)) requestLivestreamStop(streamSid).catch(error => {
            alert(error.message || 'Could not stop your livestream.');
        });
    }, { once: true });

    try {
        stream.getVideoTracks().forEach(track => {
            track.contentHint = kind === 'screen' ? 'detail' : 'motion';
        });

        const media = await requestLivestreamMediaSession('publisher', streamSid);
        if (!livestreams.has(streamSid)) return;

        const session = await createLivestreamMediaSession(media, { tracks: stream.getTracks() });
        if (!livestreams.has(streamSid)) {
            closeLivestreamMediaSession(session);
            return;
        }

        record.session = session;
        record.session.peerConnection.addEventListener('connectionstatechange', () => {
            if (livestreams.has(streamSid) && record.session.peerConnection.connectionState === 'failed') {
                alert('The livestream connection to the relay failed.');

                requestLivestreamStop(streamSid).catch(error => {
                    alert(error.message || 'Could not stop your livestream.');
                });
            }
        });

        socket.emit('livestream_mediamtx_ready', { room: currentRoom }, response => {
            if (!response || !response.ok) {
                alert((response && response.message) || 'The server could not activate your livestream.');

                requestLivestreamStop(streamSid).catch(error => {
                    alert(error.message || 'Could not stop your livestream.');
                });
            }
        });
    
    } catch (error) {
        alert(`The livestream connection failed.\n${error.message || error}`);

        requestLivestreamStop(streamSid).catch(stopError => {
            alert(stopError.message || 'Could not stop your livestream.');
        });
    }
}

async function joinLivestream(streamInfo) {
    if (!streamInfo || !streamInfo.sid || livestreams.has(streamInfo.sid)) return;
    if (!window.RTCPeerConnection) {
        alert('This browser does not support WebRTC livestreaming.');
        return;
    }

    const remoteStream = new MediaStream();
    const record = createLivestreamRecord({
        ...streamInfo,
        role: 'viewer',
        stream: remoteStream
    });

    livestreams.set(record.sid, record);
    if (!focusedLivestreamId) focusedLivestreamId = record.sid;
    renderLivestreams();

    try {
        const media = await requestLivestreamMediaSession('viewer', record.sid);
        if (!livestreams.has(record.sid)) return;
        
        record.session = await createLivestreamMediaSession(media, {
            receiveKinds: ['video', 'audio'],
            onTrack: event => {
                if (!livestreams.has(record.sid)) return;
                remoteStream.addTrack(event.track);
                updateLivestreamAudio();
            }
        });

        if (!livestreams.has(record.sid)) {
            closeLivestreamMediaSession(record.session);
            return;
        }

        record.session.peerConnection.addEventListener('connectionstatechange', () => {
            if (livestreams.has(record.sid) && record.session.peerConnection.connectionState === 'failed') {
                showLivestreamConnectionError(record);
                alert('The livestream connection to the relay failed.');
            }
        });
    
    } catch (error) {
        if (livestreams.has(record.sid)) {
            showLivestreamConnectionError(record);
            alert(`The livestream could not be joined.\n${error.message || error}`);
        }
    }
}

function removeLivestream(sid) {
    const record = livestreams.get(sid);
    if (!record) return;

    const wasActive = livestreamActive;
    livestreams.delete(sid);
    closeLivestreamMediaSession(record.session);

    record.stream.getTracks().forEach(track => track.stop());
    record.video.pause();
    record.video.srcObject = null;

    renderLivestreams();
    updateLivestreamStopMenu();
    syncLivestreamSourceMenu();

    if (wasActive && !livestreams.size) {
        videoPlayer.load();
        if (socket.connected) socket.emit('videoState', { room: ROOM_ALIAS });
    }
}

function parseSrt(srt) {
    const normalized = srt
        .replace(/^\uFEFF/, '')
        .replace(/\r\n?/g, '\n');

    const regex = /(\d+)\s+(\d{2}:\d{2}:\d{2},\d{3})\s-->\s(\d{2}:\d{2}:\d{2},\d{3})\s+([\s\S]+?)(?=\n\s*\n|$)/g;
    let match;

    while ((match = regex.exec(normalized)) !== null) {
        subtitles.push({
            id: match[1],
            start: timeToSeconds(match[2].replace(',', '.')),
            end: timeToSeconds(match[3].replace(',', '.')),
            text: match[4].replace(/\n/g, '<br>')
        });
    }
}

function findSubtitle(second) {
    if (!subtitlesHidden) {
        for (let i = 0; i < subtitles.length; i++) {
            const sub = subtitles[i];
            if (second >= sub.start && second <= sub.end) {
                return sub.text;
            }
        }
    }
    return "";
}

function timeToSeconds(time) {
    const parts = time.split(':');
    return parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
}

function loadSubtitles() {
    fetch(`/room/${ROOM_ALIAS}/files/sub.srt`)
        .then(response => response.text())
        .then(data => {
            if (data.length !== subtitleSize) {
                subtitles = [];
                subtitleSize = data.length;
                parseSrt(data);
            }
            
        })
        .catch(error => console.error('Error loading subtitles:', error));
}

function emitVideoTime() {
    if (livestreamActive) return;

    if(playerGetCurrentTime() != lastEmittedVideoTime) {
        socket.emit('userVideoTime', { room: ROOM_ALIAS, time: playerGetCurrentTime(), user: currentUser.name});
        lastEmittedVideoTime = playerGetCurrentTime();
    }
}

function displayServerTime() {
    if(!playerIsPaused() && serverTime != 0) {
        gstDisplay.textContent = `±${formatTime(serverTime + 3)}`;
        serverTime += 1;
    } else {
        gstDisplay.textContent = `Last Server Time: ±${formatTime(serverTime)}`;
    }
}

async function getFFmpeg() {
    if (!ffmpeg) {
        ffmpeg = new FFmpeg();

        await ffmpeg.load({
            coreURL: "./ffmpeg-core.js",
            wasmURL: "./ffmpeg-core.wasm"
        });
    }

    return ffmpeg;
}

async function updateSubtitlesFromVideo() {
    const videoSrc = videoPlayer.currentSrc || videoPlayer.src;

    if (!videoSrc) {
        showToast("No video is playing right now.");
        return;
    }

    if (videoSrc.startsWith("http")) {
        showToast("Sending an online extraction request to the server", 2000);

        // ? Ask the server to get the videoSrc's subtitles
        socket.emit('extractSubtitles', { room: ROOM_ALIAS, videoUrl: videoSrc, doer: currentUser.name});

        return;
    }

    if (videoSrc.startsWith("blob")) {
        showToast("Initiating subtitle extractor...", 2000);

        let localFfmpeg;
        let subtitleFile;

        // ! Extracting the subtitles from video
        try {
            localFfmpeg = await getFFmpeg();

            await localFfmpeg.createDir("/work");
            await localFfmpeg.mount("WORKERFS", { files: [videoFileInput.files[0]] }, "/work");

            await localFfmpeg.exec([
                "-i", `/work/${videoFileInput.files[0].name}`,
                "-map", "0:s:0",
                "sub.srt"
            ]);

            const data = await localFfmpeg.readFile("sub.srt");

            subtitleFile = new File(
                [data],
                "sub.srt",
                { type: "application/x-subrip" }
            );
        }

        // ? The extract operation failed
        catch (err) {
            console.error(err);
            showToast("This video doesn't contain embedded (soft) subtitles.");
            return;
        }

        // ? Cleanup after the operation
        finally {
            if (localFfmpeg) {
                try { await localFfmpeg.unmount("/work"); } catch {}
                try { await localFfmpeg.deleteFile("sub.srt"); } catch {}

                await localFfmpeg.terminate();
                ffmpeg = null;
            }
        }


        // ? Try uploading the subtitle
        try {
            const formData = new FormData();
            formData.append("doer", currentUser.name);
            formData.append("subtitle", subtitleFile);

            const response = await fetch(`/upload-subtitle/${ROOM_ALIAS}`, {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Server returned ${response.status}`);
            }

            showToast("Embedded (Soft) Subtitles Uploaded");
        }

        // ? The upload operation failed
        catch (err) {
            console.error(err);
            showToast(`Error uploading subtitles: ${err.message}`);
        }

        return;
    }

    showToast("Unsupported video source.");
}

// ! =============================================
// ! YouTube iframe player override
// ! =============================================

function getYouTubeVideoId(input) {
    const ID_RE = /^[A-Za-z0-9_-]{11}$/;
    const trimmed = input.trim();

    // ? Support bare video IDs
    if (ID_RE.test(trimmed)) return trimmed;
    let url;

    try {
        url = new URL(trimmed);
    } catch {
        // ? Support protocol-less YouTube URLs like "youtube.com/watch?v=..."
        if (/^(?:(?:m\.)?youtube\.com|youtu\.be|music\.youtube\.com|youtube-nocookie\.com)\b/i.test(trimmed)) {
            try {
                url = new URL(`https://${trimmed}`);
            } catch {
                return false;
            }
        } else {
            return false;
        }
    }

    const host = url.hostname.toLowerCase().replace(/^www\./, "");

    if (host === "youtu.be") {
        const match = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
        return match ? match[1] : false;
    }

    if (
        host === "youtube.com" ||
        host === "m.youtube.com" ||
        host === "music.youtube.com" ||
        host === "youtube-nocookie.com"
    ) {
        // # /watch?v=...
        if (url.pathname === "/watch" || url.pathname === "/watch/") {
            const v = url.searchParams.get("v");
            if (v && ID_RE.test(v)) return v;
        }

        // # /shorts/..., /embed/..., /live/..., /v/..., /e/...
        const match = url.pathname.match(/^\/(?:shorts|embed|live|v|e)\/([^/?#]+)\/?$/);

        if (match && ID_RE.test(match[1])) {
            return match[1];
        }
    }

    return false;
}

function loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
        return Promise.resolve();
    }

    if (ytApiLoading) return ytApiLoading;

    ytApiLoading = new Promise((resolve) => {
        const previous = window.onYouTubeIframeAPIReady;

        window.onYouTubeIframeAPIReady = () => {
            if (typeof previous === 'function') previous();
            resolve();
        };

        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(script);
    });

    return ytApiLoading;
}

function ensureYouTubeContainer() {
    let frame = document.getElementById('ytPlayerFrame');

    if (!frame) {
        frame = document.createElement('div');
        frame.id = 'ytPlayerFrame';
        frame.style.position = 'absolute';
        frame.style.top = '0';
        frame.style.left = '0';
        frame.style.width = '100%';
        frame.style.height = '100%';
        frame.style.objectFit = 'cover';
        frame.style.backgroundColor = 'black';
        frame.style.display = 'none';
        frame.style.pointerEvents = 'none';
        videoContainer.insertBefore(frame, videoContainer.firstChild);
    }

    return frame;
}

function showYouTubeFrame(show) {
    ensureYouTubeContainer().style.display = show ? 'block' : 'none';
    videoPlayer.style.visibility = show ? 'hidden' : 'visible';
}

function ytApplyVolume() {
    if (!ytReady) return;
    ytPlayer.setVolume(ytMuted ? 0 : ytVolume);
    setCookie('muted', ytMuted ? '1' : '0');
    updateVolumeControls();
}

function ytCurrentVolumePercent() {
    return ytMuted ? 0 : ytVolume;
}

function ytSyncPlayerIcon() {
    let playing = false;

    if (ytReady && ytPlayer.getPlayerState) {
        const state = ytPlayer.getPlayerState();
        playing = state === YT.PlayerState.PLAYING || state === YT.PlayerState.BUFFERING;
    }

    playPauseImg.src = playing ? "/static/images/pause.png" : "/static/images/play.png";
}

function ytHandleStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING || event.data === YT.PlayerState.BUFFERING) {
        if (ytPlayer.getPlaybackRate() !== ytWantedSpeed) {
            ytPlayer.setPlaybackRate(ytWantedSpeed);
        }
        if (ytPlayer.isMuted() !== ytMuted) {
            if (ytMuted) {
                ytPlayer.mute();
            } else {
                ytPlayer.unMute();
                ytPlayer.setVolume(ytVolume);
            }
        }
    }

    ytSyncPlayerIcon();
}

// ? Main entry point: Spawn the YouTube player
async function startYouTubePlayback(videoId) {
    await loadYouTubeApi();
    const frame = ensureYouTubeContainer();

    if (ytPlayer) {
        isPlayingYouTube = true;
        showYouTubeFrame(true);
        ytPlayer.loadVideoById(videoId);
        ytSyncPlayerIcon();
        return;
    }

    ytPlayer = new YT.Player(frame, {
        videoId: videoId,
        playerVars: {
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1
        },
        events: {
            onReady: () => {
                ytReady = true;
                isPlayingYouTube = true;
                showYouTubeFrame(true);
                ytVolume = ytPlayer.getVolume() || 100;
                ytPlayer.setVolume(ytMuted ? 0 : ytVolume);
                if (ytMuted) ytPlayer.mute();
                ytPlayer.setPlaybackRate(ytWantedSpeed);
                ytSyncPlayerIcon();
                
                socket.emit('videoState', { room: ROOM_ALIAS });
                showToast("Successfuly Loaded Video");
                showToast("Double click to allow YouTube player interactions");

                updateVideoTitle(ytPlayer.getVideoData().title);
            },
            onStateChange: ytHandleStateChange
        }
    });
}

function stopYouTubePlayback() {
    if (ytPlayer) {
        try { ytPlayer.stopVideo(); } catch {}
    }

    isPlayingYouTube = false;
    showYouTubeFrame(false);
    playPauseImg.src = "/static/images/play.png";
}

// ! =============================================
// ! Player routing helpers (route to a source override or the normal player)
// ! =============================================

function playerPlay() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        if (ytReady) ytPlayer.playVideo();
    
    // ? Normal player
    } else {
        videoPlayer.play();
    }
}

function playerPause() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        if (ytReady) ytPlayer.pauseVideo();
    
    // ? Normal player
    } else {
        videoPlayer.pause();
    }
}

function playerSeek(time) {
    // ! Youtube source override
    if (isPlayingYouTube) {
        if (ytReady) ytPlayer.seekTo(time, true);
    
    // ? Normal player
    } else {
        videoPlayer.currentTime = time;
    }
}

function playerGetCurrentTime() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        return ytReady ? (ytPlayer.getCurrentTime() || 0) : 0;
    }
    
    // ? Normal player
    return videoPlayer.currentTime;
}

function playerGetDuration() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        return ytReady ? (ytPlayer.getDuration() || 0) : 0;
    }
    
    // ? Normal player
    return videoPlayer.duration;
}

function playerIsPaused() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        if (!ytReady || !ytPlayer.getPlayerState) return true;
        const state = ytPlayer.getPlayerState();
        return state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING;
    }
    
    // ? Normal player
    return videoPlayer.paused || videoPlayer.ended;
}

function playerGetVolume() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        return ytCurrentVolumePercent() / 100;
    }

    // ? Normal player
    return videoPlayer.volume;
}

function playerSetVolume(percent) {
    percent = Math.max(0, Math.min(100, percent));

    // ! Youtube source override
    if (isPlayingYouTube) {
        ytVolume = percent;
        ytMuted = percent === 0;
        ytApplyVolume();
    
    // ? Normal player
    } else {
        videoPlayer.volume = percent / 100;
        videoPlayer.muted = percent === 0;
        updateVolumeControls();
    }
}

function playerToggleMute() {
    // ! Youtube source override
    if (isPlayingYouTube) {
        ytMuted = !ytMuted;
        ytApplyVolume();
    
    // ? Normal player
    } else {
        videoPlayer.muted = !videoPlayer.muted;
        updateVolumeControls();
    }
}

function playerSetSpeed(speed) {
    currentSpeed = speed;

    // ! Youtube source override
    if (isPlayingYouTube) {
        ytWantedSpeed = speed;
        if (ytReady) ytPlayer.setPlaybackRate(speed);
    
    // ? Normal player
    } else {
        videoPlayer.playbackRate = speed;
    }
}

function playerTick() {
    // ? Drives UI (slider, clock, subtitles) from whichever player is active
    if (livestreamActive) return;

    const currentTime = playerGetCurrentTime();
    const duration = playerGetDuration();
    if (!duration) return;

    slider.max = duration;
    slider.value = currentTime;
    updateTrackBackground(currentTime, duration);
    currentTimeDisplay.textContent = formatTime(currentTime);
    durationTimeDisplay.textContent = formatTime(duration);

    const nextSub = findSubtitle(currentTime);
    if (nextSub !== lastSubtitleText) {
        lastSubtitleText = nextSub;
        subtitleDisplay.innerHTML = nextSub;
    }
}
setInterval(playerTick, 250);

subtitleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleControlDropdown(subtitleBtn, subtitleDropdown);
});

subtitleDropdown.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        switch (btn.dataset.action) {
            case 'local':
                document.getElementById('subtitleFileInput').value = '';
                document.getElementById('subtitleFileInput').click();
                break;
            
            case 'loaded':
                updateSubtitlesFromVideo();
                break;
            
            case 'hide':
                setTimeout(() => {
                    hideSubtitlesButton.style.display = 'none';
                    showSubtitlesButton.style.display = 'unset';
                }, 150);

                showToast("Subtitles are hidden now")
                subtitlesHidden = true;
                break;
            
            case 'show':
                setTimeout(() => {
                    hideSubtitlesButton.style.display = 'unset';
                    showSubtitlesButton.style.display = 'none';
                }, 150);
                
                showToast("Subtitles are shown now")
                subtitlesHidden = false;
                break;
        }
        subtitleDropdown.classList.remove('show');
        subtitleBtn.setAttribute('aria-expanded', 'false');
        restartControlFadeTimer();
    });
});

document.getElementById('subtitleFileInput').addEventListener('change', (event) => {
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('doer', currentUser.name);
    formData.append('subtitle', file);

    fetch(`/upload-subtitle/${ROOM_ALIAS}`, {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (response.status === 200) {
            showToast("Subtitles Uploaded");
        }
    })
    .then(data => console.log(data))
    .catch(error => showToast(`Error uploading subtitles: ${error}`));
});

socket.on('subtitleUpdated', () => {
    showToast("Refreshing Subtitles...", 1500);
    loadSubtitles();
});

function togglePlayback() {
    const action = playerIsPaused() ? 'play' : 'pause';
    socket.emit('playPause', { room: ROOM_ALIAS, status: action, doer: currentUser.name});
}

playPauseBtn.addEventListener('click', () => {
    togglePlayback();
});

muteUnmuteBtn.addEventListener('click', () => {
    playerToggleMute();
});

backwardBtn.addEventListener('click', () => {
    socket.emit('seek', { room: ROOM_ALIAS, time: Math.max(0, playerGetCurrentTime() - 15), doer: currentUser.name});
});

forwardBtn.addEventListener('click', () => {
    socket.emit('seek', { room: ROOM_ALIAS, time: Math.min(playerGetDuration(), playerGetCurrentTime() + 15), doer: currentUser.name});
});

syncBtn.addEventListener('click', () => {
    socket.emit('videoStateSync', { room: ROOM_ALIAS, doer: currentUser.name});
});

resetBtn.addEventListener('click', () => {
    if(confirm("This will reset the video's subtitle and time.\nare you sure?") == true) {
        socket.emit('videoReset', { room: ROOM_ALIAS, doer: currentUser.name});
    }
});

homeBtn.addEventListener('click', () => {
    window.parent.location.href = window.location.origin
});

fullscreenBtn.addEventListener('click', function(event) {
    event.stopPropagation();
    if (!document.fullscreenElement) {
        if (videoContainer.requestFullscreen) {
            videoContainer.requestFullscreen().then(() => {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(err => {
                        console.error('Orientation lock failed:', err);
                    });
                }
            });
        } else if (videoContainer.mozRequestFullScreen) {
            videoContainer.mozRequestFullScreen().then(() => {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(err => {
                        console.error('Orientation lock failed:', err);
                    });
                }
            });
        } else if (videoContainer.webkitRequestFullscreen) {
            videoContainer.webkitRequestFullscreen().then(() => {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(err => {
                        console.error('Orientation lock failed:', err);
                    });
                }
            });
        } else if (videoContainer.msRequestFullscreen) {
            videoContainer.msRequestFullscreen().then(() => {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(err => {
                        console.error('Orientation lock failed:', err);
                    });
                }
            });
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
});

videoFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        updateVideoTitle(file);
        // ! Remove YouTube source override when file input changes
        if (isPlayingYouTube) stopYouTubePlayback();

        const fileURL = URL.createObjectURL(file);
        videoPlayer.src = fileURL;
        videoPlayer.load();
        socket.emit('videoState', { room: ROOM_ALIAS });
        socket.emit('userVideoLoaded', { room: ROOM_ALIAS, doer: currentUser.name, locally: true});
        showToast("Loading new Local source...");
    }
});

videoPlayer.addEventListener('loadedmetadata', () => {
    showToast("Successfuly Loaded Video");
});

slider.addEventListener('input', () => {
    socket.emit('seek', { room: ROOM_ALIAS, time: slider.value, doer: currentUser.name});
    updateTrackBackground(slider.value, playerGetDuration())
    restartControlFadeTimer();
});

function updateTrackBackground(currentTime, duration) {
    trackTarget = currentTime / duration;
    
    if (animationsDisabled) {
        track.style.background = `linear-gradient(to right, #fff ${(trackTarget) * 100}%, #ffffff4d ${(trackTarget) * 100}%)`;
        return;
    }
    // ? If no animations allowed, just jump to the target

    if (trackAnimating) return;
    trackAnimating = true;

    function animate() {
        trackDisplayed += (trackTarget - trackDisplayed) * 0.3;

        const p = trackDisplayed * 100;
        track.style.background = trackPrefix + p + trackMid + p + "%)";

        if (Math.abs(trackTarget - trackDisplayed) > 0.005) {
            requestAnimationFrame(animate);
        } else {
            trackDisplayed = trackTarget;
            trackAnimating = false;
        }
    }

    // ! The code keeps requesting animations until the target is reached
    requestAnimationFrame(animate);
}

function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return (hours > 0 ? hours + ':' : '') + 
            (minutes < 10 ? '0' : '') + minutes + ':' + 
            (secs < 10 ? '0' : '') + secs;
}

socket.on('playbackspeed', (data) => {
    if (livestreamActive) return;

    currentSpeed = data.speed;
    updateSpeedDropdown();
});

socket.on('seek', (data) => {
    if (livestreamActive) return;

    if(Math.abs(playerGetCurrentTime() - data.time) >= 3) {
        playerSeek(data.time);
    }
});

socket.on('playPause', (data) => {
    if (livestreamActive) return;

    if (data.status == 'play') {
        playerPlay();
        playPauseImg.src = "/static/images/pause.png";
    } else {
        playerPause();
        playPauseImg.src = "/static/images/play.png";
    }
});

socket.on('videoState', (data) => {
    if (livestreamActive && !data.doer) return;
    if (livestreamActive) [...livestreams.keys()].forEach(removeLivestream);

    playerSeek(data.time);
    currentSpeed = data.speed;
    updateSpeedDropdown();

    if (data.status == 'play') {
        playerPlay();
        playPauseImg.src = "/static/images/pause.png";
    } else {
        playerPause();
        playPauseImg.src = "/static/images/play.png";
    }

    // ? If data.doer exists, the video is reset. Remove the subtitles and source overrides
    if(data.doer) {
        updateVideoTitle();
        subtitles = [];
        lastSubtitleText = null;
        subtitleSize = data.length;
        
        // ! Remove YouTube source override when the video is reset
        if (isPlayingYouTube) stopYouTubePlayback();
    }
});

socket.on('connect', () => {
    joinRoom();
});

function joinRoom() {
    socket.emit('join_room_video', {
        room: currentRoom,
        name: currentUser.name,
        avatar: currentUser.avatar,
        password: roomPassword
    });
}

socket.on('room_joined', (data) => {
    if (Array.isArray(data.livestreams) && data.livestreams.length) {
        data.livestreams.forEach(joinLivestream);
    } else {
        socket.emit('videoState', { room: ROOM_ALIAS });
    }
});

socket.on('livestream_started', (data) => {
    joinLivestream(data);
});

socket.on('livestream_stopped', (data) => {
    if (data && data.sid) removeLivestream(data.sid);
});

socket.on('disconnect', () => {
    [...livestreams.keys()].forEach(removeLivestream);
});

socket.on('videoStateSync', (data) => {
    if (livestreamActive) return;

    playerSeek(data.time);
    currentSpeed = data.speed;
    updateSpeedDropdown();
    if (data.status == 'play') {
        playerPlay();
        playPauseImg.src = "/static/images/pause.png";
    } else {
        playerPause();
        playPauseImg.src = "/static/images/play.png";
    }
});

socket.on('videoIntel', (data) => {
    serverTime = data.time;
    clientTime = playerGetCurrentTime();
    if (Math.abs(clientTime - serverTime) < 10) {
        socket.emit('updatetime', { room: ROOM_ALIAS, time: clientTime });
    } 
});

// ! If this is not an iframe, there is no iframe manager (container) to signal the incoming passwords. Handle it here just like how it is in chat app
if (window.self === window.top) {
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

    // ? No manual password set prompt in video player (to prevent clutter)
}

function getGraphemeCount(value) {
    if (Intl.Segmenter) {
        return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)).length;
    }

    return Array.from(value).length;
}

function showFloatingReaction(data) {
    const reaction = String(data.reaction || '').trim();
    if (!reaction) return;

    const user = {
        name: data.name || 'Guest',
        avatar: data.avatar || ''
    };
    const item = document.createElement('div');
    const bubble = document.createElement('div');
    const avatar = document.createElement('img');
    const content = document.createElement('span');
    const graphemeCount = getGraphemeCount(reaction);

    item.className = 'floating-reaction';
    bubble.className = 'floating-reaction-bubble';
    avatar.className = 'floating-reaction-avatar';
    avatar.src = user.avatar || defaultAvatarAPI + escapeHtml(user.name);
    avatar.alt = '';
    content.className = 'floating-reaction-content';
    content.textContent = reaction;

    if (graphemeCount > 10) {
        item.classList.add('floating-reaction-dense');
    } else if (graphemeCount > 5) {
        item.classList.add('floating-reaction-compact');
    }

    bubble.append(avatar, content);
    item.appendChild(bubble);
    floatingReactionLayer.appendChild(item);

    const availableRightSpace = Math.max(12, videoContainer.clientWidth - item.offsetWidth - 12);
    const rightSectionWidth = Math.min(videoContainer.clientWidth * 0.28, 120);
    const randomRight = 12 + Math.random() * Math.min(rightSectionWidth, availableRightSpace - 12);
    const duration = 4600 + Math.random() * 1200;
    const leftSpace = videoContainer.clientWidth - item.offsetWidth - randomRight;
    const minimumDrift = Math.max(-38, 8 - leftSpace);
    const maximumDrift = Math.min(20, randomRight - 8);
    const drift = minimumDrift + Math.random() * (maximumDrift - minimumDrift);

    item.style.setProperty('--reaction-right', `${randomRight}px`);
    item.style.setProperty('--reaction-duration', `${duration}ms`);
    item.style.setProperty('--reaction-rise', `${-(180 + Math.random() * 90)}px`);
    item.style.setProperty('--reaction-drift', `${drift}px`);
    item.style.setProperty('--wobble-duration', `${1000 + Math.random() * 500}ms`);
    item.style.setProperty('--wobble-left', `${-(2 + Math.random() * 4)}px`);
    item.style.setProperty('--wobble-right', `${2 + Math.random() * 4}px`);

    while (floatingReactionLayer.children.length > 12) {
        floatingReactionLayer.firstElementChild.remove();
    }

    item.addEventListener('animationend', () => item.remove(), { once: true });
}

socket.on('floating_reaction', (data) => {
    showFloatingReaction(data);
});

function getIntel() {
    if(socket.connected && !livestreamActive) {
        socket.emit('videoIntel', { room: ROOM_ALIAS });
    }
}
setInterval(getIntel, 5000);

function controlsAreVisible() {
    return videoContainer.classList.contains('controls-visible');
}

function toggleControls() {
    controlsAreVisible() ? hideControls() : showControls();
}

function showControls() {
    videoContainer.classList.add('controls-visible');
    restartControlFadeTimer();

    if (window.parent && window.parent !== window) {
        window.parent.postMessage({
            type: 'videoActivity',
        }, '*');
    }
}

function hideControls() {
    clearTimeout(controlTimeout);
    closeControlDropdowns();
    videoContainer.classList.remove('controls-visible');
}

function togglePlaybackFromInput() {
    togglePlayback();
    showControls();
}

function updateVolumeControls() {
    const muted = 
        isPlayingYouTube ? ytMuted : 
        (videoPlayer.muted || videoPlayer.volume === 0);
    
    const volumePercent = Math.round(playerGetVolume() * 100);
    
    const icon = muted ? "/static/images/mute.png" : "/static/images/unmute.png";
    muteUnmuteImg.src = icon;
    muteUnmuteBtn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');

    volumeGestureIcon.src = icon;
    volumeGestureFill.style.height = `${volumePercent}%`;
    volumeGestureValue.textContent = Number(volumePercent);
}

function showVolumeGestureIndicator() {
    clearTimeout(volumeIndicatorTimeout);
    volumeGestureIndicator.classList.add('visible');
}

function hideVolumeGestureIndicator() {
    clearTimeout(volumeIndicatorTimeout);
    volumeIndicatorTimeout = setTimeout(() => {
        volumeGestureIndicator.classList.remove('visible');
    }, 750);
}

function isPlayerControlTarget(target) {
    return target instanceof Element &&
        Boolean(target.closest('.player-overlay, .volume-gesture-indicator'));
}

function handlePlayerClick(event) {
    if (isPlayerControlTarget(event.target)) {
        restartControlFadeTimer();
        return;
    }

    if (livestreamActive) {
        showControls();
        return;
    }

    if (isPhone || Date.now() < suppressClickUntil) return;

    clearTimeout(tapTimeout);
    tapTimeout = setTimeout(toggleControls, DOUBLE_TAP_DELAY);
}

function handlePlayerDoubleClick(event) {
    if (livestreamActive) return;

    // ! Youtube source override to allow temporary interaction
    if (isPlayingYouTube) {
        const ytPlayerFrame = document.getElementById('ytPlayerFrame');

        if (ytPlayerFrame) {
            ytPlayerFrame.style.pointerEvents = 'auto';

            setTimeout(() => {
                ytPlayerFrame.style.pointerEvents = 'none';
            }, 1500);
        }
    }

    if (isPlayerControlTarget(event.target) || isPhone) return;
    event.preventDefault();

    clearTimeout(tapTimeout);
    togglePlaybackFromInput();
}

function handlePlayerTouchStart(event) {
    if (!isPhone || event.touches.length !== 1) return;

    const touch = event.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    touchStartVolume = playerGetVolume();
    
    touchStartedOnControls = isPlayerControlTarget(event.target);
    volumeGestureActive = false;

    if (livestreamActive && !touchStartedOnControls) {
        showControls();
        return;
    }

    if (touchStartedOnControls) restartControlFadeTimer();
}

function handlePlayerTouchMove(event) {
    if (!isPhone || livestreamActive || touchStartedOnControls || event.touches.length !== 1) return;

    const touch = event.touches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;
    const rect = videoContainer.getBoundingClientRect();
    const startedOnVolumeSide = touchStartX <= rect.left + rect.width * (1 - VOLUME_SWIPE_SIDE_RATIO);

    if (!volumeGestureActive) {
        const isVerticalSwipe = Math.abs(deltaY) > VOLUME_SWIPE_START && Math.abs(deltaY) > Math.abs(deltaX) * 1.15;
        if (!startedOnVolumeSide || !isVerticalSwipe) return;
        volumeGestureActive = true;
        clearTimeout(tapTimeout);
    }

    event.preventDefault();
    const swipeRange = Math.max(rect.height * 0.65, 180);
    const nextVolume = Math.max(0, Math.min(1, touchStartVolume - deltaY / swipeRange));
    playerSetVolume(nextVolume * 100);
    showVolumeGestureIndicator();
}

function adjustDesktopVolume(direction) {
    const currentVolume = playerGetVolume();
    
    const nextVolume = Math.max(0, Math.min(1, currentVolume + direction * DESKTOP_VOLUME_STEP));
    playerSetVolume(nextVolume * 100);

    showVolumeGestureIndicator();
    hideVolumeGestureIndicator();
    restartControlFadeTimer();
}

function handlePlayerWheel(event) {
    if (livestreamActive) return;
    if (isPhone || isPlayerControlTarget(event.target)) return;

    event.preventDefault();
    adjustDesktopVolume(event.deltaY < 0 ? 1 : -1);
}

function handlePlayerTouchEnd(event) {
    if (!isPhone || touchStartedOnControls || event.changedTouches.length !== 1) return;
    if (livestreamActive) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;
    const moved = Math.hypot(deltaX, deltaY);

    if (volumeGestureActive) {
        suppressClickUntil = Date.now() + 400;
        hideVolumeGestureIndicator();
        return;
    }

    if (moved > TAP_MOVEMENT_LIMIT) return;

    const now = Date.now();
    const isDoubleTap = now - lastTapTime <= DOUBLE_TAP_DELAY &&
        Math.hypot(touch.clientX - lastTapX, touch.clientY - lastTapY) <= 36;

    suppressClickUntil = now + 400;
    clearTimeout(tapTimeout);

    if (isDoubleTap) {
        lastTapTime = 0;
        togglePlaybackFromInput();
        return;
    }

    lastTapTime = now;
    lastTapX = touch.clientX;
    lastTapY = touch.clientY;
    toggleControls();
}

function handlePlayerKeydown(event) {
    if (isPhone || livestreamActive) return;

    const target = event.target;
    const isEditableTarget = target.matches('input, textarea, select, button') || target.isContentEditable;
    if (isEditableTarget) return;

    const keyActions = {
        Space: togglePlaybackFromInput,
        KeyM: () => muteUnmuteBtn.click(),
        ArrowLeft: () => backwardBtn.click(),
        ArrowRight: () => forwardBtn.click(),
        ArrowUp: () => adjustDesktopVolume(1),
        ArrowDown: () => adjustDesktopVolume(-1)
    };
    const action = keyActions[event.code];

    if (!action) return;

    event.preventDefault();
    action();
}

videoContainer.addEventListener('click', handlePlayerClick);
videoContainer.addEventListener('dblclick', handlePlayerDoubleClick);
videoContainer.addEventListener('touchstart', handlePlayerTouchStart, { passive: true });
videoContainer.addEventListener('touchmove', handlePlayerTouchMove, { passive: false });
videoContainer.addEventListener('touchend', handlePlayerTouchEnd, { passive: true });
videoContainer.addEventListener('wheel', handlePlayerWheel, { passive: false });

videoContainer.addEventListener('mousemove', () => {
    if (isPhone) return;

    const now = performance.now();
    if (now - lastMouseMoveTime > 250) {
        lastMouseMoveTime = now;
        showControls();
    }
});

videoContainer.addEventListener('mouseleave', () => {
    if (!isPhone) hideControls();
});

videoContainer.addEventListener('pointerdown', (event) => {
    if (isPlayerControlTarget(event.target)) restartControlFadeTimer();
});

document.addEventListener('keydown', handlePlayerKeydown);

updateVolumeControls();
showControls();

loadSubtitles();
//setInterval(loadSubtitles, 10000); Too much overhead
setInterval(emitVideoTime, 1000);
setInterval(displayServerTime, 1000);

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
    showToast("Load a video by pressing the 📄Video icon above", 4000);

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

// ! Check for updates
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", event => {
        if (event.data.type === "VERSION") {
            setCookie('latestVersion', event.data.value);
        }
    });
}

// ! Message receiver: update user name when chat notifies of changes
window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;

    // # Update room password and try connecting again when the container sends a new password
    if (
        data.type === 'roomPassword' &&
        event.origin === window.location.origin &&
        event.source === window.parent &&
        typeof data.password === 'string'
    ) {
        if (roomPassword === data.password) return;
        roomPassword = data.password;
        socket.disconnect();
        socket.connect();
        return;
    }

    // # Update user name when chat notifies change of user data
    if (data.type === 'userDataUpdated') {
        if (data.userName) currentUser.name = data.userName;
        if (data.userAvatar) currentUser.avatar = data.userAvatar;

        socket.disconnect();
        socket.connect();
    }
});