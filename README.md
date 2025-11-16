# Telangana Transport — Minister AI Response Demo

A beautiful, secure demo website showcasing AI-powered Q&A system for Telangana Transport & Road Safety. Users can interact with predefined questions ("Talk to Minister") or ask custom questions ("Phone with Ponnam") and receive official-style answers in Telugu with AI-generated audio.

## 🎯 Features

- **💬 Talk to Minister**: Select from 100 predefined Transport & Road Safety questions with instant Telugu answers
- **📞 Phone with Ponnam**: Ask custom questions and get AI-generated Telugu answers using Ponnam's voice
- **🎤 AI Voice Synthesis**: ElevenLabs TTS integration for natural Telugu speech
- **🤖 AI Text Generation**: OpenAI GPT-4o for intelligent Telugu responses
- **⚡ Smart Caching**: In-memory cache to avoid duplicate API calls
- **🛡️ Input Sanitization**: Security filters for profanity and policy violations
- **📱 Responsive Design**: Beautiful UI that works on all devices
- **🎨 Modern UX**: Glassmorphism effects, smooth animations, and intuitive interface

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- OpenAI API key
- ElevenLabs API key with voice clone ID

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd telangana-transport-minister-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
   ELEVEN_VOICE_ID=your_elevenlabs_voice_id_here
   BASE_URL=http://localhost:3000
   ```

   **Important**: Copy your API keys from:
   - `openaikey.txt` → `OPENAI_API_KEY`
   - `elevenlabsapikey.txt` → `ELEVENLABS_API_KEY`
   - `tempvoiceid.txt` → `ELEVEN_VOICE_ID`

4. **Add placeholder images** (optional)

   Place these images in `public/assets/`:
   - `gov_logo.png` - Government logo (centered)
   - `minister.jpg` - Minister photo (right side)
   - `cm_left.jpg` - CM photo (left side)
   - `cm_right.jpg` - Alternative CM photo

   If images are missing, the UI will show gradient placeholders.

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
telangana-transport-minister-ai/
├── pages/
│   ├── _app.js          # Next.js app wrapper
│   ├── index.js         # Main UI page
│   └── api/
│       └── ask.js       # API route for Q&A handling
├── public/
│   └── assets/          # Images (logos, photos)
├── data/
│   └── questions.json   # 100 predefined Q&A pairs
├── styles/
│   └── globals.css      # Global styles & Tailwind
├── .env.local          # Environment variables (create this)
├── .env.example        # Example env file
├── package.json        # Dependencies
├── tailwind.config.js  # Tailwind configuration
└── README.md           # This file
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key for text generation | Yes |
| `ELEVENLABS_API_KEY` | ElevenLabs API key for TTS | Yes |
| `ELEVEN_VOICE_ID` | ElevenLabs voice clone ID | Yes |
| `BASE_URL` | Base URL for the application | No (default: localhost:3000) |

### Getting ElevenLabs Voice ID

1. Sign up/login at [ElevenLabs](https://elevenlabs.io)
2. Create or clone a voice in your dashboard
3. Copy the Voice ID from the voice settings
4. Add it to your `.env.local` file

**Note**: Currently using temporary voice ID. Replace with actual Minister voice ID once confirmed.

## 🎨 Usage

### Talk to Minister (Predefined Questions)

1. Click on "💬 Talk to Minister" tab
2. Select a question from the dropdown (100 available)
3. Click "Ask Minister"
4. View the Telugu answer and play the audio

### Phone with Ponnam (Custom Questions)

1. Click on "📞 Phone with Ponnam" tab
2. Type your question in the text area
3. Click "📞 Call Ponnam"
4. Wait for AI to generate Telugu answer
5. View the answer and play the synthesized audio

## 🔒 Security & Compliance

### Input Sanitization

- HTML tags and scripts are removed
- Profanity filter blocks inappropriate content
- Input length limited to 500 characters
- Policy-violating questions return polite fallback messages

### AI-Generated Content Labeling

All AI-generated content displays a visible disclaimer:
> "⚠️ AI-generated content — Produced with Minister's explicit consent. For official matters, contact the Ministry."

### Consent & Compliance

- **Important**: Keep signed consent documents and consent recordings in secure storage (do not upload to public repo)
- All AI-generated audio/text must display consent labels
- User input is sanitized and validated before processing

## 🚀 Production Deployment

### Recommended Improvements

1. **Caching**: Replace in-memory cache with Redis
2. **Audio Storage**: Use cloud storage (S3, CloudFront) instead of base64 in responses
3. **Rate Limiting**: Implement API rate limiting
4. **Logging**: Add comprehensive logging and audit trails
5. **RBAC**: Add role-based access control for sensitive operations
6. **Monitoring**: Set up error tracking and performance monitoring
7. **Profanity Filter**: Expand profanity word list for production

### Deployment Options

- **Vercel**: `vercel deploy`
- **AWS**: S3 + CloudFront + Lambda
- **Government Cloud**: Follow your organization's deployment guidelines

## 📝 API Endpoints

### POST `/api/ask`

Handles both predefined and custom questions.

**Request Body:**
```json
{
  "type": "predefined" | "custom",
  "questionId": "string" (for predefined),
  "question": "string" (for custom)
}
```

**Response:**
```json
{
  "text": "Telugu answer text",
  "audioUrl": "data:audio/mpeg;base64,...",
  "cached": false
}
```

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Tech Stack

- **Framework**: Next.js 14 (Pages Router)
- **UI**: React 18 + Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: OpenAI GPT-4o
- **TTS**: ElevenLabs API
- **HTTP Client**: Axios

## 📞 Support

For issues or questions:
- Check the API key configurations
- Verify environment variables are set correctly
- Ensure all dependencies are installed
- Check browser console for errors

## 📄 License

This is a demo project for Telangana Transport Department.

## ⚠️ Important Notes

1. **API Keys**: Never commit API keys to version control. Use `.env.local` file.
2. **Voice ID**: Replace temporary voice ID with actual Minister voice ID once confirmed.
3. **Consent**: Ensure proper consent documentation is maintained securely.
4. **Production**: This is a demo. Implement production-grade security and infrastructure before deployment.

---

**Built with ❤️ for Telangana Transport Department**


