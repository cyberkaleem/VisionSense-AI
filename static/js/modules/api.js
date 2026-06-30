/* ==========================================================================
   FILE 2: static/js/modules/api.js
   ========================================================================== */

export const API_ERRORS = Object.freeze({
    INVALID_IMAGE_TYPE: 'INVALID_IMAGE_TYPE',
    MALFORMED_RESPONSE: 'MALFORMED_RESPONSE',
    REQUEST_TIMEOUT: 'REQUEST_TIMEOUT',
    NETWORK_ERROR: 'NETWORK_ERROR',
    SERVER_ERROR: 'SERVER_ERROR'
});

const API_ENDPOINT = '/api/v1/predict';
const REQUEST_TIMEOUT_MS = 15000;

/**
 * Normalizes internal execution variables into structured error interfaces
 */
export const normalizeApiError = (error) => {
    if (error.error_code && API_ERRORS[error.error_code]) {
        return error;
    }
    if (error.name === 'AbortError') {
        return {
            error_code: API_ERRORS.REQUEST_TIMEOUT,
            message: 'Inference request transaction window timed out. Verification pending.'
        };
    }
    return {
        error_code: API_ERRORS.NETWORK_ERROR,
        message: error.message || 'A transmission failure disrupted model processing loops.'
    };
};

/**
 * Verifies structured network payloads against strict contract definitions
 */
const validateResponseStructure = (data) => {
    if (!data || typeof data !== 'object') {
        throw { error_code: API_ERRORS.MALFORMED_RESPONSE, message: 'Response format mismatch: Expected JSON data.' };
    }
    if (data.status === 'error') {
        throw { error_code: data.error_code || API_ERRORS.SERVER_ERROR, message: data.message || 'Server system exception.' };
    }
    if (!data.status || !data.metadata || !data.prediction || !data.distribution) {
        throw { error_code: API_ERRORS.MALFORMED_RESPONSE, message: 'Missing structural core properties from schema model.' };
    }
    
    const { prediction, distribution } = data;
    if (typeof prediction.class !== 'string' || 
        typeof prediction.confidence_percentage !== 'number' || 
        !prediction.evaluation_badge) {
        throw { error_code: API_ERRORS.MALFORMED_RESPONSE, message: 'Invalid or missing target prediction attributes.' };
    }
    if (typeof distribution !== 'object' || Array.isArray(distribution)) {
        throw { error_code: API_ERRORS.MALFORMED_RESPONSE, message: 'Softmax distribution must be configured as a map.' };
    }
};

/**
 * Transmits multipart binary payloads to the Flask API endpoint
 * @param {File} file - Valid image asset
 * @returns {Promise<Object>} Formatted success mapping payload
 */
export const predictImage = async (file) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            body: formData,
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            throw { 
                error_code: API_ERRORS.MALFORMED_RESPONSE, 
                message: `Server returned HTTP status ${response.status} with unparseable payload output.` 
            };
        }

        if (!response.ok) {
            throw { 
                error_code: data.error_code || API_ERRORS.SERVER_ERROR, 
                message: data.message || `Communication drop tracking exception across HTTP status ${response.status}.` 
            };
        }

        validateResponseStructure(data);
        return data;

    } catch (error) {
        clearTimeout(timeoutId);
        throw normalizeApiError(error);
    }
};