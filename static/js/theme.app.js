const THEME_CONFIG_KEY = 'appThemeConfig';
const DEFAULT_BACKGROUND_URL = '/static/images/space.png';
const MODES = ['dark', 'light'];

const SHARED_TOKENS = [
    '--bg-tertiary', '--bg-hover', '--accent-primary', '--ass-background-high',
    '--chat-bg-color', '--toast-text', '--toast-background', '--system-notification', '--success'
];
const CHAT_TOKENS = [
    '--bg-primary', '--bg-secondary', '--text-primary', '--text-secondary',
    '--text-tertiary', '--accent-primary-faded', '--accent-hover', '--border-color',
    '--message-out', '--message-in', '--error', '--warning', '--idle',
    '--message-status', '--ass-background', '--ass-background-low',
    '--scroll-to-botttom-filter'
];
const INDEX_TOKENS = [
    '--bg', '--container-bg', '--text', '--muted', '--input-bg', '--btn-bg',
    '--input-border', '--container-accent', '--glow-color'
];
const CHAT_FILTER_TOKENS = new Set([
    '--chat-bg-color', '--message-status', '--scroll-to-botttom-filter'
]);

const SHARED_TOKEN_SET = new Set(SHARED_TOKENS);
const CHAT_TOKEN_SET = new Set(CHAT_TOKENS);
const INDEX_TOKEN_SET = new Set(INDEX_TOKENS);
const BACKGROUND_URL_PATTERN = /^\/themes\/backgrounds\/[a-f0-9]{32}\.webp$/;
const defaultBackgroundImages = new Map();

let liquidAssDisabled = false;
let animationsDisabled = false;
let greyColorsEnabled = false;

const FIELD_GROUPS = [
    {
        title: 'Shared app colors',
        scope: 'shared',
        fields: [
            ['--bg-tertiary', 'Raised surface'],
            ['--bg-hover', 'Hover state'],
            ['--accent-primary', 'Primary accent'],
            ['--ass-background-high', 'Strong overlay'],
            ['--success', 'Success color'],
            ['--toast-background', 'Toast background'],
            ['--system-notification', 'System notifications'],
            ['--toast-text', 'Toast text']
        ]
    },
    {
        title: 'Shared background filter',
        scope: 'shared',
        fields: [['--chat-bg-color', 'Background filter']]
    },
    {
        title: 'Chat surfaces',
        scope: 'chat',
        fields: [
            ['--bg-primary', 'Main background'],
            ['--bg-secondary', 'Panels and input'],
            ['--border-color', 'Borders'],
            ['--message-in', 'Incoming message'],
            ['--message-out', 'Outgoing message']
        ]
    },
    {
        title: 'Chat text and accents',
        scope: 'chat',
        fields: [
            ['--text-primary', 'Primary text'],
            ['--text-secondary', 'Secondary text'],
            ['--text-tertiary', 'Muted text'],
            ['--accent-hover', 'Accent hover'],
            ['--accent-primary-faded', 'Accent glow']
        ]
    },
    {
        title: 'Chat feedback and overlays',
        scope: 'chat',
        fields: [
            ['--error', 'Error color'],
            ['--warning', 'Warning color'],
            ['--idle', 'Idle status'],
            ['--ass-background', 'Overlay'],
            ['--ass-background-low', 'Light overlay']
        ]
    },
    {
        title: 'Chat icon filters',
        scope: 'chat',
        fields: [
            ['--message-status', 'Message status filter'],
            ['--scroll-to-botttom-filter', 'Scroll button filter']
        ]
    },
    {
        title: 'Welcome screen',
        scope: 'index',
        fields: [
            ['--bg', 'Page background'],
            ['--container-bg', 'Container background'],
            ['--text', 'Primary text'],
            ['--muted', 'Muted text'],
            ['--input-bg', 'Input background'],
            ['--btn-bg', 'Button background'],
            ['--input-border', 'Input border'],
            ['--container-accent', 'Container accent'],
            ['--glow-color', 'Glow color']
        ]
    }
];

function isPlainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}

function getStoredPreference(name) {
    try {
        return localStorage.getItem(name) === '1';
    } catch {
        return false;
    }
}

