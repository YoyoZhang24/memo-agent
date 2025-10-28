// config.js - Configuration and constants

const CONFIG = {
    // API Configuration
    API: {
        OPENAI_BASE_URL: 'https://api.openai.com/v1',
        DEFAULT_MODEL: 'gpt-4o',
        MAX_TOKENS: 2000,
        TEMPERATURE: 0.3,
        TIMEOUT: 30000
    },

    // Supported Platforms
    SUPPORTED_PLATFORMS: [
        'docsend.com',
        'pitch.com',
        'slideshare.net',
        'speakerdeck.com',
        'prezi.com',
        'canva.com',
        'google.com/slides',
        'microsoft.com/powerpoint'
    ],

    // Analysis Types
    ANALYSIS_TYPES: {
        QUICK: 'quick',
        DETAILED: 'detailed',
        COMPREHENSIVE: 'comprehensive'
    },

    // Storage Keys
    STORAGE_KEYS: {
        API_KEY: 'apiKey',
        MODEL: 'model',
        ANALYSIS_DEPTH: 'analysisDepth',
        ENABLE_LOGGING: 'enableLogging',
        NOTION_TOKEN: 'notionToken',
        N8N_WEBHOOK: 'n8nWebhook',
        ANALYSIS_HISTORY: 'analysisHistory',
        DETECTION_HISTORY: 'detectionHistory'
    },

    // UI Configuration
    UI: {
        POPUP_WIDTH: 380,
        POPUP_HEIGHT: 600,
        MAX_RESULTS_DISPLAY: 50,
        MAX_DETECTION_HISTORY: 100
    },

    // Error Messages
    ERRORS: {
        NO_API_KEY: 'API key not configured. Please check settings.',
        INVALID_URL: 'Invalid or unsupported URL',
        CONTENT_EXTRACTION_FAILED: 'Failed to extract content from page',
        ANALYSIS_FAILED: 'Analysis failed. Please try again.',
        NETWORK_ERROR: 'Network error. Please check your connection.',
        RATE_LIMIT_EXCEEDED: 'Rate limit exceeded. Please try again later.',
        INSUFFICIENT_CONTENT: 'Insufficient content found on this page'
    },

    // Success Messages
    SUCCESS: {
        ANALYSIS_COMPLETE: 'Analysis completed successfully',
        EXPORT_SUCCESS: 'Results exported successfully',
        SAVE_SUCCESS: 'Results saved successfully',
        CLEAR_SUCCESS: 'History cleared successfully'
    },

    // Default Settings
    DEFAULT_SETTINGS: {
        apiKey: '',
        model: 'gpt-4o',
        analysisDepth: 'detailed',
        enableLogging: false,
        notionToken: '',
        n8nWebhook: ''
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}
