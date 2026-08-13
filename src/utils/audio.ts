/**
 * Converts 24kHz 16-bit Mono PCM base64 string (from Gemini TTS) to a WAV blob URL
 */
export function pcmToWavUrl(pcmBase64: string, sampleRate = 24000): string {
  try {
    const binary = atob(pcmBase64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const wavHeader = new ArrayBuffer(44);
    const view = new DataView(wavHeader);

    // "RIFF"
    view.setUint32(0, 0x52494646, false);
    // file length - 8
    view.setUint32(4, 36 + len, true);
    // "WAVE"
    view.setUint32(8, 0x57415645, false);
    // "fmt " chunk
    view.setUint32(12, 0x666d7420, false);
    // length of format data
    view.setUint32(16, 16, true);
    // format type 1 (PCM)
    view.setUint16(20, 1, true);
    // channels (1)
    view.setUint16(22, 1, true);
    // sample rate
    view.setUint32(24, sampleRate, true);
    // byte rate (sampleRate * 1 * 2)
    view.setUint32(28, sampleRate * 2, true);
    // block align (1 * 2)
    view.setUint16(32, 2, true);
    // bits per sample (16)
    view.setUint16(34, 16, true);
    // "data" chunk
    view.setUint32(36, 0x64617461, false);
    // chunk length
    view.setUint32(40, len, true);

    const blob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  } catch (err) {
    console.error('Failed to convert PCM to WAV:', err);
    return '';
  }
}

/**
 * Converts Lyria WAV / MP3 base64 to Blob URL
 */
export function base64ToAudioUrl(base64: string, mimeType = 'audio/wav'): string {
  try {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch (err) {
    console.error('Failed to create audio URL:', err);
    return '';
  }
}
