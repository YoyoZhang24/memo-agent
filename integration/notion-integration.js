// notion-integration.js - Integration with Notion API

class NotionIntegration {
    constructor(config) {
        this.config = config;
        this.token = config.notionToken;
        this.baseURL = 'https://api.notion.com/v1';
    }

    async saveAnalysisToNotion(analysisData) {
        if (!this.token) {
            throw new Error('Notion token not configured');
        }

        try {
            const pageData = this.formatAnalysisForNotion(analysisData);
            
            const response = await fetch(`${this.baseURL}/pages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json',
                    'Notion-Version': '2022-06-28'
                },
                body: JSON.stringify(pageData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Notion API error: ${errorData.message}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Notion integration failed:', error);
            throw error;
        }
    }

    formatAnalysisForNotion(analysisData) {
        const { analysis, url, title, timestamp } = analysisData;

        return {
            parent: {
                database_id: this.config.notionDatabaseId || 'your-database-id'
            },
            properties: {
                Title: {
                    title: [
                        {
                            text: {
                                content: title || 'Pitch Deck Analysis'
                            }
                        }
                    ]
                },
                URL: {
                    url: url
                },
                Date: {
                    date: {
                        start: timestamp
                    }
                },
                Status: {
                    select: {
                        name: 'Completed'
                    }
                }
            },
            children: [
                {
                    object: 'block',
                    type: 'heading_2',
                    heading_2: {
                        rich_text: [
                            {
                                text: {
                                    content: 'Executive Summary'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: [
                            {
                                text: {
                                    content: analysis.executiveSummary || 'No summary available'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'heading_2',
                    heading_2: {
                        rich_text: [
                            {
                                text: {
                                    content: 'Key Metrics'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: [
                            {
                                text: {
                                    content: analysis.keyMetrics || 'No metrics available'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'heading_2',
                    heading_2: {
                        rich_text: [
                            {
                                text: {
                                    content: 'Strengths & Weaknesses'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: [
                            {
                                text: {
                                    content: analysis.strengthsWeaknesses || 'No assessment available'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'heading_2',
                    heading_2: {
                        rich_text: [
                            {
                                text: {
                                    content: 'Market Analysis'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: [
                            {
                                text: {
                                    content: analysis.marketAnalysis || 'No market analysis available'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'heading_2',
                    heading_2: {
                        rich_text: [
                            {
                                text: {
                                    content: 'Investment Recommendation'
                                }
                            }
                        ]
                    }
                },
                {
                    object: 'block',
                    type: 'paragraph',
                    paragraph: {
                        rich_text: [
                            {
                                text: {
                                    content: analysis.investmentRecommendation || 'No recommendation available'
                                }
                            }
                        ]
                    }
                }
            ]
        };
    }

    async createNotionDatabase(parentPageId) {
        if (!this.token) {
            throw new Error('Notion token not configured');
        }

        try {
            const databaseData = {
                parent: {
                    page_id: parentPageId
                },
                title: [
                    {
                        text: {
                            content: 'Pitch Deck Analyses'
                        }
                    }
                ],
                properties: {
                    Title: {
                        title: {}
                    },
                    URL: {
                        url: {}
                    },
                    Date: {
                        date: {}
                    },
                    Status: {
                        select: {
                            options: [
                                {
                                    name: 'Completed',
                                    color: 'green'
                                },
                                {
                                    name: 'In Progress',
                                    color: 'yellow'
                                },
                                {
                                    name: 'Failed',
                                    color: 'red'
                                }
                            ]
                        }
                    },
                    Company: {
                        rich_text: {}
                    },
                    Industry: {
                        select: {
                            options: []
                        }
                    },
                    Investment_Stage: {
                        select: {
                            options: [
                                { name: 'Pre-Seed', color: 'blue' },
                                { name: 'Seed', color: 'green' },
                                { name: 'Series A', color: 'orange' },
                                { name: 'Series B', color: 'red' },
                                { name: 'Series C+', color: 'purple' }
                            ]
                        }
                    }
                }
            };

            const response = await fetch(`${this.baseURL}/databases`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json',
                    'Notion-Version': '2022-06-28'
                },
                body: JSON.stringify(databaseData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Notion API error: ${errorData.message}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Notion database creation failed:', error);
            throw error;
        }
    }

    async validateNotionToken(token) {
        try {
            const response = await fetch(`${this.baseURL}/users/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Notion-Version': '2022-06-28'
                }
            });

            return response.ok;
        } catch (error) {
            return false;
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotionIntegration;
} else {
    window.NotionIntegration = NotionIntegration;
}
