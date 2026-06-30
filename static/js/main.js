/* ==========================================================================
   FILE 2: static/js/main.js
   ========================================================================== */

import { getState, setState, subscribe, getSnapshot, APP_STATES } from './modules/state.js';
import { bindUploadEvents } from './modules/upload.js';
import { initializeUiController } from './modules/ui.js';
import { predictImage } from './modules/api.js';
import * as motion from './modules/motion.js';

/**
 * Global operational configuration selectors cache
 */
let runInferenceButton = null;
let telemetryPayloadWrapper = null;
let probabilityPanelElement = null;
let predictionCardElement = null;
let metricsGridElement = null;
let tickerOverlayElement = null;

/**
 * Extracts and maps standard key-value returns onto designated text contexts
 * @param {Object} payload 
 */
const populatePredictionUI = (payload) => {
    const classTitleNode = document.querySelector('[data-js="winner-class-title"]');
    const precisionValueNode = document.querySelector('[data-js="winner-precision-value"]');
    const badgeTextNode = document.querySelector('[data-js="winner-badge-text"]');
    const badgeContainerNode = document.querySelector('[data-js="winner-badge-container"]');
    const durationNode = document.querySelector('[data-js="meta-duration"]');

    if (classTitleNode) classTitleNode.textContent = payload.prediction.class;
    if (precisionValueNode) precisionValueNode.textContent = `${payload.prediction.confidence_percentage.toFixed(2)}%`;
    if (badgeTextNode) badgeTextNode.textContent = `${payload.prediction.evaluation_badge} CONFIDENCE`;
    if (durationNode) durationNode.textContent = `DURATION: ${payload.metadata.inference_duration_ms}ms`;

    // Map dynamic semantic colors to the confidence matrix badge wrapper element
    if (badgeContainerNode) {
        badgeContainerNode.className = 'prediction-card__confidence-badge';
        const badgeLevel = payload.prediction.evaluation_badge.toLowerCase();
        badgeContainerNode.classList.add(`prediction-card__confidence-badge--${badgeLevel}`);
    }

    // Synchronize high-contrast layout formatting to the telemetry list rows
    const rows = document.querySelectorAll('[data-js-class-row]');
    rows.forEach(row => {
        const currentClass = row.getAttribute('data-js-class-row');
        row.className = 'analytics-panel__row';
        
        if (currentClass.toLowerCase() === payload.prediction.class.toLowerCase()) {
    row.classList.add('analytics-panel__row--winner');
}
        
        const percentageText = row.querySelector('[data-js-percentage-value]');
       const matchedKey = Object.keys(payload.distribution).find(
    key => key.toLowerCase() === currentClass.toLowerCase()
);

if (percentageText && matchedKey) {
    percentageText.textContent = `${payload.distribution[matchedKey].toFixed(2)}%`;
}
    });
};

/**
 * Asynchronously coordinates the execution flow of the AI inference lifecycle
 * @returns {Promise<void>}
 */
const executeInferenceWorkflow = async () => {
    const snapshot = getSnapshot();
    
    // Guardrail: Intercept calls if requirements are vacant or system states collision occurs
    if (snapshot.currentState !== APP_STATES.IMAGE_SELECTED || !snapshot.fileMetadata) return;

   const fileInstance =
    snapshot.rawFile ||
    document.querySelector('[data-js="dropzone-input"]')?.files?.[0];
    if (!fileInstance) return;

    // Transition state execution steps cleanly downstream
    setState(APP_STATES.UPLOADING);
    
    if (tickerOverlayElement) {
        tickerOverlayElement.classList.remove('u-display-none');
        motion.showLoadingTicker(tickerOverlayElement);
    }
    
    if (runInferenceButton) {
        runInferenceButton.setAttribute('disabled', 'true');
        runInferenceButton.querySelector('[data-js="btn-text"]').textContent = 'Processing Array...';
    }

    setState(APP_STATES.INFERENCE_RUNNING);

    try {
        const responseData = await predictImage(fileInstance);
        
        await motion.hideLoadingTicker(tickerOverlayElement);
        
        setState(APP_STATES.PREDICTION_COMPLETE, { prediction: responseData });
        
        // Expose telemetry wrappers dynamically before running canvas transformations
        if (telemetryPayloadWrapper) {
            telemetryPayloadWrapper.classList.remove('u-display-none');
            telemetryPayloadWrapper.removeAttribute('aria-hidden');
        }

        populatePredictionUI(responseData);

        // Dispatches structural animations workflows sequentially
      motion.animatePredictionReveal(predictionCardElement);
motion.animateProbabilityBars(probabilityPanelElement, responseData.distribution);

if (runInferenceButton) {
    runInferenceButton.removeAttribute('disabled');
    runInferenceButton.querySelector('[data-js="btn-text"]').textContent = 'Run Inference';
} 
const resetButton = document.querySelector('[data-js="btn-reset"]');

if (resetButton) {
    resetButton.removeAttribute('disabled');
}

    } catch (error) {
        await motion.hideLoadingTicker(tickerOverlayElement);
        setState(APP_STATES.ERROR, { error: error });
    }
};

