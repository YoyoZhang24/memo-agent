# Chrome Extension Settings

This file contains default settings and configuration options for the Agent Inside Extension.

## Default Configuration

```json
{
  "apiKey": "",
  "model": "gpt-4o",
  "analysisDepth": "detailed",
  "enableLogging": false,
  "notionToken": "",
  "n8nWebhook": "",
  "notionDatabaseId": ""
}
```

## Settings Description

- **apiKey**: Your OpenAI API key (required)
- **model**: LLM model to use (gpt-4o, gpt-4, gpt-3.5-turbo)
- **analysisDepth**: Analysis depth (quick, detailed, comprehensive)
- **enableLogging**: Enable analysis history logging
- **notionToken**: Notion integration token (optional)
- **n8nWebhook**: N8N workflow webhook URL (optional)
- **notionDatabaseId**: Notion database ID for saving analyses (optional)

## Platform Support

The extension supports the following platforms:
- DocSend (docsend.com)
- Pitch.com (pitch.com)
- SlideShare (slideshare.net)
- SpeakerDeck (speakerdeck.com)
- Prezi (prezi.com)
- Canva (canva.com)
- Google Slides (google.com/slides)
- Microsoft PowerPoint Online (microsoft.com/powerpoint)

## API Limits

- OpenAI API rate limits apply
- Default timeout: 30 seconds
- Maximum tokens per request: 2000
- Temperature setting: 0.3 (for consistent results)

## Privacy

- All analysis data is processed by OpenAI
- No data is stored on external servers unless configured
- Analysis history is stored locally in Chrome storage
- Optional integrations (Notion, N8N) require explicit configuration
