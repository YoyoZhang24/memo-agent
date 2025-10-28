// popup.js - Main UI logic for the Chrome extension popup

class PopupController {
    constructor() {
        this.isAnalyzing = false;
        this.currentAnalysis = null;
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadCurrentTab();
        await this.loadSettings();
    }

    setupEventListeners() {
        // Main analysis button
        document.getElementById('start-analysis').addEventListener('click', () => {
            this.startAnalysis();
        });

        // Clear results button
        document.getElementById('clear-results').addEventListener('click', () => {
            this.clearResults();
        });

        // Retry analysis button
        document.getElementById('retry-analysis').addEventListener('click', () => {
            this.startAnalysis();
        });

        // Refresh URL button
        document.getElementById('refresh-url').addEventListener('click', () => {
            this.loadCurrentTab();
        });

        // Export actions
        document.getElementById('export-results').addEventListener('click', () => {
            this.exportResults();
        });

        document.getElementById('save-to-notion').addEventListener('click', () => {
            this.saveToNotion();
        });

        document.getElementById('share-analysis').addEventListener('click', () => {
            this.shareAnalysis();
        });

        // Footer links
        document.getElementById('settings-link').addEventListener('click', () => {
            this.openSettings();
        });

        document.getElementById('help-link').addEventListener('click', () => {
            this.openHelp();
        });

        document.getElementById('about-link').addEventListener('click', () => {
            this.openAbout();
        });
    }

    async loadCurrentTab() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            const urlElement = document.getElementById('current-url');
            