/**
 * Listens universally to core system mutations to manage button accessibility parameters
 * @param {Object} snapshot 
 */
const handleGlobalStateTransitions = (snapshot) => {
    if (!runInferenceButton) return;

    if (snapshot.currentState === APP_STATES.IMAGE_SELECTED) {
        runInferenceButton.removeAttribute('disabled');
        runInferenceButton.querySelector('[data-js="btn-text"]').textContent = 'Run Inference';
    } else if (snapshot.currentState === APP_STATES.IDLE) {
        motion.resetAnimations(document.getElementById('workspace'));
        if (telemetryPayloadWrapper) telemetryPayloadWrapper.classList.add('u-display-none');
    }
};

/**
 * Handles global accessibility keyboard shortcuts for the system
 * @param {KeyboardEvent} event 
 */
const handleKeyboardOrchestration = (event) => {
    // Spatial shortcuts: Enter key fires inference requests if valid selections exist
    if (event.key === 'Enter' && getState() === APP_STATES.IMAGE_SELECTED) {
        event.preventDefault();
        executeInferenceWorkflow();
    }
    // Escape key initiates reset processing routines back to base levels
    if (event.key === 'Escape' && (getState() === APP_STATES.IMAGE_SELECTED || getState() === APP_STATES.PREDICTION_COMPLETE)) {
        event.preventDefault();
        const resetBtn = document.querySelector('[data-js="btn-reset"]');
        if (resetBtn) resetBtn.click();
    }
};

/**
 * System bootstrap orchestrator anchoring functional nodes
 */
const initializeApplication = () => {
    // Structural modules initializations
    initializeUiController();
    bindUploadEvents();

    // Context links caching
    runInferenceButton = document.querySelector('[data-js="btn-inference"]');
    telemetryPayloadWrapper = document.querySelector('[data-js="telemetry-payload"]');
    probabilityPanelElement = document.getElementById('probability-panel');
    predictionCardElement = document.getElementById('prediction-hero-card');
    metricsGridElement = document.querySelector('.metrics-grid');
    tickerOverlayElement = document.querySelector('[data-js="ticker-overlay"]');

    // Attach tracking listener loops
    if (runInferenceButton) {
        runInferenceButton.addEventListener('click', executeInferenceWorkflow);
    }
    
    window.addEventListener('keydown', handleKeyboardOrchestration);
    subscribe(handleGlobalStateTransitions);

    // Initial staggered entry animation for metrics dashboard and tech tags
    if (metricsGridElement) {
        const insightsPanel = document.querySelector('.technical-insights-panel');
        if (insightsPanel) motion.staggerCardEntrance(insightsPanel);
    }
};

// Document Lifecycle Monitoring Hook Setup
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApplication);
} else {
    initializeApplication();
}

// Memory Leak Teardown Protection Protocols
window.addEventListener('pagehide', () => {
    const snapshot = getSnapshot();
    if (snapshot.previewUrl) {
        URL.revokeObjectURL(snapshot.previewUrl);
    }
});