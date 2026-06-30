/* ==========================================================================
   FILE 2: static/js/modules/ui.js
   ========================================================================== */

import { subscribe, resetState, APP_STATES } from './state.js';

/**
 * Cached Document Object Model nodes management map
 */
const domCache = {
    grid: null,
    dropzone: null,
    canvas: null,
    image: null,
    actionBar: null,
    btnInference: null,
    btnReset: null,
    ticker: null,
    payload: null,
    toast: null,
    header: null
};

/**
 * Resolves element lookup maps safely using exclusive configuration properties
 */
const initializeDomCache = () => {
    domCache.grid = document.querySelector('[data-js="sandbox-grid"]');
    domCache.dropzone = document.querySelector('[data-js="dropzone-container"]');
    domCache.canvas = document.querySelector('[data-js="preview-canvas"]');
    domCache.image = document.querySelector('[data-js="preview-image"]');
    domCache.actionBar = document.querySelector('[data-js="action-bar"]');
    domCache.btnInference = document.querySelector('[data-js="btn-inference"]');
    domCache.btnReset = document.querySelector('[data-js="btn-reset"]');
    domCache.ticker = document.querySelector('[data-js="ticker-overlay"]');
    domCache.payload = document.querySelector('[data-js="telemetry-payload"]');
    domCache.toast = document.getElementById('toast-layer');
    domCache.header = document.querySelector('[data-js="workspace-header"]');
};

/**
 * Helper to display or completely hide element configurations via global utilities
 */
const toggleVisibility = (element, isVisible) => {
    if (!element) return;
    if (isVisible) {
        element.classList.remove('u-display-none');
        element.removeAttribute('aria-hidden');
    } else {
        element.classList.add('u-display-none');
        element.setAttribute('aria-hidden', 'true');
    }
};

/**
 * Fires transient floating validation warnings into the assertive toast module container
 */
const deployToastNotification = (message) => {
    if (!domCache.toast) return;

    const toastElement = document.createElement('div');
    toastElement.className = 'toast-notification toast-notification--error';
    toastElement.setAttribute('role', 'alert');
    toastElement.textContent = message;

    domCache.toast.appendChild(toastElement);
    
    setTimeout(() => {
        toastElement.remove();
    }, 4000);
};

/**
 * Renders layout behaviors mapped to the IDLE operational state configuration
 */
const executeIdleLayout = () => {
    toggleVisibility(domCache.dropzone, true);
    toggleVisibility(domCache.canvas, false);
    toggleVisibility(domCache.actionBar, false);
    toggleVisibility(domCache.ticker, false);
    toggleVisibility(domCache.payload, false);
    toggleVisibility(domCache.header, true);

    if (domCache.grid) {
        domCache.grid.className = 'hero-upload-workspace__sandbox-grid hero-upload-workspace__sandbox-grid--idle';
    }
    if (domCache.image) domCache.image.src = '';
    
    const inputNode = document.querySelector('[data-js="dropzone-input"]');
    if (inputNode) {
        inputNode.value = '';
        inputNode.removeAttribute('disabled');
    }
    
    if (domCache.dropzone) {
        domCache.dropzone.focus();
    }
};

/**
 * Prepares user interfaces for long-latency hardware background validations
 */
const executeValidatingLayout = () => {
    const inputNode = document.querySelector('[data-js="dropzone-input"]');
    if (inputNode) inputNode.setAttribute('disabled', 'true');
};

/**
 * Transitions canvas screens to present validated target image data payloads
 */
const executeImageSelectedLayout = (snapshot) => {
    toggleVisibility(domCache.dropzone, false);
    toggleVisibility(domCache.canvas, true);
    toggleVisibility(domCache.actionBar, true);
    toggleVisibility(domCache.ticker, false);
    toggleVisibility(domCache.payload, false);

    if (domCache.grid) {
        domCache.grid.className = 'hero-upload-workspace__sandbox-grid';
    }
    if (domCache.image && snapshot.previewUrl) {
        domCache.image.src = snapshot.previewUrl;
    }
    if (domCache.btnInference) {
        domCache.btnInference.removeAttribute('disabled');
    }
    if (domCache.btnReset) {
        domCache.btnReset.removeAttribute('disabled');
    }
    if (domCache.btnInference) {
        domCache.btnInference.focus();
    }
};

/**
 * Disables component controls to insulate the pipeline during data multi-part streaming 
 */
const executeUploadingLayout = () => {
    if (domCache.btnInference) domCache.btnInference.setAttribute('disabled', 'true');
    if (domCache.btnReset) domCache.btnReset.setAttribute('disabled', 'true');
    toggleVisibility(domCache.ticker, true);
};

/**
 * Handles state exception processing loops and invokes UI alerts
 */
const executeErrorLayout = (snapshot) => {
    if (snapshot.error && snapshot.error.message) {
        deployToastNotification(snapshot.error.message);
    }
    executeIdleLayout();
};

/**
 * Router translating incoming state definitions directly to visual view mutations
 */
const renderUiState = (snapshot) => {
    switch (snapshot.currentState) {
        case APP_STATES.IDLE:
            executeIdleLayout();
            break;
        case APP_STATES.VALIDATING:
            executeValidatingLayout();
            break;
        case APP_STATES.IMAGE_SELECTED:
            executeImageSelectedLayout(snapshot);
            break;
        case APP_STATES.UPLOADING:
            executeUploadingLayout();
            break;
        case APP_STATES.ERROR:
            executeErrorLayout(snapshot);
            break;
        default:
            // Intentional pass: Pipeline execution layers INFERENCE_RUNNING and PREDICTION_COMPLETE fall to down-stream modules
            break;
    }
};

/**
 * Orchestrates tracking link setups and launches global reactive UI listeners
 */
export const initializeUiController = () => {
    initializeDomCache();

    if (domCache.btnReset) {
       domCache.btnReset.addEventListener('click', () => {
    console.log('Clear Asset clicked');
    resetState();
}); 
    }

    // Connect structural rendering engine loops straight to core state broadcasts
    subscribe(renderUiState);
};