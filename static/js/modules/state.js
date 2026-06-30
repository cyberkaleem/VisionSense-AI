/* ==========================================================================
   FILE 1: static/js/modules/state.js
   ========================================================================== */

/**
 * Immutable Finite State Machine configurations
 */
export const APP_STATES = Object.freeze({
    IDLE: 'IDLE',
    VALIDATING: 'VALIDATING',
    IMAGE_SELECTED: 'IMAGE_SELECTED',
    UPLOADING: 'UPLOADING',
    INFERENCE_RUNNING: 'INFERENCE_RUNNING',
    PREDICTION_COMPLETE: 'PREDICTION_COMPLETE',
    ERROR: 'ERROR'
});

/**
 * Valid state transitions to enforce structural integrity
 */
const VALID_TRANSITIONS = Object.freeze({
    [APP_STATES.IDLE]: [APP_STATES.VALIDATING],
    [APP_STATES.VALIDATING]: [APP_STATES.IMAGE_SELECTED, APP_STATES.ERROR, APP_STATES.IDLE],
    [APP_STATES.IMAGE_SELECTED]: [APP_STATES.UPLOADING, APP_STATES.IDLE],
    [APP_STATES.UPLOADING]: [APP_STATES.INFERENCE_RUNNING, APP_STATES.ERROR],
    [APP_STATES.INFERENCE_RUNNING]: [APP_STATES.PREDICTION_COMPLETE, APP_STATES.ERROR],
    [APP_STATES.PREDICTION_COMPLETE]: [APP_STATES.IDLE],
    [APP_STATES.ERROR]: [APP_STATES.IDLE, APP_STATES.VALIDATING]
});

/**
 * Core Application State Model
 */
const store = {
    currentState: APP_STATES.IDLE,
    fileMetadata: null,
    rawFile: null,
    previewUrl: null,
    prediction: null,
    error: null
};

/**
 * Array holding individual reactive listener callbacks
 */
const listeners = new Set();

/**
 * Dispatches state mutations to registered callbacks
 */
const notify = () => {
    const currentSnapshot = getSnapshot();
    listeners.forEach(listener => {
        try {
            listener(currentSnapshot);
        } catch (err) {
            // Decoupled execution safeguard: prevent a faulty subscriber from crashing the state pipeline
        }
    });
};

/**
 * Validates transition lifecycle bounds
 */
const isValidTransition = (fromState, toState) => {
    const allowed = VALID_TRANSITIONS[fromState];
    return allowed ? allowed.includes(toState) : false;
};

/**
 * Returns the current application state string
 */
export const getState = () => store.currentState;

/**
 * Deep-copies runtime variables to prevent state mutation leaks
 */
export const getSnapshot = () => Object.freeze({
    currentState: store.currentState,
    fileMetadata: store.fileMetadata ? { ...store.fileMetadata } : null,
    rawFile: store.rawFile,
    previewUrl: store.previewUrl,
    prediction: store.prediction ? JSON.parse(JSON.stringify(store.prediction)) : null,
    error: store.error ? { ...store.error } : null
});

/**
 * Subscribes an evaluation listener function to model mutations
 * @param {Function} listener - Callback execution pipeline
 * @returns {Function} Unsubscribe teardown function
 */
export const subscribe = (listener) => {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => listeners.delete(listener);
};

/**
 * Primary transactional state state engine
 * @param {string} nextState - Target APP_STATES value
 * @param {Object} [payload] - Optional updating mutations
 */
export const setState = (nextState, payload = {}) => {
    if (!APP_STATES[nextState]) {
        throw new Error(`State Architecture Exception: Unknown state target "${nextState}"`);
    }

    if (!isValidTransition(store.currentState, nextState)) {
        return false;
    }

    store.currentState = nextState;

    if (nextState === APP_STATES.ERROR) {
        store.error = payload.error || { error_code: 'UNKNOWN_EXCEPTION', message: 'An unhandled state drop occurred.' };
        store.prediction = null;
    } else if (nextState === APP_STATES.PREDICTION_COMPLETE) {
        store.prediction = payload.prediction || null;
        store.error = null;
    } else if (nextState === APP_STATES.IMAGE_SELECTED) {
        store.fileMetadata = payload.fileMetadata || null;
        store.previewUrl = payload.previewUrl || null;
        store.error = null;
    } else if (nextState === APP_STATES.IMAGE_SELECTED) {
    store.fileMetadata = payload.fileMetadata || null;
    store.rawFile = payload.rawFile || null;
    store.previewUrl = payload.previewUrl || null;
    store.error = null;
    }

    notify();
    return true;
};

/**
 * Clears active references in memory to prevent memory leaks
 */
const resetStateData = () => {
    if (store.previewUrl) {
        URL.revokeObjectURL(store.previewUrl);
    }
    store.fileMetadata = null;
    store.rawFile = null;
    store.previewUrl = null;
    store.prediction = null;
    store.error = null;
};

/**
 * Restores state tracking nodes to default parameters
 */
export const resetState = () => {
    resetStateData();
    store.currentState = APP_STATES.IDLE;
    notify();
};