function applyVisualPreferences() {
    liquidAssDisabled = getStoredPreference('liquidAssDisabled');
    animationsDisabled = getStoredPreference('animationsDisabled');
    greyColorsEnabled = getStoredPreference('greyColorsEnabled');

    document.documentElement.classList.toggle('animations-disabled', animationsDisabled);

    document.querySelectorAll('.liquidAss-effect').forEach(element => {
        element.style.display = liquidAssDisabled ? 'none' : '';
    });

    document.querySelectorAll('.liquidAss-shine').forEach(element => {
        element.classList.toggle('grey-colors', greyColorsEnabled);
    });
}

function createEmptyConfig() {
    return {
        version: 2,
        background: {},
        modes: {
            dark: { shared: {}, chat: {}, index: {} },
            light: { shared: {}, chat: {}, index: {} }
        }
    };
}

function getTokens(scope) {
    if (scope === 'shared') return SHARED_TOKENS;
    if (scope === 'chat') return CHAT_TOKENS;
    return INDEX_TOKENS;
}

function isValidToken(scope, token) {
    if (scope === 'shared') return SHARED_TOKEN_SET.has(token);
    if (scope === 'chat') return CHAT_TOKEN_SET.has(token);
    return INDEX_TOKEN_SET.has(token);
}

function isSafeCssValue(value) {
    return typeof value === 'string'
        && value.trim().length > 0
        && value.length <= 180
        && !/[\n\r;{}<>]/.test(value)
        && !/(?:url|var|expression|@import)\s*\(/i.test(value);
}

function isValidTokenValue(token, value) {
    if (!isSafeCssValue(value)) return false;

    try {
        return CHAT_FILTER_TOKENS.has(token)
            ? CSS.supports('filter', value.trim())
            : CSS.supports('color', value.trim());
    } catch {
        return false;
    }
}

function normalizeBackgroundUrl(value) {
    if (typeof value !== 'string') return null;
    return BACKGROUND_URL_PATTERN.test(value) ? value : null;
}

function normalizeScope(source, scope) {
    const result = {};
    if (!isPlainObject(source)) return result;

    getTokens(scope).forEach(token => {
        if (isValidTokenValue(token, source[token])) {
            result[token] = source[token].trim();
        }
    });

    return result;
}

function normalizeV1(config) {
    const migrated = createEmptyConfig();
    const sourceModes = isPlainObject(config.modes) ? config.modes : {};

    MODES.forEach(mode => {
        const sourceMode = isPlainObject(sourceModes[mode]) ? sourceModes[mode] : {};
        const oldChat = isPlainObject(sourceMode.chat) ? sourceMode.chat : {};
        const oldIndex = isPlainObject(sourceMode.index) ? sourceMode.index : {};

        SHARED_TOKENS.forEach(token => {
            const preferredValue = isValidTokenValue(token, oldChat[token])
                ? oldChat[token]
                : oldIndex[token];
            if (isValidTokenValue(token, preferredValue)) {
                migrated.modes[mode].shared[token] = preferredValue.trim();
            }
        });

        migrated.modes[mode].chat = normalizeScope(oldChat, 'chat');
        migrated.modes[mode].index = normalizeScope(oldIndex, 'index');
    });

    if (isPlainObject(config.background)) {
        MODES.forEach(mode => {
            const url = normalizeBackgroundUrl(config.background[mode]);
            if (url) migrated.background[mode] = url;
        });
    }

    return migrated;
}

function normalizeConfig(config) {
    if (!isPlainObject(config)) return null;
    if (config.version === 1) return normalizeV1(config);
    if (config.version !== 2) return null;

    const normalized = createEmptyConfig();
    const sourceModes = isPlainObject(config.modes) ? config.modes : {};

    MODES.forEach(mode => {
        const sourceMode = isPlainObject(sourceModes[mode]) ? sourceModes[mode] : {};
        normalized.modes[mode].shared = normalizeScope(sourceMode.shared, 'shared');
        normalized.modes[mode].chat = normalizeScope(sourceMode.chat, 'chat');
        normalized.modes[mode].index = normalizeScope(sourceMode.index, 'index');
    });

    if (isPlainObject(config.background)) {
        MODES.forEach(mode => {
            const url = normalizeBackgroundUrl(config.background[mode]);
            if (url) normalized.background[mode] = url;
        });
    }

    return normalized;
}

function parseConfig(serialized) {
    if (typeof serialized !== 'string' || !serialized.trim()) return null;
    try {
        return normalizeConfig(JSON.parse(serialized));
    } catch {
        return null;
    }
}

function getSavedConfig() {
    try {
        return parseConfig(localStorage.getItem(THEME_CONFIG_KEY));
    } catch {
        return null;
    }
}

function saveConfig(config) {
    const normalized = normalizeConfig(config) || createEmptyConfig();
    localStorage.setItem(THEME_CONFIG_KEY, JSON.stringify(normalized));
    return normalized;
}

function clearSavedConfig() {
    localStorage.removeItem(THEME_CONFIG_KEY);
}

function cloneConfig(config) {
    return normalizeConfig(config) || createEmptyConfig();
}

function serialize(config) {
    return JSON.stringify(normalizeConfig(config) || createEmptyConfig());
}

function configsMatch(first, second) {
    return serialize(first) === serialize(second);
}

function clearProperties(element, tokens) {
    if (!element) return;
    tokens.forEach(token => element.style.removeProperty(token));
}

function applyProperties(element, values, tokens) {
    if (!element) return;
    tokens.forEach(token => {
        if (Object.prototype.hasOwnProperty.call(values, token)) {
            element.style.setProperty(token, values[token]);
        }
    });
}

function applyBackground(config, mode) {
    const backgroundUrl = config.background[mode];
    document.querySelectorAll('#chat-bg, #themePreviewBackground').forEach(background => {
        if (!defaultBackgroundImages.has(background)) {
            defaultBackgroundImages.set(
                background,
                background.style.backgroundImage || `url("${DEFAULT_BACKGROUND_URL}")`
            );
        }

        background.style.backgroundImage = backgroundUrl
            ? `url("${backgroundUrl}")`
            : defaultBackgroundImages.get(background);
    });
}

function setPageMode(mode, target) {
    const activeMode = MODES.includes(mode) ? mode : 'dark';
    if (target === 'index' || target === 'editor') {
        document.documentElement.setAttribute('data-theme', activeMode);
    }
    if (target === 'chat' || target === 'editor') {
        document.body.classList.toggle('dark-mode', activeMode === 'dark');
        document.body.classList.toggle('light-mode', activeMode === 'light');
    }
    return activeMode;
}

function applyConfig(config, target, mode) {
    const normalized = normalizeConfig(config) || createEmptyConfig();
    const activeMode = setPageMode(mode, target);
    const modeConfig = normalized.modes[activeMode];

    if (target === 'index' || target === 'editor') {
        clearProperties(document.documentElement, [...SHARED_TOKENS, ...INDEX_TOKENS]);
        applyProperties(document.documentElement, modeConfig.shared, SHARED_TOKENS);
        applyProperties(document.documentElement, modeConfig.index, INDEX_TOKENS);
    }

    if (target === 'chat' || target === 'editor') {
        clearProperties(document.body, [...SHARED_TOKENS, ...CHAT_TOKENS]);
        applyProperties(document.body, modeConfig.shared, SHARED_TOKENS);
        applyProperties(document.body, modeConfig.chat, CHAT_TOKENS);
    }

    applyBackground(normalized, activeMode);
    return normalized;
}

function applySavedConfig(target, mode) {
    return applyConfig(getSavedConfig() || createEmptyConfig(), target, mode);
}

function parseThemeInput(input) {
    if (typeof input !== 'string' || !input.trim()) return null;
    let serialized = input.trim();

    try {
        const url = new URL(serialized, window.location.origin);
        const sharedConfig = url.searchParams.get('theme');
        if (sharedConfig !== null) serialized = sharedConfig;
    } catch {
        // ? Raw JSON is handled below.
    }

    return parseConfig(serialized);
}

function initAppThemeEditor() {
    const rootEl = document.documentElement;
    const bodyEl = document.body;
    const fieldGroups = document.getElementById('themeFieldGroups');
    const modeTabs = Array.from(document.querySelectorAll('[data-theme-mode]'));
    const previewModeText = document.getElementById('themePreviewModeText');
    const editorModeText = document.getElementById('themeEditorModeText');
    const backgroundModeText = document.getElementById('themeBackgroundModeText');
    const backgroundInput = document.getElementById('themeBackgroundInput');
    const backgroundUploadButton = document.getElementById('themeBackgroundUploadButton');
    const backgroundClearButton = document.getElementById('themeBackgroundClearButton');
    const backgroundStatus = document.getElementById('themeBackgroundStatus');
    const saveButton = document.getElementById('saveThemeButton');
    const exportButton = document.getElementById('exportThemeButton');
    const exportHeaderButton = document.getElementById('exportThemeHeaderButton');
    const importButton = document.getElementById('importThemeButton');
    const resetButton = document.getElementById('resetThemeButton');
    const importNoticeText = document.getElementById('themeImportNoticeText');
    let previewMode = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
    let activeConfig = getSavedConfig() || createEmptyConfig();
    let workingConfig = cloneConfig(activeConfig);
    let defaultTokens = {};
    let themeIsDirty = false;

    applyVisualPreferences();

    function titleCase(mode) {
        return mode.charAt(0).toUpperCase() + mode.slice(1);
    }

    function setNotice(message) {
        importNoticeText.textContent = message || 'Paste a theme link or its JSON export to preview and use it.';
    }

    function updateDirtyState() {
        themeIsDirty = !configsMatch(workingConfig, activeConfig);
    }

    function captureDefaultTokens() {
        const emptyConfig = createEmptyConfig();
        const captured = {};

        MODES.forEach(mode => {
            applyConfig(emptyConfig, 'editor', mode);
            const rootStyle = getComputedStyle(rootEl);
            const bodyStyle = getComputedStyle(bodyEl);
            captured[mode] = { shared: {}, chat: {}, index: {} };

            SHARED_TOKENS.forEach(token => {
                captured[mode].shared[token] = bodyStyle.getPropertyValue(token).trim();
            });
            CHAT_TOKENS.forEach(token => {
                captured[mode].chat[token] = bodyStyle.getPropertyValue(token).trim();
            });
            INDEX_TOKENS.forEach(token => {
                captured[mode].index[token] = rootStyle.getPropertyValue(token).trim();
            });
        });

        return captured;
    }

    function getWorkingValue(scope, token) {
        return workingConfig.modes[previewMode][scope][token]
            || defaultTokens[previewMode][scope][token];
    }

    function getColorPickerValue(value) {
        const probe = document.createElement('span');
        probe.style.color = value;
        probe.style.position = 'fixed';
        probe.style.opacity = '0';
        document.body.appendChild(probe);
        const computedColor = getComputedStyle(probe).color;
        probe.remove();

        const channels = computedColor.match(/\d+(?:\.\d+)?/g);
        if (!channels || channels.length < 3) return '#000000';
        return `#${channels.slice(0, 3).map(channel => {
            const hex = Math.max(0, Math.min(255, Math.round(Number(channel)))).toString(16);
            return hex.padStart(2, '0');
        }).join('')}`;
    }

    function hasOverride(scope, token) {
        return Object.prototype.hasOwnProperty.call(workingConfig.modes[previewMode][scope], token);
    }

    function updateBackgroundStatus() {
        const backgroundUrl = workingConfig.background[previewMode];
        backgroundStatus.textContent = backgroundUrl
            ? `Using custom background: ${backgroundUrl.split('/').pop()}`
            : '';
    }

    function applyPreview() {
        applyConfig(workingConfig, 'editor', previewMode);
        updateBackgroundStatus();
    }

    function resetField(scope, token, textInput, colorInput, field, resetButton) {
        delete workingConfig.modes[previewMode][scope][token];
        const defaultValue = defaultTokens[previewMode][scope][token];
        textInput.value = defaultValue;
        if (colorInput) colorInput.value = getColorPickerValue(defaultValue);
        field.classList.remove('invalid');
        resetButton.hidden = true;
        applyPreview();
        updateDirtyState();
    }

    function createThemeField(scope, fieldDefinition) {
        const [token, label] = fieldDefinition;
        const advanced = CHAT_FILTER_TOKENS.has(token);
        const field = document.createElement('div');
        field.className = `theme-field${advanced ? ' advanced' : ''}`;

        const fieldLabel = document.createElement('label');
        fieldLabel.className = 'theme-field-label';
        fieldLabel.textContent = label;
        field.appendChild(fieldLabel);

        const fieldControl = document.createElement('div');
        fieldControl.className = 'theme-field-control';
        const textInput = document.createElement('input');
        textInput.className = 'theme-value-input';
        textInput.type = 'text';
        textInput.autocomplete = 'off';
        textInput.spellcheck = false;
        textInput.value = getWorkingValue(scope, token);
        textInput.setAttribute('aria-label', label);

        let colorInput = null;
        if (!advanced) {
            colorInput = document.createElement('input');
            colorInput.className = 'theme-color-picker';
            colorInput.type = 'color';
            colorInput.value = getColorPickerValue(textInput.value);
            colorInput.setAttribute('aria-label', `${label} color picker`);
            fieldControl.appendChild(colorInput);
        }

        fieldControl.appendChild(textInput);
        field.appendChild(fieldControl);

        const resetFieldButton = document.createElement('button');
        resetFieldButton.type = 'button';
        resetFieldButton.className = 'theme-field-reset';
        resetFieldButton.textContent = 'Use default';
        resetFieldButton.hidden = !hasOverride(scope, token);
        field.appendChild(resetFieldButton);

        function updateToken(value) {
            const nextValue = value.trim();
            if (!isValidToken(scope, token) || !isValidTokenValue(token, nextValue)) {
                field.classList.add('invalid');
                return;
            }

            field.classList.remove('invalid');
            if (nextValue === defaultTokens[previewMode][scope][token]) {
                delete workingConfig.modes[previewMode][scope][token];
            } else {
                workingConfig.modes[previewMode][scope][token] = nextValue;
            }

            resetFieldButton.hidden = !hasOverride(scope, token);
            applyPreview();
            updateDirtyState();
        }

        textInput.addEventListener('input', () => {
            updateToken(textInput.value);
            if (colorInput && !field.classList.contains('invalid')) {
                colorInput.value = getColorPickerValue(textInput.value);
            }
        });

        if (colorInput) {
            colorInput.addEventListener('input', () => {
                textInput.value = colorInput.value;
                updateToken(textInput.value);
            });
        }

        resetFieldButton.addEventListener('click', () => {
            resetField(scope, token, textInput, colorInput, field, resetFieldButton);
        });

        return field;
    }

    function renderFields() {
        fieldGroups.textContent = '';
        FIELD_GROUPS.forEach(groupDefinition => {
            const group = document.createElement('section');
            group.className = 'theme-field-group';
            const heading = document.createElement('h3');
            heading.textContent = groupDefinition.title;
            group.appendChild(heading);

            const grid = document.createElement('div');
            grid.className = 'theme-field-grid';
            groupDefinition.fields.forEach(fieldDefinition => {
                grid.appendChild(createThemeField(groupDefinition.scope, fieldDefinition));
            });

            group.appendChild(grid);
            fieldGroups.appendChild(group);
        });
    }

    function setPreviewMode(mode) {
        previewMode = MODES.includes(mode) ? mode : 'dark';
        applyPreview();
        renderFields();
        modeTabs.forEach(tab => {
            const active = tab.dataset.themeMode === previewMode;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
        });
        previewModeText.textContent = previewMode;
        editorModeText.textContent = titleCase(previewMode);
        backgroundModeText.textContent = titleCase(previewMode);
    }

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }

        const fallback = document.createElement('textarea');
        fallback.value = text;
        fallback.setAttribute('readonly', '');
        fallback.style.position = 'fixed';
        fallback.style.opacity = '0';
        document.body.appendChild(fallback);
        fallback.select();
        const copied = document.execCommand('copy');
        fallback.remove();
        if (!copied) throw new Error('Clipboard unavailable');
    }

    async function exportTheme() {
        const shareUrl = new URL('/theme', window.location.origin);
        shareUrl.searchParams.set('theme', serialize(workingConfig));
        try {
            await copyText(shareUrl.toString());
            showToast('Theme share link copied');
        } catch {
            showToast('Unable to copy theme link', true);
        }
    }

    function importTheme() {
        const input = window.prompt("Paste theme link or its JSON:", '');
        if (input === null || !input.trim()) return;

        const importedConfig = parseThemeInput(input);
        if (!importedConfig) {
            setNotice('Invalid configuration.');
            showToast('Theme import failed', true);
            return;
        }

        workingConfig = importedConfig;
        setNotice('Imported theme is being previewed. Save theme to make it your active theme.');
        setPreviewMode(previewMode);
        updateDirtyState();
    }

    defaultTokens = captureDefaultTokens();

    const sharedThemeText = new URLSearchParams(window.location.search).get('theme');
    if (sharedThemeText !== null) {
        const importedConfig = parseThemeInput(sharedThemeText);
        if (!importedConfig) {
            setNotice('This theme link is invalid. Your currently saved theme is shown instead.');
        } else {
            workingConfig = importedConfig;
            if (!configsMatch(importedConfig, activeConfig)) {
                setNotice('You are previewing a shared theme that differs from your saved theme. Saving it replaces your current theme.');
            } else {
                setNotice('This shared theme already matches your saved theme.');
            }
        }
    }

    modeTabs.forEach(tab => {
        tab.addEventListener('click', () => setPreviewMode(tab.dataset.themeMode));
    });

    importButton.addEventListener('click', importTheme);
    backgroundUploadButton.addEventListener('click', () => backgroundInput.click());
    backgroundInput.addEventListener('change', async () => {
        const file = backgroundInput.files && backgroundInput.files[0];
        if (!file) return;
        const uploadMode = previewMode;
        const originalText = backgroundUploadButton.textContent;
        backgroundUploadButton.disabled = true;
        backgroundUploadButton.textContent = 'Uploading...';
        backgroundStatus.textContent = 'Uploading and converting background...';

        try {
            const formData = new FormData();
            formData.append('background', file);
            const response = await fetch('/api/theme/background', { method: 'POST', body: formData });
            const result = await response.json().catch(() => ({}));
            const backgroundUrl = normalizeBackgroundUrl(result.url);
            if (!response.ok || !backgroundUrl) {
                throw new Error(result.error || 'Background upload failed');
            }

            workingConfig.background[uploadMode] = backgroundUrl;
            applyPreview();
            updateDirtyState();
            showToast(`Background uploaded for ${uploadMode} mode`);
        } catch (error) {
            backgroundStatus.textContent = error.message || 'Background upload failed';
            showToast(error.message || 'Background upload failed', true);
        } finally {
            backgroundInput.value = '';
            backgroundUploadButton.disabled = false;
            backgroundUploadButton.textContent = originalText;
        }
    });

    backgroundClearButton.addEventListener('click', () => {
        delete workingConfig.background[previewMode];
        applyPreview();
        updateDirtyState();
        showToast('Default background restored');
    });

    saveButton.addEventListener('click', () => {
        workingConfig = saveConfig(workingConfig);
        activeConfig = cloneConfig(workingConfig);
        history.replaceState(null, document.title, '/theme');
        setNotice('Theme saved. You can now copy a share link or keep editing.');
        updateDirtyState();
        applyPreview();
        showToast('Theme saved');
    });

    [exportButton, exportHeaderButton].forEach(button => {
        button.addEventListener('click', exportTheme);
    });

    resetButton.addEventListener('click', () => {
        if (!window.confirm('Reset your saved theme and return to app defaults?')) return;
        clearSavedConfig();
        activeConfig = createEmptyConfig();
        workingConfig = createEmptyConfig();
        history.replaceState(null, document.title, '/theme');
        setNotice('Saved theme was reset. The page is now using app defaults.');
        setPreviewMode(previewMode);
        updateDirtyState();
        showToast('Saved theme reset');
    });

    window.addEventListener('beforeunload', function (e) {
        if (!themeIsDirty) return;
        const confirmationMessage = 'Your theme is not saved yet, are you sure you want to leave?';
        e.returnValue = confirmationMessage;
        return confirmationMessage;
    });

    setPreviewMode(previewMode);
    updateDirtyState();
}

window.WatChatTheme = {
    MODES,
    SHARED_TOKENS,
    CHAT_TOKENS,
    INDEX_TOKENS,
    createEmptyConfig,
    parseConfig,
    parseThemeInput,
    getSavedConfig,
    saveConfig,
    clearSavedConfig,
    cloneConfig,
    serialize,
    configsMatch,
    applyConfig,
    applySavedConfig,
    isValidTokenValue,
    normalizeBackgroundUrl
};

if (document.getElementById('appThemePage')) {
    initAppThemeEditor();
}
