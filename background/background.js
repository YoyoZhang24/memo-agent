// background.js - Service worker for LLM API integration and background tasks

class BackgroundService {
    constructor() {
        this.apiClient = null;
        this.init();
    }

    async init() {
        // Load configuration
        await this.loadConfig();
        
        // Setup message listeners
        this.setupMessageListeners();
        
        // Setup context menu
        this.setupContextMenu();
        
        // Setup alarms for periodic tasks
        this.setupAlarms();
    }

    async loadConfig() {
        try {
            const config = await chrome.storage.sync.get([
                'apiKey',
                'model',
                'analysisDepth',
                'enableLogging',
                'notionToken',
                'n8nWebhook'
            ]);

            this.config = {
                apiKey: config.apiKey || '',
                model: config.model || 'gpt-4o',
                analysisDepth: config.analysisDepth || 'detailed',
                enableLogging: config.enableLogging || false,
                notionToken: config.notionToken || '',
                n8nWebhook: config.n8nWebhook || ''
            };

            // Initialize API client
            this.apiClient = new APIClient(this.config);
        } catch (error) {
            console.error('Failed to load config:', error);
        }
    }

    setupMessageListeners() {
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            this.handleMessage(request, sender, sendResponse);
            return true; // Keep message channel open for async responses
        });
    }

    async handleMessage(request, sender, sendResponse) {
        try {
            switch (request.action) {
                case 'analyzeContent':
                    const analysis = await this.analyzeContent(request.content, request.url);
                    sendResponse({ success: true, analysis: analysis });
                    break;

                case 'pitchDeckDetected':
                    await this.logPitchDeckDetection(request.url, request.title);
                    sendResponse({ success: true });
                    break;

                case 'saveToNotion':
                    const notionResult = await this.saveToNotion(request.analysis);
                    sendResponse({ success: notionResult.success, error: notionResult.error });
                    break;

                case 'getAnalysisHistory':
                    const history = await this.getAnalysisHistory();
                    sendResponse({ success: true, history: history });
                    break;

                case 'clearAnalysisHistory':
                    await this.clearAnalysisHistory();
                    sendResponse({ success: true });
                    break;

                default:
                    sendResponse({ success: false, error: 'Unknown action' });
            }
        } catch (error) {
            console.error('Message handling error:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    async analyzeContent(content, url) {
        try {
            if (!this.apiClient) {
                throw new Error('API client not initialized');
            }

            // Prepare analysis prompt
            const prompt = this.buildAnalysisPrompt(content, url);
            
            // Call LLM API
            const response = await this.apiClient.analyzeWithLLM(prompt);
            
            // Parse and structure the response
            const analysis = this.parseAnalysisResponse(response);
            
            // Log the analysis
            await this.logAnalysis(url, analysis);
            
            // Optional: Send to n8n webhook
            if (this.config.n8nWebhook) {
                await this.sendToN8N(url, analysis);
            }

            return analysis;
        } catch (error) {
            console.error('Content analysis failed:', error);
            throw error;
        }
    }

    buildAnalysisPrompt(content, url) {
        const prompt = `
You are an expert startup analyst and investor. Analyze the following pitch deck content and provide a comprehensive analysis.

URL: ${url}
Content: ${JSON.stringify(content, null, 2)}

Please provide a structured analysis in JSON format with the following sections:

1. executiveSummary: A 2-3 sentence summary of the company and opportunity
2. keyMetrics: Important business metrics, growth rates, financial data
3. strengthsWeaknesses: Balanced assessment of strengths and potential concerns
4. marketAnalysis: Market size, competition, positioning analysis
5. investmentRecommendation: Investment thesis, risk assessment, and recommendation

Format your response as valid JSON. Be specific, data-driven, and provide actionable insights.
`;

        return prompt;
    }

    parseAnalysisResponse(response) {
        try {
            // Try to parse as JSON first
            if (typeof response === 'string') {
                const jsonMatch = response.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[0]);
                }
            }

            // Fallback: structure the response manually
            return {
                executiveSummary: response.executiveSummary || response.summary || 'Analysis completed',
                keyMetrics: response.keyMetrics || response.metrics || 'Key metrics extracted',
                strengthsWeaknesses: response.strengthsWeaknesses || response.assessment || 'Strengths and weaknesses analyzed',
                marketAnalysis: response.marketAnalysis || response.market || 'Market analysis completed',
                investmentRecommendation: response.investmentRecommendation || response.recommendation || 'Investment recommendation provided'
            };
        } catch (error) {
            console.error('Failed to parse analysis response:', error);
            return {
                executiveSummary: 'Analysis completed but response format was unexpected',
                keyMetrics: 'Unable to parse key metrics',
                strengthsWeaknesses: 'Unable to parse strengths and weaknesses',
                marketAnalysis: 'Unable to parse market analysis',
                investmentRecommendation: 'Unable to parse investment recommendation'
            };
        }
    }

    async logAnalysis(url, analysis) {
        if (!this.config.enableLogging) return;

        try {
            const logEntry = {
                timestamp: new Date().toISOString(),
                url: url,
                analysis: analysis,
                model: this.config.model
            };

            // Get existing history
            const result = await chrome.storage.local.get(['analysisHistory']);
            const history = result.analysisHistory || [];
            
            // Add new entry
            history.unshift(logEntry);
            
            // Keep only last 50 analyses
            if (history.length > 50) {
                history.splice(50);
            }

            // Save back to storage
            await chrome.storage.local.set({ analysisHistory: history });
        } catch (error) {
            console.error('Failed to log analysis:', error);
        }
    }

    async logPitchDeckDetection(url, title) {
        if (!this.config.enableLogging) return;

        try {
            const detection = {
                timestamp: new Date().toISOString(),
                url: url,
                title: title,
                type: 'pitch_deck_detection'
            };

            const result = await chrome.storage.local.get(['detectionHistory']);
            const history = result.detectionHistory || [];
            
            history.unshift(detection);
            
            if (history.length > 100) {
                history.splice(100);
            }

            await chrome.storage.local.set({ detectionHistory: history });
        } catch (error) {
            console.error('Failed to log pitch deck detection:', error);
        }
    }

    async getAnalysisHistory() {
        try {
            const result = await chrome.storage.local.get(['analysisHistory']);
            return result.analysisHistory || [];
        } catch (error) {
            console.error('Failed to get analysis history:', error);
            return [];
        }
    }

    async clearAnalysisHistory() {
        try {
            await chrome.storage.local.remove(['analysisHistory', 'detectionHistory']);
        } catch (error) {
            console.error('Failed to clear analysis history:', error);
        }
    }

    async saveToNotion(analysis) {
        try {
            if (!this.config.notionToken) {
                throw new Error('Notion token not configured');
            }

            // This would integrate with Notion API
            // For now, return a placeholder response
            return { success: true, message: 'Notion integration not yet implemented' };
        } catch (error) {
            console.error('Notion save failed:', error);
            return { success: false, error: error.message };
        }
    }

    async sendToN8N(url, analysis) {
        try {
            if (!this.config.n8nWebhook) return;

            const payload = {
                url: url,
                analysis: analysis,
                timestamp: new Date().toISOString(),
                source: 'chrome_extension'
            };

            const response = await fetch(this.config.n8nWebhook, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`N8N webhook failed: ${response.status}`);
            }
        } catch (error) {
            console.error('N8N webhook failed:', error);
        }
    }

    setupContextMenu() {
        chrome.contextMenus.create({
            id: 'analyze-pitch-deck',
            title: 'Analyze Pitch Deck',
            contexts: ['page'],
            documentUrlPatterns: [
                '*://docsend.com/*',
                '*://pitch.com/*',
                '*://slideshare.net/*'
            ]
        });

        chrome.contextMenus.onClicked.addListener((info, tab) => {
            if (info.menuItemId === 'analyze-pitch-deck') {
                chrome.tabs.sendMessage(tab.id, { action: 'triggerAnalysis' });
            }
        });
    }

    setupAlarms() {
        // Setup periodic cleanup
        chrome.alarms.create('cleanup', { periodInMinutes: 60 });
        
        chrome.alarms.onAlarm.addListener((alarm) => {
            if (alarm.name === 'cleanup') {
                this.performCleanup();
            }
        });
    }

    async performCleanup() {
        try {
            // Clean up old analysis history
            const result = await chrome.storage.local.get(['analysisHistory']);
            const history = result.analysisHistory || [];
            
            // Keep only analyses from last 7 days
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            
            const filteredHistory = history.filter(entry => 
                new Date(entry.timestamp) > weekAgo
            );

            if (filteredHistory.length !== history.length) {
                await chrome.storage.local.set({ analysisHistory: filteredHistory });
            }
        } catch (error) {
            console.error('Cleanup failed:', error);
        }
    }
}

// API Client class
class APIClient {
    constructor(config) {
        this.config = config;
        this.baseURL = 'https://api.openai.com/v1';
    }

    async analyzeWithLLM(prompt) {
        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.config.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert startup analyst and investor. Provide detailed, data-driven analysis of pitch decks.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 2000,
                    temperature: 0.3
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`API request failed: ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('LLM API call failed:', error);
            throw error;
        }
    }
}

// Initialize background service
new BackgroundService();
