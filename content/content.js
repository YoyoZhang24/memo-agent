// content.js - Content script for extracting page content

class ContentExtractor {
    constructor() {
        this.init();
    }

    init() {
        // Listen for messages from popup
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'extractContent') {
                this.extractContent().then(content => {
                    sendResponse({ content: content });
                }).catch(error => {
                    sendResponse({ error: error.message });
                });
                return true; // Keep message channel open for async response
            }
        });

        // Auto-detect pitch deck pages
        this.detectPitchDeck();
    }

    async extractContent() {
        try {
            const content = {
                url: window.location.href,
                title: document.title,
                timestamp: new Date().toISOString(),
                text: this.extractTextContent(),
                images: this.extractImages(),
                metadata: this.extractMetadata(),
                structure: this.extractStructure()
            };

            return content;
        } catch (error) {
            console.error('Content extraction failed:', error);
            throw new Error('Failed to extract content from page');
        }
    }

    extractTextContent() {
        // Remove script and style elements
        const scripts = document.querySelectorAll('script, style, nav, header, footer');
        scripts.forEach(el => el.remove());

        // Extract text from main content areas
        const contentSelectors = [
            'main',
            '[role="main"]',
            '.content',
            '.main-content',
            '.slide',
            '.slide-content',
            '.presentation',
            '.deck',
            '.pitch-deck',
            'article',
            '.article-content'
        ];

        let mainContent = '';
        
        // Try to find main content area first
        for (const selector of contentSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                mainContent = this.getTextFromElement(element);
                break;
            }
        }

        // Fallback to body if no main content found
        if (!mainContent) {
            mainContent = this.getTextFromElement(document.body);
        }

        // Clean up the text
        return this.cleanText(mainContent);
    }

    getTextFromElement(element) {
        if (!element) return '';

        // Clone the element to avoid modifying the original
        const clone = element.cloneNode(true);
        
        // Remove unwanted elements
        const unwantedSelectors = [
            'script', 'style', 'nav', 'header', 'footer',
            '.advertisement', '.ad', '.sidebar', '.menu',
            '.navigation', '.nav', '.social-share', '.share'
        ];
        
        unwantedSelectors.forEach(selector => {
            const elements = clone.querySelectorAll(selector);
            elements.forEach(el => el.remove());
        });

        return clone.textContent || clone.innerText || '';
    }

    cleanText(text) {
        if (!text) return '';

        return text
            .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
            .replace(/\n\s*\n/g, '\n') // Remove empty lines
            .trim();
    }

    extractImages() {
        const images = [];
        const imgElements = document.querySelectorAll('img');
        
        imgElements.forEach(img => {
            if (img.src && !img.src.startsWith('data:')) {
                images.push({
                    src: img.src,
                    alt: img.alt || '',
                    width: img.width || img.naturalWidth,
                    height: img.height || img.naturalHeight
                });
            }
        });

        return images;
    }

    extractMetadata() {
        const metadata = {
            title: document.title,
            description: this.getMetaContent('description'),
            keywords: this.getMetaContent('keywords'),
            author: this.getMetaContent('author'),
            ogTitle: this.getMetaContent('og:title'),
            ogDescription: this.getMetaContent('og:description'),
            ogImage: this.getMetaContent('og:image'),
            twitterTitle: this.getMetaContent('twitter:title'),
            twitterDescription: this.getMetaContent('twitter:description'),
            twitterImage: this.getMetaContent('twitter:image')
        };

        return metadata;
    }

    getMetaContent(name) {
        const meta = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
        return meta ? meta.getAttribute('content') : '';
    }

    extractStructure() {
        const structure = {
            headings: this.extractHeadings(),
            lists: this.extractLists(),
            tables: this.extractTables(),
            slides: this.extractSlides()
        };

        return structure;
    }

    extractHeadings() {
        const headings = [];
        const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        
        headingElements.forEach(heading => {
            headings.push({
                level: parseInt(heading.tagName.charAt(1)),
                text: heading.textContent.trim(),
                id: heading.id || ''
            });
        });

        return headings;
    }

    extractLists() {
        const lists = [];
        const listElements = document.querySelectorAll('ul, ol');
        
        listElements.forEach(list => {
            const items = Array.from(list.querySelectorAll('li')).map(li => li.textContent.trim());
            lists.push({
                type: list.tagName.toLowerCase(),
                items: items
            });
        });

        return lists;
    }

    extractTables() {
        const tables = [];
        const tableElements = document.querySelectorAll('table');
        
        tableElements.forEach(table => {
            const rows = Array.from(table.querySelectorAll('tr')).map(row => {
                return Array.from(row.querySelectorAll('td, th')).map(cell => cell.textContent.trim());
            });
            
            tables.push({
                headers: rows[0] || [],
                data: rows.slice(1)
            });
        });

        return tables;
    }

    extractSlides() {
        const slides = [];
        
        // Common slide selectors for different platforms
        const slideSelectors = [
            '.slide',
            '.slide-content',
            '.presentation-slide',
            '.deck-slide',
            '[data-slide]',
            '.swiper-slide',
            '.carousel-item'
        ];

        slideSelectors.forEach(selector => {
            const slideElements = document.querySelectorAll(selector);
            slideElements.forEach((slide, index) => {
                slides.push({
                    index: index,
                    content: this.getTextFromElement(slide),
                    images: Array.from(slide.querySelectorAll('img')).map(img => ({
                        src: img.src,
                        alt: img.alt || ''
                    }))
                });
            });
        });

        return slides;
    }

    detectPitchDeck() {
        // Auto-detect if this is a pitch deck page
        const indicators = [
            'pitch deck',
            'pitch deck',
            'startup presentation',
            'investor deck',
            'business plan',
            'company overview',
            'fundraising',
            'series a',
            'series b',
            'seed round'
        ];

        const pageText = document.body.textContent.toLowerCase();
        const titleText = document.title.toLowerCase();
        
        const isPitchDeck = indicators.some(indicator => 
            pageText.includes(indicator) || titleText.includes(indicator)
        );

        if (isPitchDeck) {
            // Send message to background script about detected pitch deck
            chrome.runtime.sendMessage({
                action: 'pitchDeckDetected',
                url: window.location.href,
                title: document.title
            });
        }
    }

    // Platform-specific extractors
    extractDocSendContent() {
        // DocSend specific extraction logic
        const slides = document.querySelectorAll('.slide, .slide-content');
        const content = Array.from(slides).map(slide => ({
            content: slide.textContent.trim(),
            images: Array.from(slide.querySelectorAll('img')).map(img => img.src)
        }));
        
        return content;
    }

    extractPitchContent() {
        // Pitch.com specific extraction logic
        const slides = document.querySelectorAll('.slide-container, .slide');
        const content = Array.from(slides).map(slide => ({
            content: slide.textContent.trim(),
            images: Array.from(slide.querySelectorAll('img')).map(img => img.src)
        }));
        
        return content;
    }

    extractSlideShareContent() {
        // SlideShare specific extraction logic
        const slides = document.querySelectorAll('.slide, .slide-content');
        const content = Array.from(slides).map(slide => ({
            content: slide.textContent.trim(),
            images: Array.from(slide.querySelectorAll('img')).map(img => img.src)
        }));
        
        return content;
    }
}

// Initialize content extractor
new ContentExtractor();
