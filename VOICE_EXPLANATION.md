# Voice Cloning vs Natural Telugu Pronunciation

## Important: Voice Choice

You have two options for audio generation:

### Option 1: ElevenLabs (Default - Minister's Cloned Voice) ✅
- **Voice**: Uses your cloned Minister voice (voice ID: 7E1jex3rXhvGTdptyN4L)
- **Pronunciation**: May not be perfect for Telugu
- **Benefit**: Same voice as Minister
- **Setting**: `USE_GOOGLE_TTS=false` (default)

### Option 2: Google Cloud TTS (Natural Telugu Pronunciation)
- **Voice**: Pre-built Telugu neural voice (te-IN-Wavenet-A)
- **Pronunciation**: Perfect natural Telugu pronunciation
- **Benefit**: Much better Telugu pronunciation
- **Trade-off**: Different voice (not Minister's cloned voice)
- **Setting**: `USE_GOOGLE_TTS=true` in .env.local

## Current Setup

**Default**: Using ElevenLabs to preserve Minister's voice clone
- The voice will sound like the Minister
- Telugu pronunciation may not be perfect

## To Switch to Google Cloud TTS

1. Edit `.env.local` file
2. Change: `USE_GOOGLE_TTS=true`
3. Restart server
4. You'll get perfect Telugu pronunciation but different voice

## Recommendation

- **For Demo/Testing**: Use Google Cloud TTS (`USE_GOOGLE_TTS=true`) for perfect Telugu
- **For Production with Minister's Voice**: Use ElevenLabs (`USE_GOOGLE_TTS=false`) to keep Minister's voice

## Future Enhancement

We could potentially:
1. Use Google Cloud TTS for pronunciation
2. Apply voice conversion to match Minister's voice
3. This requires additional processing but gives best of both worlds

For now, you can switch between them using the `USE_GOOGLE_TTS` setting.

