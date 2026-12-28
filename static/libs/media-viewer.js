(function () {
    let modal;
    let session = 0;
    let cleanup = null;
    const isPhone = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    function ensureViewer() {
        if (modal) return;
        const style = document.createElement('style');
        style.id = 'media-viewer-styles';
        style.textContent = `
            #mediaModal { 
                position:fixed; inset:0; z-index:10000; display:flex; align-items:center; justify-content:center; 
                background:rgba(0,0,0,0); opacity:0; visibility:hidden; pointer-events:none; 
                transition:opacity 180ms cubic-bezier(0.16,1,0.3,1), background 180ms cubic-bezier(0.16,1,0.3,1), visibility 180ms; 
            }

            #mediaModal.active { 
                opacity:1; visibility:visible; pointer-events:auto; background:rgba(0,0,0,.78); 
            }

            #mediaModal .media-content { 
                position:relative; width:100%; height:100%; max-width:100%; max-height:100%; 
                border-radius:0; background:transparent; display:flex; flex-direction:column; padding:0; 
                opacity:0; transform:scale(0.93) translateY(20px); 
                transition:transform 180ms cubic-bezier(0.16,1,0.3,1), opacity 180ms cubic-bezier(0.16,1,0.3,1); 
            }

            #mediaModal.active .media-content { 
                opacity:1; transform:scale(1) translateY(0); 
            }

            #mediaModal .media-viewer-body { 
                flex:1; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; 
                background:linear-gradient(to bottom,rgba(0,0,0,0) 0%,rgba(0,0,0,.7) 15%,rgba(0,0,0,.95) 30%,#000 50%,rgba(0,0,0,.95) 70%,rgba(0,0,0,.7) 85%,rgba(0,0,0,0) 100%); 
            }

            #mediaModal .media-viewer-body img, #mediaModal .media-viewer-body video { 
                max-width:100%; max-height:100%; object-fit:contain; display:block; user-select:none; 
            }

            #mediaModal video::-webkit-media-controls-fullscreen-button {
                display: none !important;
            }

            #mediaModal .media-caption { 
                position:absolute; left:0; right:0; bottom:0; padding:12px 16px; color:white; font-size:16px; line-height:1.3; 
                max-height:40%; overflow:hidden; text-align:center; white-space:pre-line; pointer-events:none; 
                background:linear-gradient(to bottom,rgba(0,0,0,0) 0%,rgba(0,0,0,.7) 15%,rgba(0,0,0,.95) 30%,#000 50%,rgba(0,0,0,.95) 70%,rgba(0,0,0,.7) 85%,rgba(0,0,0,0) 100%); 
            }

            #mediaModal .media-caption.empty { background:transparent; }
            #mediaModal .media-close { 
                position:absolute; top:18px; right:18px; z-index:2; border:0; border-radius:50%; width:42px; height:42px; 
                background:rgba(30,30,30,.75); color:white; font-size:30px; cursor:pointer; 
                transition:color 150ms ease;
            }

            #mediaModal .media-close:hover { 
                color: red; 
            }

            #mediaModal .media-content.dragging { transition:none !important; }
            #mediaModal .media-placeholder { color:white; }
        `;

        (document.head || document.documentElement).appendChild(style);
        modal = document.createElement('div');
        modal.id = 'mediaModal';
        modal.innerHTML = `
        <div class="media-content">
            <div class="media-viewer-body">
                <button class="media-close" type="button" aria-label="Close">&times;</button>
                <div class="media-caption empty"></div>
            </div>
        </div>`;

        (document.body || document.documentElement).appendChild(modal);
        modal.addEventListener('click', event => { if (event.target === modal && !isPhone) closeMedia(); });
        modal.querySelector('.media-close').addEventListener('click', closeMedia);
        document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('active')) closeMedia(); });
        window.addEventListener('popstate', () => { if (modal.classList.contains('active')) closeMedia(); });
    }

    function closeMedia() {
        if (!modal || !modal.classList.contains('active')) return;
        const current = ++session;
        if (cleanup) { try { cleanup(); } catch (_) {} cleanup = null; }

        const content = modal.querySelector('.media-content');
        if (content) {
            content.style.transition = 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)';
            content.style.transform = 'scale(0.93) translateY(20px)';
            content.style.opacity = '0';
        }

        modal.classList.remove('active');

        setTimeout(() => {
            if (current !== session) return;
            const body = modal.querySelector('.media-viewer-body');
            body.querySelectorAll('img,video,.media-placeholder').forEach(node => node.remove());
            const caption = modal.querySelector('.media-caption');
            caption.innerHTML = '';
            caption.classList.add('empty');
            if (content) {
                content.style.transform = '';
                content.style.opacity = '';
                content.style.transition = '';
            }
        }, 180);
    }

    function showMedia(mediaUrl, mediaType, caption) {
        if (typeof document === 'undefined') return;
        ensureViewer();
        const viewerSession = ++session;
        if (cleanup) { try { cleanup(); } catch (_) {} cleanup = null; }
        const body = modal.querySelector('.media-viewer-body');
        const captionEl = modal.querySelector('.media-caption');
        const content = modal.querySelector('.media-content');
        body.querySelectorAll('img,video,.media-placeholder').forEach(node => node.remove());
        const type = ['none','gif','video','image'].includes(mediaType) ? mediaType : 'image';
        let element;

        if (!mediaUrl || type === 'none') {
            element = document.createElement('div');
            element.className = 'media-placeholder';
            element.textContent = 'No preview available';
        
        } else if (type === 'video' || type === 'gif') {
            element = document.createElement('video');
            element.src = mediaUrl;

            if (type === 'gif') { 
                element.autoplay = true; 
                element.loop = true; 
                element.muted = true; 
            } else { 
                element.controls = true; 
                element.setAttribute('controlslist', 'nofullscreen');
            }

            element.playsInline = true;
            element.setAttribute('playsinline', '');
            element.setAttribute('webkit-playsinline', '');
        
        } else if (type === 'image') {
            element = document.createElement('img');
            element.src = mediaUrl;
            element.alt = '';
            element.draggable = false;
        
        } else {
            element = document.createElement('div');
            element.className = 'media-placeholder';
            element.textContent = 'Unsupported media type';
        }
        
        element.style.maxWidth = '100%';
        element.style.maxHeight = '100%';
        element.style.userSelect = 'none';
        body.insertBefore(element, captionEl);
        captionEl.innerHTML = caption || '';
        captionEl.classList.toggle('empty', !caption);

        content.style.transition = 'none';
        content.style.transform = 'scale(0.93) translateY(20px)';
        content.style.opacity = '0';
        void modal.offsetWidth;

        content.style.transition = 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)';
        modal.classList.add('active');
        content.style.transform = 'scale(1) translateY(0)';
        content.style.opacity = '1';

        setTimeout(() => {
            if (viewerSession === session && modal.classList.contains('active')) {
                content.style.transition = '';
            }
        }, 190);

        const gestures = new MediaViewerGestures({ container: body, content, mediaEl: element, onDismiss: () => { if (viewerSession === session) closeMedia(); } });
        let downAt = 0;
        let downPos = { x: 0, y: 0 };
        const onDown = event => { downAt = performance.now(); downPos = { x: event.clientX, y: event.clientY }; };
        const onUp = event => {
            if (isPhone) return;
            if (Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y) < 10 && performance.now() - downAt < 300 && !element.contains(event.target) && !captionEl.contains(event.target)) closeMedia();
        };
        modal.addEventListener('pointerdown', onDown);
        modal.addEventListener('pointerup', onUp);
        cleanup = () => { 
            gestures.destroy(); 
            modal.removeEventListener('pointerdown', onDown); 
            modal.removeEventListener('pointerup', onUp); 
            content.style.transform = content.style.opacity = content.style.transition = ''; 
        };
    }

