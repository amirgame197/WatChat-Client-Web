(function () {
    function ensureToastStyles() {
        if (document.getElementById('toast-notification-styles')) return;

        const style = document.createElement('style');
        style.id = 'toast-notification-styles';
        style.textContent = `
        #toast-container {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            padding: 20px 20px 58px;
            pointer-events: none;
            z-index: 9999;
            box-sizing: border-box;
        }

        .toast {
            position: relative;
            border-radius: 20px;
            padding: 12px 24px;
            max-width: min(80vw, 520px);
            text-align: center;
            font-family: 'Ray', Fallback, 'Fluent Emoji Flat', sans-serif;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            animation-duration: 0.3s;
            animation-fill-mode: both;
            opacity: 0;
            transform: scale(0.9) translateY(20px);
            pointer-events: auto;
        }

        @keyframes toast-enter {
            from { transform: scale(0.9) translateY(20px); opacity: 0; }
            to { transform: scale(1) translateY(0); opacity: 1; }
        }

        @keyframes toast-exit {
            from { transform: scale(1); opacity: 1; }
            to { transform: scale(0.9); opacity: 0; }
        }

        .toast-enter { animation-name: toast-enter; }
        .toast-exit { animation-name: toast-exit; }
        `;

        const head = document.head || document.getElementsByTagName('head')[0];
        if (head) head.appendChild(style);
    }

    function ensureToastContainer() {
        let container = document.getElementById('toast-container');

        if (!container) {
            ensureToastStyles();
            container = document.createElement('div');
            container.id = 'toast-container';
            (document.body || document.documentElement).appendChild(container);
        }

        return container;
    }

    function showToast(input, duration = 3000, backgroundColor = 'var(--toast-background)', textColor = 'var(--toast-text)') {
        if (typeof document === 'undefined') return;

        const container = ensureToastContainer();
        const toast = document.createElement('div');
        toast.className = 'toast toast-enter';
        toast.textContent = String(input ?? '');
        toast.style.background = backgroundColor;
        toast.style.color = textColor;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.remove('toast-enter');
            toast.classList.add('toast-exit');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, duration);
    }

    window.showToast = showToast;
    window.ToastNotification = {
        showToast,
        ensureToastContainer
    };
})();
