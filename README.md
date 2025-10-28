# Agent Inside Extension

A Chrome extension that analyzes startup pitch decks using AI.

## Features

- **AI-Powered Analysis**: Uses OpenAI GPT-4o to analyze pitch decks
- **Multi-Platform Support**: Works with DocSend, Pitch.com, SlideShare, and more
- **Structured Output**: Provides executive summary, key metrics, strengths/weaknesses, market analysis, and investment recommendations
- **Export Options**: Export results to JSON, save to Notion, or share analysis
- **Background Processing**: Runs analysis in the background for better performance
- **Optional Integrations**: Connect with n8n workflows and Notion databases

## Installation

1. Clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the extension folder
5. Configure your API key in the extension settings

## Configuration

### Required Settings

- **OpenAI API Key**: Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)

### Optional Settings

- **Model Selection**: Choose between GPT-4o, GPT-4, or GPT-3.5-turbo
- **Analysis Depth**: Quick, Detailed, or Comprehensive analysis
- **Notion Integration**: Add your Notion token and database ID
- **N8N Integration**: Add your n8n webhook URL for workflow automation

## Usage

1. Navigate to a pitch deck on a supported platform
2. Click the extension icon in your browser toolbar
3. Click "Start Analysis" to begin the AI analysis
4. View the structured results in the popup
5. Export, save, or share the analysis as needed

## Supported Platforms

- DocSend
- Pitch.com
- SlideShare
- SpeakerDeck
- Prezi
- Canva presentations
- Google Slides
- Microsoft PowerPoint Online

## File Structure

```
memo-agent/
├── manifest.json              # Extension manifest
├── popup/
│   ├── popup.html            # Main UI
│   └── popup.js             # UI logic
├── content/
│   └── content.js           # Content extraction
├── background/
│   └── background.js        # Service worker & API calls
├── css/
│   └── popup.css           # Styling
├── utils/
│   ├── config.js           # Configuration
│   ├── api-client.js       # API client
│   └── dom-utils.js        # DOM utilities
├── integration/
│   ├── n8n-integration.js  # N8N workflow integration
│   └── notion-integration.js # Notion API integration
├── assets/                  # Static assets
└── icons/                  # Extension icons
```

## Development

### Prerequisites

- Node.js (for development tools)
- Chrome browser
- OpenAI API key

### Setup

1. Clone the repository
2. Install dependencies (if any)
3. Load the extension in Chrome developer mode
4. Make changes and reload the extension

### Testing

- Test on various pitch deck platforms
- Verify API key configuration
- Test export and integration features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Review the configuration settings

## Changelog

### v1.0.0
- Initial release
- AI-powered pitch deck analysis
- Multi-platform support
- Export and integration features