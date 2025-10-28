// api-client.js - API client for LLM interactions

class APIClient {
    constructor(config) {
        this.config = config;
        this.baseURL = CONFIG.API.OPENAI_BASE_URL;
        this.timeout = CONFIG.API.TIMEOUT;
    }

    async analyzeWithLLM(prompt, options = {}) {
        try {
            const requestConfig = {
                model: options.model || this.config.model || CONFIG.API.DEFAULT_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: this.getSystemPrompt(options.analysisDepth)
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: options.maxTokens || CONFIG.API.MAX_TOKENS,
                temperature: options.temperature || CONFIG.API.TEMPERATURE
            };

            const response = await this.makeRequest('/chat/completions', requestConfig);
            return response.choices[0].message.content;
        } catch (error) {
            console.error('LLM API call failed:', error);
            throw this.handleAPIError(error);
        }
    }

    async makeRequest(endpoint, data) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.config.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    getSystemPrompt(analysisDepth = 'detailed') {
        const basePrompt = `You are an expert startup analyst and investor with 15+ years of experience evaluating early-stage companies. You have analyzed thousands of pitch decks and have a deep understanding of what makes startups successful.`;

        const depthPrompts = {
            quick: `${basePrompt}

Provide a concise analysis focusing on:
- Key business metrics
- Main value proposition
- Investment recommendation (pass/consider/invest)

Keep responses brief and actionable.`,

            detailed: `${basePrompt}

Provide a comprehensive analysis including:
- Executive summary (2-3 sentences)
- Key metrics and financial data
- Strengths and potential concerns
- Market analysis and competitive positioning
- Investment recommendation with rationale

Be specific, data-driven, and provide actionable insights.`,

            comprehensive: `${basePrompt}

Provide an exhaustive analysis covering:
- Executive summary and company overview
- Detailed financial metrics and projections
- Comprehensive strengths/weaknesses analysis
- Deep market analysis including TAM/SAM/SOM
- Competitive landscape analysis
- Team assessment
- Risk analysis
- Investment recommendation with detailed thesis
- Suggested due diligence questions

Be extremely thorough and provide detailed, actionable insights.`
        };

        return depthPrompts[analysisDepth] || depthPrompts.detailed;
    }

    handleAPIError(error) {
        if (error.name === 'AbortError') {
            return new Error('Request timeout. Please try again.');
        }

        if (error.message.includes('401')) {
            return new Error('Invalid API key. Please check your settings.');
        }

        if (error.message.includes('429')) {
            return new Error('Rate limit exceeded. Please try again later.');
        }

        if (error.message.includes('500')) {
            return new Error('Server error. Please try again later.');
        }

        if (error.message.includes('network') || error.message.includes('fetch')) {
            return new Error('Network error. Please check your connection.');
        }

        return new Error(error.message || 'An unexpected error occurred.');
    }

    async validateAPIKey(apiKey) {
        try {
            const response = await fetch(`${this.baseURL}/models`, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                }
            });

            return response.ok;
        } catch (error) {
            return false;
        }
    }

    async getAvailableModels(apiKey) {
        try {
            const response = await fetch(`${this.baseURL}/models`, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch models');
            }

            const data = await response.json();
            return data.data
                .filter(model => model.id.includes('gpt'))
                .map(model => ({
                    id: model.id,
                    name: model.id,
                    description: model.id.includes('gpt-4') ? 'Most capable model' : 'Fast and efficient'
                }));
        } catch (error) {
            console.error('Failed to fetch models:', error);
            return [];
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APIClient;
} else {
    window.APIClient = APIClient;
}