class MediaViewerGestures {
    constructor({ container, content, mediaEl, onDismiss }) {
        this.container = container;
        this.content = content;
        this.mediaEl = mediaEl;
        this.onDismiss = onDismiss;

        this.scale = 1.0;
        this.panX = 0;
        this.panY = 0;
        this.dismissY = 0;

        this.minScale = 1.0;
        this.maxScale = 3.0;

        this.pointers = new Map();
        this.activePointersCount = 0;

        this.isPinching = false;
        this.isPanning = false;
        this.isDismissing = false;
        this.isAnimatingZoom = false;
        this.initialPinchDist = 0;
        this.initialPinchScale = 1.0;
        this.pinchCenter = { x: 0, y: 0 };

        this.lastX = 0;
        this.lastY = 0;
        this.velocityX = 0;
        this.velocityY = 0;
        this.lastTime = 0;

        this.lastTapTime = 0;
        this.lastTapPos = { x: 0, y: 0 };

        this.rafId = null;
        this.physicsRafId = null;
        this.isDestroyed = false;

        this.mediaEl.style.willChange = 'transform';
        this.mediaEl.style.transformOrigin = 'center center';
        this.container.style.touchAction = 'none';

        this.bindEvents();
    }

    getContainerSize() {
        return {
            w: this.container.clientWidth || window.innerWidth,
            h: this.container.clientHeight || window.innerHeight
        };
    }

