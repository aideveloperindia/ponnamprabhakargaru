# Google Cloud Text-to-Speech Setup for Natural Telugu

Google Cloud TTS provides the most natural Telugu pronunciation with neural voices specifically trained for Telugu.

## Setup Steps

### Option 1: Using API Key (Simpler)

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Create a new project or select existing one

2. **Enable Text-to-Speech API**
   - Go to "APIs & Services" > "Library"
   - Search for "Cloud Text-to-Speech API"
   - Click "Enable"

3. **Create API Key**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy the API key

4. **Add to .env.local**
   ```
   GOOGLE_CLOUD_API_KEY=your_api_key_here
   ```

### Option 2: Using Service Account (Recommended for Production)

1. **Create Service Account**
   - Go to "IAM & Admin" > "Service Accounts"
   - Click "Create Service Account"
   - Name it (e.g., "tts-service")
   - Grant role: "Cloud Text-to-Speech API User"

2. **Create Key**
   - Click on the service account
   - Go to "Keys" tab
   - Click "Add Key" > "Create new key"
   - Choose JSON format
   - Download the JSON file

3. **Add to Project**
   - Save the JSON file in your project root (e.g., `google-credentials.json`)
   - Add to `.env.local`:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
   ```

4. **Add to .gitignore**
   ```
   google-credentials.json
   ```

## Telugu Voice Options

Google Cloud TTS offers these Telugu voices:

- **te-IN-Wavenet-A** (Female, Neural) - Most natural
- **te-IN-Wavenet-B** (Male, Neural) - Most natural
- **te-IN-Wavenet-C** (Female, Neural)
- **te-IN-Wavenet-D** (Male, Neural)
- **te-IN-Standard-A** (Female)
- **te-IN-Standard-B** (Male)

**Current setting**: Using `te-IN-Wavenet-A` (Female, Neural) for best natural pronunciation.

## Pricing

- **Free Tier**: 0-4 million characters per month
- **Paid**: $4 per 1 million characters after free tier
- Very affordable for government projects

## Benefits

✅ **Natural Telugu Pronunciation** - Neural voices trained specifically for Telugu
✅ **Better than ElevenLabs** - More accurate for Indian languages
✅ **Free Tier Available** - 4 million characters/month free
✅ **Government Approved** - Used by many Indian government projects
✅ **Reliable** - Google's infrastructure

## Testing

After setup, restart the server and test with a Telugu question. The pronunciation should be much more natural!