            if (tab && tab.url) {
                const domain = new URL(tab.url).hostname;
                urlElement.textContent = domain;
                urlElement.title = tab.url;
                
                // Check if it's a supported platform
                const isSupported = this.isSupportedPlatform(tab.url);
                const analysisBtn = document.getElementById('start-analysis');
                
                if (isSupported) {
                    analysisBtn.disabled = false;
                    analysisBtn.classList.remove('disabled');
                } else {
                    analysisBtn.disabled = true;
                    analysisBtn.classList.add('disabled');
                    analysisBtn.title = 'This platform is not supported for analysis';
                }
            } else {
                urlElement.textContent = 'No active tab';
            }
        } catch (error) {
            console.error('Error loading current tab:', error);
            document.getElementById('current-url').textContent = 'Error loading tab';
        }
    }

    isSupportedPlatform(url) {
        const supportedDomains = [
            'docsend.com',
            'pitch.com',
            'slideshare.net',
            'speakerdeck.com',
            'prezi.com'
        ];
        
        try {
            const domain = new URL(url).hostname;
            return supportedDomains.some(supported => domain.includes(supported));
        } catch {
            return false;
        }
    }

    async loadSettings() {
        try {
            const settings = await chrome.storage.sync.get(['apiKey', 'model', 'analysisDepth']);
            
            if (!settings.apiKey) {
                this.showError('API key not configured. Please check settings.');
                return;
            }
            
            // Update UI based on settings
            this.updateSettingsUI(settings);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    updateSettingsUI(settings) {
        // Update any UI elements based on settings
        const modelElement = document.querySelector('.model-info');
        if (modelElement) {
            modelElement.textContent = `Model: ${settings.model || 'gpt-4o'}`;
        }
    }

    async startAnalysis() {
        if (this.isAnalyzing) return;

        try {
            this.isAnalyzing = true;
            this.showLoading();
            this.hideError();
            this.hideResults();

            // Get current tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab) {
                throw new Error('No active tab found');
            }

            // Extract content from the page
            const content = await this.extractPageContent(tab.id);
            
            if (!content || content.length < 100) {
                throw new Error('Insufficient content found on this page');
            }

            // Send content to background script for analysis
            const analysis = await this.analyzeContent(content, tab.url);
            
            this.currentAnalysis = analysis;
            this.displayResults(analysis);
            this.hideLoading();
            
        } catch (error) {
            console.error('Analysis failed:', error);
            this.showError(error.message);
            this.hideLoading();
        } finally {
            this.isAnalyzing = false;
        }
    }

    async extractPageContent(tabId) {
        return new Promise((resolve, reject) => {
            chrome.tabs.sendMessage(tabId, { action: 'extractContent' }, (response) => {
                if (chrome.runtime.lastError) {
                    reject(new Error('Failed to extract content from page'));
                } else if (response && response.content) {
                    resolve(response.content);
                } else {
                    reject(new Error('No content extracted from page'));
                }
            });
        });
    }

    async analyzeContent(content, url) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage({
                action: 'analyzeContent',
                content: content,
                url: url
            }, (response) => {
                if (chrome.runtime.lastError) {
                    reject(new Error('Failed to analyze content'));
                } else if (response && response.success) {
                    resolve(response.analysis);
                } else {
                    reject(new Error(response?.error || 'Analysis failed'));
                }
            });
        });
    }

    showLoading() {
        document.getElementById('loading-section').style.display = 'block';
        document.getElementById('start-analysis').disabled = true;
        document.getElementById('start-analysis').classList.add('loading');
    }

    hideLoading() {
        document.getElementById('loading-section').style.display = 'none';
        document.getElementById('start-analysis').disabled = false;
        document.getElementById('start-analysis').classList.remove('loading');
    }

    showError(message) {
        document.getElementById('error-message').textContent = message;
        document.getElementById('error-section').style.display = 'block';
    }

    hideError() {
        document.getElementById('error-section').style.display = 'none';
    }

    displayResults(analysis) {
        // Populate each result section
        this.populateSection('executive-summary', analysis.executiveSummary);
        this.populateSection('key-metrics', analysis.keyMetrics);
        this.populateSection('strengths-weaknesses', analysis.strengthsWeaknesses);
        this.populateSection('market-analysis', analysis.marketAnalysis);
        this.populateSection('investment-recommendation', analysis.investmentRecommendation);

        // Show results section
        document.getElementById('results-section').style.display = 'block';
        document.getElementById('clear-results').style.display = 'inline-block';
    }

    populateSection(elementId, content) {
        const element = document.getElementById(elementId);
        if (element && content) {
            element.innerHTML = this.formatContent(content);
        }
    }

    formatContent(content) {
        if (typeof content === 'string') {
            return content.replace(/\n/g, '<br>');
        } else if (Array.isArray(content)) {
            return content.map(item => `<li>${item}</li>`).join('');
        } else if (typeof content === 'object') {
            return Object.entries(content)
                .map(([key, value]) => `<strong>${key}:</strong> ${value}`)
                .join('<br>');
        }
        return content;
    }

    hideResults() {
        document.getElementById('results-section').style.display = 'none';
        document.getElementById('clear-results').style.display = 'none';
    }

    clearResults() {
        this.currentAnalysis = null;
        this.hideResults();
        this.hideError();
    }

    async exportResults() {
        if (!this.currentAnalysis) return;

        try {
            const exportData = {
                timestamp: new Date().toISOString(),
                url: document.getElementById('current-url').title,
                analysis: this.currentAnalysis
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `pitch-analysis-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error('Export failed:', error);
            this.showError('Failed to export results');
        }
    }

    async saveToNotion() {
        if (!this.currentAnalysis) return;

        try {
            // This would integrate with Notion API
            chrome.runtime.sendMessage({
                action: 'saveToNotion',
                analysis: this.currentAnalysis
            }, (response) => {
                if (response && response.success) {
                    this.showNotification('Saved to Notion successfully!');
                } else {
                    this.showError('Failed to save to Notion');
                }
            });
        } catch (error) {
            console.error('Notion save failed:', error);
            this.showError('Failed to save to Notion');
        }
    }

    async shareAnalysis() {
        if (!this.currentAnalysis) return;

        try {
            const shareText = `Pitch Deck Analysis:\n\n${this.currentAnalysis.executiveSummary}`;
            
            if (navigator.share) {
                await navigator.share({
                    title: 'Pitch Deck Analysis',
                    text: shareText
                });
            } else {
                // Fallback to clipboard
                await navigator.clipboard.writeText(shareText);
                this.showNotification('Analysis copied to clipboard!');
            }
        } catch (error) {
            console.error('Share failed:', error);
            this.showError('Failed to share analysis');
        }
    }

    showNotification(message) {
        // Create a temporary notification
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: #4CAF50;
            color: white;
            padding: 10px 15px;
            border-radius: 4px;
            z-index: 1000;
            font-size: 14px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }

    openSettings() {
        chrome.runtime.openOptionsPage();
    }

    openHelp() {
        chrome.tabs.create({ url: 'https://github.com/your-repo/agent-inside-extension#help' });
    }

    openAbout() {
        chrome.tabs.create({ url: 'https://github.com/your-repo/agent-inside-extension' });
    }
}

// Initialize the popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PopupController();
});
