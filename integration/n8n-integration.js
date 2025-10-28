// n8n-integration.js - Integration with n8n workflows

class N8NIntegration {
    constructor(config) {
        this.config = config;
        this.webhookUrl = config.n8nWebhook;
    }

    async sendAnalysisData(analysisData) {
        if (!this.webhookUrl) {
            throw new Error('N8N webhook URL not configured');
        }

        try {
            const payload = {
                timestamp: new Date().toISOString(),
                source: 'chrome_extension',
                type: 'pitch_deck_analysis',
                data: {
                    url: analysisData.url,
                    title: analysisData.title,
                    analysis: analysisData.analysis,
                    metadata: analysisData.metadata
                }
            };

            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`N8N webhook failed: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('N8N integration failed:', error);
            throw error;
        }
    }

    async sendDetectionData(detectionData) {
        if (!this.webhookUrl) {
            return; // Silent fail for detections
        }

        try {
            const payload = {
                timestamp: new Date().toISOString(),
                source: 'chrome_extension',
                type: 'pitch_deck_detection',
                data: detectionData
            };

            await fetch(this.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            console.error('N8N detection logging failed:', error);
        }
    }

    async sendUsageAnalytics(analyticsData) {
        if (!this.webhookUrl) {
            return;
        }

        try {
            const payload = {
                timestamp: new Date().toISOString(),
                source: 'chrome_extension',
                type: 'usage_analytics',
                data: analyticsData
            };

            await fetch(this.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            console.error('N8N analytics logging failed:', error);
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = N8NIntegration;
} else {
    window.N8NIntegration = N8NIntegration;
}
