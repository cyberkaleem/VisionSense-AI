/* ==========================================================================
   FILE 1: static/js/modules/upload.js
   ========================================================================== */

import { setState, APP_STATES } from './state.js';

const ALLOWED_MIME_TYPES = Object.freeze(['image/jpeg', 'image/png']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 Megabytes
const MIN_DIMENSION_PIXELS = 224;

/**
 * Validates basic file format traits prior to asynchronous load analysis
 */
const validateFileAttributes = (file) => {
    if (!file) {
        return { success: false, error_code: 'NO_FILE', message: 'No file block was detected.' };
    }
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return { 
            success: false, 
            error_code: 'INVALID_TYPE', 
            message: 'Unsupported configuration. Target asset must be a valid JPEG or PNG file.' 
        };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
        return { 
            success: false, 
            error_code: 'FILE_TOO_LARGE', 
            message: 'Payload boundary violation. File spatial density exceeds 10 MB limit.' 
        };
    }
    return { success: true };
};

/**
 * Validates dynamic visual image dimensions via browser canvas constructs
 */
export const validateImage = (file) => {
    return new Promise((resolve) => {
        const structuralCheck = validateFileAttributes(file);
        if (!structuralCheck.success) {
            resolve(structuralCheck);
            return;
        }

        const temporaryImage = new Image();
        const structuralUrl = URL.createObjectURL(file);

        temporaryImage.onload = () => {
            URL.revokeObjectURL(structuralUrl);
            const { width, height } = temporaryImage;

            if (width < MIN_DIMENSION_PIXELS || height < MIN_DIMENSION_PIXELS) {
                resolve({
                    success: false,
                    error_code: 'IMAGE_TOO_SMALL',
                    message: `Dimensional bounds fault. Target tensor size must evaluate at minimum to ${MIN_DIMENSION_PIXELS}x${MIN_DIMENSION_PIXELS}px.`
                });
                return;
            }

            resolve({
                success: true,
                metadata: { width, height, name: file.name, size: file.size, type: file.type }
            });
        };

        temporaryImage.onerror = () => {
            URL.revokeObjectURL(structuralUrl);
            resolve({
                success: false,
                error_code: 'IMAGE_LOAD_FAILED',
                message: 'Failed to complete tensor array extraction across the selected asset payload.'
            });
        };

        temporaryImage.src = structuralUrl;
    });
};

/**
 * Generates an active object memory reference tracking window pointer
 */
export const createPreview = (file) => file ? URL.createObjectURL(file) : null;

/**
 * Destroys a local staging browser context address pointer
 */
export const destroyPreview = (url) => {
    if (url) URL.revokeObjectURL(url);
};

/**
 * Orchestrates file acquisition workflows and updates application state
 */
const handleFileInception = async (file) => {
    setState(APP_STATES.VALIDATING);

    const check = await validateImage(file);
    if (!check.success) {
        setState(APP_STATES.ERROR, {
            error: { error_code: check.error_code, message: check.message }
        });
        return;
    }

    const previewUrl = createPreview(file);
    setState(APP_STATES.IMAGE_SELECTED, {
        fileMetadata: check.metadata,
        previewUrl: previewUrl,
        rawFile: file // Preserved natively within block boundaries for downstream network routing
    });
};

/**
 * Attaches file parsing interceptors to DOM interactive interfaces
 */
export const bindUploadEvents = () => {
    const inputNode = document.querySelector('[data-js="dropzone-input"]');
    const containerNode = document.querySelector('[data-js="dropzone-container"]');

    if (!inputNode || !containerNode) return;

    inputNode.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFileInception(e.target.files[0]);
        }
    });

    containerNode.addEventListener('dragover', (e) => {
        e.preventDefault();
        containerNode.classList.add('workspace-capture__dropzone--active');
    });

    containerNode.addEventListener('dragleave', () => {
        containerNode.classList.remove('workspace-capture__dropzone--active');
    });

    containerNode.addEventListener('drop', (e) => {
        e.preventDefault();
        containerNode.classList.remove('workspace-capture__dropzone--active');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileInception(e.dataTransfer.files[0]);
        }
    });
};