    getMediaSize() {
        return {
            w: this.mediaEl.offsetWidth || 1,
            h: this.mediaEl.offsetHeight || 1
        };
    }

    getPanBounds(scale = this.scale) {
        const { w: cw, h: ch } = this.getContainerSize();
        const { w: mw, h: mh } = this.getMediaSize();
        const renderedW = mw * scale;
        const renderedH = mh * scale;

        return {
            maxX: Math.max(0, (renderedW - cw) / 2),
            maxY: Math.max(0, (renderedH - ch) / 2)
        };
    }

    requestRender() {
        if (this.rafId) return;
        this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            if (this.isDestroyed) return;

            if (this.isDismissing) {
                this.content.style.transform = `translate3d(0, ${this.dismissY}px, 0)`;
                const opacity = Math.max(0.15, 1 - Math.abs(this.dismissY) / (window.innerHeight * 0.75));
                this.content.style.opacity = opacity.toString();
            } else {
                this.mediaEl.style.transform = `translate3d(${this.panX}px, ${this.panY}px, 0) scale(${this.scale})`;
            }
        });
    }

    stopPhysics() {
        if (this.physicsRafId) {
            cancelAnimationFrame(this.physicsRafId);
            this.physicsRafId = null;
        }
        this.isAnimatingZoom = false;
    }

    bindEvents() {
        this.onPointerDown = this.handlePointerDown.bind(this);
        this.onPointerMove = this.handlePointerMove.bind(this);
        this.onPointerUp = this.handlePointerUp.bind(this);
        this.onPointerCancel = this.handlePointerUp.bind(this);
        this.onWheel = this.handleWheel.bind(this);

        this.container.addEventListener('pointerdown', this.onPointerDown);
        this.container.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('pointermove', this.onPointerMove);
        window.addEventListener('pointerup', this.onPointerUp);
        window.addEventListener('pointercancel', this.onPointerCancel);
    }

    handleWheel(e) {
        e.preventDefault();
        this.stopPhysics();

        const zoomFactor = Math.exp(-e.deltaY * 0.002);
        let newScale = this.scale * zoomFactor;
        newScale = Math.min(Math.max(newScale, this.minScale), this.maxScale);

        if (newScale === this.scale) return;

        const { w: cw, h: ch } = this.getContainerSize();
        const focalX = e.clientX - cw / 2;
        const focalY = e.clientY - ch / 2;

        const scaleRatio = newScale / this.scale;
        let newPanX = focalX - (focalX - this.panX) * scaleRatio;
        let newPanY = focalY - (focalY - this.panY) * scaleRatio;

        const bounds = this.getPanBounds(newScale);
        this.panX = Math.min(Math.max(newPanX, -bounds.maxX), bounds.maxX);
        this.panY = Math.min(Math.max(newPanY, -bounds.maxY), bounds.maxY);
        this.scale = newScale;

        this.requestRender();
    }

    handlePointerDown(e) {
        if (e.button !== undefined && e.button !== 0) return;

        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        this.activePointersCount = this.pointers.size;

        const now = performance.now();

        if (this.activePointersCount === 1) {
            const timeSinceLastTap = now - this.lastTapTime;
            const dist = Math.hypot(e.clientX - this.lastTapPos.x, e.clientY - this.lastTapPos.y);

            if (timeSinceLastTap < 300 && dist < 25) {
                this.lastTapTime = 0;
                this.handleDoubleTap(e.clientX, e.clientY);
                return;
            }

            this.stopPhysics();
            this.content.style.transition = '';
            this.mediaEl.style.transition = '';

            this.lastTapTime = now;
            this.lastTapPos = { x: e.clientX, y: e.clientY };
            this.lastX = e.clientX;
            this.lastY = e.clientY;
            this.lastTime = now;
            this.velocityX = 0;
            this.velocityY = 0;

            if (this.scale <= 1.01) {
                if (isPhone) {
                    this.isDismissing = true;
                    this.isPanning = false;
                } else {
                    this.isDismissing = false;
                    this.isPanning = false;
                }
            } else {
                this.isPanning = true;
                this.isDismissing = false;
            }
        } else if (this.activePointersCount === 2) {
            this.stopPhysics();
            this.isDismissing = false;
            this.isPanning = false;
            this.isPinching = true;

            const [p1, p2] = Array.from(this.pointers.values());
            this.initialPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            this.initialPinchScale = this.scale;
            this.pinchCenter = {
                x: (p1.x + p2.x) / 2,
                y: (p1.y + p2.y) / 2
            };
        }
    }

    handlePointerMove(e) {
        if (!this.pointers.has(e.pointerId)) return;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (this.isAnimatingZoom) return;

        const now = performance.now();
        const dt = Math.max(1, now - this.lastTime);

        if (this.isPinching && this.pointers.size >= 2) {
            const [p1, p2] = Array.from(this.pointers.values());
            const currentDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            const factor = currentDist / (this.initialPinchDist || 1);

            let newScale = this.initialPinchScale * factor;

            if (newScale < this.minScale) {
                newScale = this.minScale - (this.minScale - newScale) * 0.35;
            } else if (newScale > this.maxScale) {
                newScale = this.maxScale + (newScale - this.maxScale) * 0.35;
            }

            const center = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
            const { w: cw, h: ch } = this.getContainerSize();
            const focalX = center.x - cw / 2;
            const focalY = center.y - ch / 2;

            const scaleRatio = newScale / (this.scale || 1);
            this.panX = focalX - (focalX - this.panX) * scaleRatio;
            this.panY = focalY - (focalY - this.panY) * scaleRatio;

            this.scale = newScale;
            this.requestRender();
            return;
        }

        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;

        this.velocityX = this.velocityX * 0.4 + (dx / dt) * 0.6;
        this.velocityY = this.velocityY * 0.4 + (dy / dt) * 0.6;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.lastTime = now;

        if (this.isDismissing && isPhone) {
            this.dismissY += dy;
            this.requestRender();
            return;
        }

        if (this.isPanning) {
            const bounds = this.getPanBounds();
            let effectiveDx = dx;
            let effectiveDy = dy;

            if ((this.panX > bounds.maxX && dx > 0) || (this.panX < -bounds.maxX && dx < 0)) {
                effectiveDx *= 0.35;
            }
            if ((this.panY > bounds.maxY && dy > 0) || (this.panY < -bounds.maxY && dy < 0)) {
                effectiveDy *= 0.35;
            }

            this.panX += effectiveDx;
            this.panY += effectiveDy;
            this.requestRender();
        }
    }

    handlePointerUp(e) {
        if (!this.pointers.has(e.pointerId)) return;
        this.pointers.delete(e.pointerId);

        if (this.isAnimatingZoom) {
            if (this.pointers.size === 0) {
                this.isPinching = false;
                this.isPanning = false;
                this.isDismissing = false;
            }
            return;
        }

        if (this.isPinching) {
            if (this.pointers.size === 1) {
                if (this.scale > this.maxScale || this.scale < this.minScale) {
                    this.isPinching = false;
                    this.isPanning = false;
                    this.pointers.clear();
                    this.snapBackToBounds();
                    return;
                }
                const remaining = Array.from(this.pointers.values())[0];
                this.lastX = remaining.x;
                this.lastY = remaining.y;
                this.lastTime = performance.now();
                this.isPinching = false;
                this.isPanning = true;
                return;
            }

            if (this.pointers.size === 0) {
                this.isPinching = false;
                this.isPanning = false;
                if (this.scale > this.maxScale || this.scale < this.minScale) {
                    this.snapBackToBounds();
                    return;
                }
                this.startInertiaAndClampPhysics();
                return;
            }
        }

        if (this.pointers.size === 0) {
            if (this.isDismissing && isPhone) {
                this.isDismissing = false;
                this.finishDismissGesture();
            } else {
                this.isPanning = false;
                this.isDismissing = false;
                if (this.scale > this.maxScale || this.scale < this.minScale) {
                    this.snapBackToBounds();
                } else {
                    this.startInertiaAndClampPhysics();
                }
            }
        }
    }

    handleDoubleTap(clientX, clientY) {
        this.isDismissing = false;
        this.isPanning = false;
        this.isPinching = false;

        const { w: cw, h: ch } = this.getContainerSize();
        const tapOffsetX = clientX - cw / 2;
        const tapOffsetY = clientY - ch / 2;

        const isZoomedIn = this.scale > 1.05;
        const targetScale = isZoomedIn ? this.minScale : this.maxScale;
        let targetPanX = 0;
        let targetPanY = 0;

        if (targetScale > this.minScale) {
            const bounds = this.getPanBounds(targetScale);
            targetPanX = Math.min(Math.max(-tapOffsetX * (targetScale - 1), -bounds.maxX), bounds.maxX);
            targetPanY = Math.min(Math.max(-tapOffsetY * (targetScale - 1), -bounds.maxY), bounds.maxY);
        }

        this.animateTo(targetScale, targetPanX, targetPanY, 200);
    }

    snapBackToBounds() {
        this.stopPhysics();
        const targetScale = Math.min(Math.max(this.scale, this.minScale), this.maxScale);
        const bounds = this.getPanBounds(targetScale);

        const scaleRatio = targetScale / (this.scale || 1);
        let targetPanX = this.panX * scaleRatio;
        let targetPanY = this.panY * scaleRatio;

        targetPanX = Math.min(Math.max(targetPanX, -bounds.maxX), bounds.maxX);
        targetPanY = Math.min(Math.max(targetPanY, -bounds.maxY), bounds.maxY);

        this.animateTo(targetScale, targetPanX, targetPanY, 200);
    }

    startInertiaAndClampPhysics() {
        this.stopPhysics();

        let lastFrameTime = performance.now();
        let vx = this.velocityX * 16;
        let vy = this.velocityY * 16;

        const maxVelocity = 45;
        vx = Math.min(Math.max(vx, -maxVelocity), maxVelocity);
        vy = Math.min(Math.max(vy, -maxVelocity), maxVelocity);

        const tick = (now) => {
            if (this.isDestroyed) return;
            const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
            lastFrameTime = now;

            let isRunning = false;
            const bounds = this.getPanBounds(this.scale);

            const friction = Math.exp(-6.5 * dt);
            vx *= friction;
            vy *= friction;
            this.panX += vx * dt * 60;
            this.panY += vy * dt * 60;

            const springRate = 1 - Math.exp(-20 * dt);
            if (this.panX < -bounds.maxX) {
                this.panX += (-bounds.maxX - this.panX) * springRate;
                vx *= 0.6;
                isRunning = true;
            } else if (this.panX > bounds.maxX) {
                this.panX += (bounds.maxX - this.panX) * springRate;
                vx *= 0.6;
                isRunning = true;
            }

            if (this.panY < -bounds.maxY) {
                this.panY += (-bounds.maxY - this.panY) * springRate;
                vy *= 0.6;
                isRunning = true;
            } else if (this.panY > bounds.maxY) {
                this.panY += (bounds.maxY - this.panY) * springRate;
                vy *= 0.6;
                isRunning = true;
            }

            if (Math.abs(vx) > 0.08 || Math.abs(vy) > 0.08) {
                isRunning = true;
            }

            this.requestRender();

            if (isRunning) {
                this.physicsRafId = requestAnimationFrame(tick);
            } else {
                this.panX = Math.min(Math.max(this.panX, -bounds.maxX), bounds.maxX);
                this.panY = Math.min(Math.max(this.panY, -bounds.maxY), bounds.maxY);
                this.requestRender();
                this.physicsRafId = null;
            }
        };

        this.physicsRafId = requestAnimationFrame(tick);
    }

    finishDismissGesture() {
        if (!isPhone) return;

        const threshold = 120;
        const flickSpeedThreshold = 0.5;

        const isFlick = Math.abs(this.velocityY) > flickSpeedThreshold;
        const isFarEnough = Math.abs(this.dismissY) > threshold;

        if (isFlick || isFarEnough) {
            const direction = (this.velocityY !== 0 ? this.velocityY : this.dismissY) > 0 ? 1 : -1;
            const targetY = direction * window.innerHeight;

            this.content.style.transition = 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease';
            this.content.style.transform = `translate3d(0, ${targetY}px, 0) scale(0.93)`;
            this.content.style.opacity = '0';

            setTimeout(() => {
                if (!this.isDestroyed && this.onDismiss) this.onDismiss();
            }, 180);
        } else {
            this.content.style.transition = 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease';
            this.content.style.transform = 'translate3d(0, 0, 0)';
            this.content.style.opacity = '1';

            this.dismissY = 0;
            setTimeout(() => {
                if (!this.isDestroyed) {
                    this.content.style.transition = '';
                }
            }, 200);
        }
    }

    animateTo(targetScale, targetPanX, targetPanY, duration = 200) {
        if (this.physicsRafId) {
            cancelAnimationFrame(this.physicsRafId);
            this.physicsRafId = null;
        }

        this.isAnimatingZoom = true;
        const startScale = this.scale;
        const startPanX = this.panX;
        const startPanY = this.panY;
        const startTime = performance.now();

        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

        const step = (now) => {
            if (this.isDestroyed) {
                this.isAnimatingZoom = false;
                return;
            }
            const progress = Math.min(1, (now - startTime) / duration);
            const ease = easeOutCubic(progress);

            this.scale = startScale + (targetScale - startScale) * ease;
            this.panX = startPanX + (targetPanX - startPanX) * ease;
            this.panY = startPanY + (targetPanY - startPanY) * ease;

            this.requestRender();

            if (progress < 1) {
                this.physicsRafId = requestAnimationFrame(step);
            } else {
                this.physicsRafId = null;
                this.isAnimatingZoom = false;
            }
        };

        this.physicsRafId = requestAnimationFrame(step);
    }

    destroy() {
        this.isDestroyed = true;
        this.stopPhysics();
        if (this.rafId) cancelAnimationFrame(this.rafId);

        this.container.removeEventListener('pointerdown', this.onPointerDown);
        this.container.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('pointermove', this.onPointerMove);
        window.removeEventListener('pointerup', this.onPointerUp);
        window.removeEventListener('pointercancel', this.onPointerCancel);

        this.mediaEl.style.willChange = '';
        this.mediaEl.style.transform = '';
        this.container.style.touchAction = '';
    }
}

    window.showMedia = showMedia;
    window.MediaViewer = { close: closeMedia, isOpen: () => !!modal?.classList.contains('active') };
})();