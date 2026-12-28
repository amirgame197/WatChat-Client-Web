(function () {
    const animationStyleId = 'css-spritesheet-renderer-animations';
    let animationStyle;
    let animationSequence = 0;
    const animationNames = new Map();

    function ensureBaseStyles() {
        if (document.getElementById('css-spritesheet-renderer-styles')) return;

        const style = document.createElement('style');
        style.id = 'css-spritesheet-renderer-styles';
        style.textContent = `
            .css-spritesheet {
                position: relative;
                display: inline-block;
                overflow: hidden;
                vertical-align: middle;
                contain: layout paint;
            }

            .css-spritesheet__image {
                position: absolute;
                top: 0;
                left: 0;
                background-repeat: no-repeat;
            }
        `;
        document.head.appendChild(style);
    }

    function getAnimationStyle() {
        if (animationStyle) return animationStyle;

        animationStyle = document.getElementById(animationStyleId);
        if (!animationStyle) {
            animationStyle = document.createElement('style');
            animationStyle.id = animationStyleId;
            document.head.appendChild(animationStyle);
        }
        return animationStyle;
    }

    function getAnimationName({ frameWidth, frameHeight, frameCount, columns, fps }) {
        const signature = `${frameWidth}:${frameHeight}:${frameCount}:${columns}:${fps}`;
        if (animationNames.has(signature)) return animationNames.get(signature);

        const name = `css-spritesheet-play-${++animationSequence}`;
        const keyframes = [];

        for (let frame = 0; frame < frameCount; frame++) {
            const x = (frame % columns) * frameWidth;
            const y = Math.floor(frame / columns) * frameHeight;
            const percent = (frame / frameCount * 100).toFixed(6);
            keyframes.push(
                `${percent}% { transform: translate3d(${-x}px, ${-y}px, 0); animation-timing-function: steps(1, end); }`
            );
        }

        const finalFrame = frameCount - 1;
        const finalX = (finalFrame % columns) * frameWidth;
        const finalY = Math.floor(finalFrame / columns) * frameHeight;
        keyframes.push(`100% { transform: translate3d(${-finalX}px, ${-finalY}px, 0); }`);

        const sheet = getAnimationStyle().sheet;
        sheet.insertRule(
            `@keyframes ${name} { ${keyframes.join(' ')} }`,
            sheet.cssRules.length
        );
        animationNames.set(signature, name);
        return name;
    }

    function positiveNumber(value, name) {
        const number = Number(value);
        if (!Number.isFinite(number) || number <= 0) {
            throw new TypeError(`${name} must be a positive number.`);
        }
        return number;
    }

    function positiveInteger(value, name) {
        const number = positiveNumber(value, name);
        if (!Number.isInteger(number)) {
            throw new TypeError(`${name} must be a positive integer.`);
        }
        return number;
    }

    function generate(options) {
        if (!options || typeof options !== 'object') {
            throw new TypeError('Sprite sheet options are required.');
        }

        const src = String(options.src || '').trim();
        if (!src) throw new TypeError('A sprite sheet image URL is required.');

        const frameWidth = positiveNumber(options.frameWidth, 'frameWidth');
        const frameHeight = positiveNumber(options.frameHeight, 'frameHeight');
        const width = options.width === undefined
            ? frameWidth
            : positiveNumber(options.width, 'width');
        const height = options.height === undefined
            ? frameHeight
            : positiveNumber(options.height, 'height');
        const frameCount = positiveInteger(options.frameCount, 'frameCount');
        const columns = positiveInteger(
            options.columns === undefined ? frameCount : options.columns,
            'columns'
        );
        const fps = positiveNumber(options.fps === undefined ? 60 : options.fps, 'fps');
        if (columns > frameCount) throw new RangeError('columns cannot exceed frameCount.');

        const animate = options.animate !== false && frameCount > 1;
        const loop = options.loop === true;
        const frameIndex = options.frame === undefined
            ? (animate ? 0 : frameCount - 1)
            : Number(options.frame);
        if (!Number.isInteger(frameIndex) || frameIndex < 0 || frameIndex >= frameCount) {
            throw new RangeError('frame must be an index within the sprite sheet.');
        }

        ensureBaseStyles();
        const rows = Math.ceil(frameCount / columns);
        const image = document.createElement('span');
        image.className = 'css-spritesheet__image';
        image.setAttribute('aria-hidden', 'true');
        image.style.width = `${width * columns}px`;
        image.style.height = `${height * rows}px`;
        image.style.backgroundImage = `url("${src.replace(/["\\\n\r]/g, '\\$&')}")`;
        image.style.backgroundSize = `${width * columns}px ${height * rows}px`;
        image.style.transform = `translate3d(${-((frameIndex % columns) * width)}px, ${-(Math.floor(frameIndex / columns) * height)}px, 0)`;

        const element = document.createElement('span');
        element.className = `css-spritesheet${options.className ? ` ${options.className}` : ''}`;
        element.style.width = `${width}px`;
        element.style.height = `${height}px`;
        if (options.title) element.title = String(options.title);
        if (options.ariaLabel) {
            element.setAttribute('role', 'img');
            element.setAttribute('aria-label', String(options.ariaLabel));
        } else {
            element.setAttribute('aria-hidden', 'true');
        }
        element.appendChild(image);

        if (animate) {
            const animationName = getAnimationName({
                frameWidth: width,
                frameHeight: height,
                frameCount,
                columns,
                fps
            });
            image.style.willChange = options.paused || !loop ? 'auto' : 'transform';
            image.style.animationName = animationName;
            image.style.animationDuration = `${frameCount / fps}s`;
            image.style.animationTimingFunction = 'linear';
            image.style.animationIterationCount = loop ? 'infinite' : '1';
            image.style.animationFillMode = 'forwards';
            image.style.animationPlayState = options.paused ? 'paused' : 'running';
            element.playAnimation = () => {
                image.style.willChange = 'transform';
                image.style.animationPlayState = 'running';
            };
            element.pauseAnimation = () => {
                image.style.animationPlayState = 'paused';
                image.style.willChange = 'auto';
            };
            element.resetAnimation = () => {
                image.style.animationName = 'none';
                image.style.animationPlayState = 'paused';
                image.style.willChange = 'auto';
                image.style.transform = 'translate3d(0, 0, 0)';
            };
            element.restartAnimation = () => {
                image.style.animationName = 'none';
                image.style.animationPlayState = 'running';
                image.style.willChange = 'transform';
                image.style.transform = 'translate3d(0, 0, 0)';
                requestAnimationFrame(() => {
                    image.style.animationName = animationName;
                });
            };
        }

        return element;
    }

    window.SpriteSheetRenderer = Object.freeze({ generate });
})();
