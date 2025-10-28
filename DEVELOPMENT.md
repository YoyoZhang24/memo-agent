# Agent Inside Extension - Development Guide

## Architecture Overview

The Chrome extension follows a modular architecture with clear separation of concerns:

### Core Components

1. **Manifest (manifest.json)**: Extension configuration and permissions
2. **Popup (popup/)**: User interface and interaction logic
3. **Content Script (content/)**: Page content extraction
4. **Background Service (background/)**: API calls and background processing
5. **Utilities (utils/)**: Shared functionality and configuration
6. **Integrations (integration/)**: Optional third-party integrations

### Data Flow

```
User clicks extension → Popup opens → Content script extracts page data → 
Background service calls LLM API → Results displayed in popup → 
Optional: Save to Notion/N8N
```

## Development Setup

### Prerequisites

- Chrome browser (latest version)
- OpenAI API key
- Basic knowledge of JavaScript and Chrome extension APIs

### Local Development

1. **Load Extension**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the project folder

2. **Make Changes**:
   - Edit files as needed
   - Click the refresh button on the extension card
   - Test changes in the browser

3. **Debug**:
   - Use Chrome DevTools for popup debugging
   - Check `chrome://extensions/` for background script errors
   - Use console.log for debugging

## File Structure Details

### manifest.json
- Defines extension permissions and structure
- Specifies content scripts and background service worker
- Sets up host permissions for API calls

### popup/popup.html
- Main UI structure
- Includes all necessary HTML elements
- Links to CSS and JavaScript files

### popup/popup.js
- Main UI controller class
- Handles user interactions
- Manages state and communication with other components

### content/content.js
- Content extraction logic
- Platform-specific extraction methods
- Handles communication with popup

### background/background.js
- Service worker for background tasks
- LLM API integration
- Message handling between components

### utils/
- **config.js**: Configuration constants and settings
- **api-client.js**: OpenAI API client with error handling
- **dom-utils.js**: DOM manipulation utilities

### integration/
- **n8n-integration.js**: N8N workflow integration
- **notion-integration.js**: Notion API integration

## API Integration

### OpenAI API
- Uses GPT-4o by default
- Implements proper error handling
- Includes rate limiting and timeout handling
- Supports different analysis depths

### Notion API
- Creates structured pages with analysis results
- Supports database creation
- Handles authentication and error cases

### N8N Integration
- Sends analysis data to webhook endpoints
- Includes usage analytics
- Handles detection logging

## Testing

### Manual Testing
1. Test on different pitch deck platforms
2. Verify API key configuration
3. Test export functionality
4. Check error handling scenarios

### Test Cases
- Valid pitch deck analysis
- Invalid API key handling
- Network error scenarios
- Unsupported platform detection
- Export functionality
- Integration features

## Deployment

### Chrome Web Store
1. Create a developer account
2. Prepare extension package
3. Upload and submit for review
4. Handle review feedback

### Manual Distribution
1. Package extension files
2. Provide installation instructions
3. Include configuration guide

## Security Considerations

- API keys are stored in Chrome sync storage
- No sensitive data is logged
- Content extraction respects page permissions
- API calls use HTTPS only

## Performance Optimization

- Lazy loading of components
- Efficient content extraction
- Background processing for API calls
- Minimal DOM manipulation

## Troubleshooting

### Common Issues
1. **API Key Errors**: Verify key is valid and has sufficient credits
2. **Content Extraction**: Check if page structure has changed
3. **Permission Issues**: Verify manifest permissions
4. **Network Errors**: Check internet connection and API status

### Debug Steps
1. Check Chrome extension console
2. Verify API key configuration
3. Test on different platforms
4. Check network requests in DevTools

## Future Enhancements

- Additional LLM providers
- More export formats
- Advanced analytics
- Team collaboration features
- Custom analysis templates
