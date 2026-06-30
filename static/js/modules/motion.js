/* ==========================================================================
   FILE 1: static/js/modules/motion.js
   ========================================================================== */

/**
 * Checks if the user has enabled OS-level reduced motion preferences
 * @returns {boolean}
 */
const prefersReducedMotion = () => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Triggers the progressive vertical animation loop for ticker log sequences
 * @param {HTMLElement} tickerElement 
 */
export const showLoadingTicker = (tickerElement) => {
    if (!tickerElement || prefersReducedMotion()) return;
    
    const rows = tickerElement.querySelectorAll('.workspace-telemetry__ticker-row');
    rows.forEach((row, index) => {
        row.style.opacity = '0';
        row.style.transform = 'translateY(8px)';
        row.style.transition = `transform var(--duration-regular) var(--ease-utility), opacity var(--duration-regular) var(--ease-utility)`;
        row.style.transitionDelay = `${index * 200}ms`;
        
        requestAnimationFrame(() => {
            row.style.opacity = '1';
            row.style.transform = 'translateY(0)';
        });
    });
};

/**
 * Smoothly clears the active loading visualization frame
 * @param {HTMLElement} tickerElement 
 * @returns {Promise<void>}
 */
export const hideLoadingTicker = (tickerElement) => {
    return new Promise((resolve) => {
        if (!tickerElement) {
            resolve();
            return;
        }
        if (prefersReducedMotion()) {
            tickerElement.classList.add('u-display-none');
            resolve();
            return;
        }

        tickerElement.style.transition = 'opacity var(--duration-fast) var(--ease-utility)';
        tickerElement.style.opacity = '0';

        const handleTransitionEnd = () => {
            tickerElement.removeEventListener('transitionend', handleTransitionEnd);
            tickerElement.classList.add('u-display-none');
            tickerElement.style.opacity = '';
            resolve();
        };
        tickerElement.addEventListener('transitionend', handleTransitionEnd);
    });
};

/**
 * Drives the progressive mathematical fill configurations of the Softmax distribution tracks
 * @param {HTMLElement} panelElement 
 * @param {Object} distributionMap 
 */
export const animateProbabilityBars = (panelElement, distributionMap) => {
    if (!panelElement || !distributionMap) return;

    const rows = panelElement.querySelectorAll('[data-js-class-row]');

    rows.forEach((row) => {
        const className = row.getAttribute('data-js-class-row');
        const filledBar = row.querySelector(`[data-js-filled-bar="${className}"]`);

        const matchedKey = Object.keys(distributionMap).find(
            key => key.toLowerCase() === className.toLowerCase()
        );

        if (!filledBar || !matchedKey) return;

        const targetedPercentage = Number(distributionMap[matchedKey]);

        if (Number.isNaN(targetedPercentage)) return;

        filledBar.style.width = '0%';

        requestAnimationFrame(() => {
            filledBar.style.width = `${targetedPercentage}%`;
        });
    });
};

/**
 * Reveals the primary AI classification output receipt
 * @param {HTMLElement} cardElement 
 */
export const animatePredictionReveal = (cardElement) => {
    if (!cardElement || prefersReducedMotion()) return;
    cardElement.style.animation = 'slideUpFade var(--duration-regular) var(--ease-utility) forwards';
};

/**
 * Drives sequential macro-structural element layouts onto screen planes
 * @param {HTMLElement} containerElement 
 */
export const staggerCardEntrance = (containerElement) => {
    if (!containerElement || prefersReducedMotion()) return;

    const cards = containerElement.querySelectorAll('.metrics-card, .tech-tag-chip');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(12px)';
        card.style.transition = 'transform var(--duration-regular) var(--ease-utility), opacity var(--duration-regular) var(--ease-utility)';
        card.style.transitionDelay = `${index * 60}ms`;

        requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        });
    });
};

/**
 * Dispatches automated slide-in and drop layouts for toast error notices
 * @param {HTMLElement} toastElement 
 */
export const animateToast = (toastElement) => {
    if (!toastElement || prefersReducedMotion()) return;
    toastElement.style.animation = 'toastEntry var(--duration-regular) var(--ease-utility) forwards';
};

/**
 * Resets specialized structural style modifications back to clean defaults
 * @param {HTMLElement} workspaceRoot 
 */
export const resetAnimations = (workspaceRoot) => {
    if (!workspaceRoot) return;

    const bars = workspaceRoot.querySelectorAll('[data-js-filled-bar]');
    bars.forEach(bar => {
        bar.style.width = '0%';
    });

    const transitions = workspaceRoot.querySelectorAll('.workspace-telemetry__ticker-row, .metrics-card, .tech-tag-chip');
    transitions.forEach(element => {
        element.style.opacity = '';
        element.style.transform = '';
        element.style.transition = '';
        element.style.transitionDelay = '';
    });
};