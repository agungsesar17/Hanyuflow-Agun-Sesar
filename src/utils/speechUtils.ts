/**
 * Browser Web Speech API helper for Mandarin Chinese (zh-CN) TTS and tone audio synthesis fallback.
 */

export function speakMandarin(
  text: string,
  rate = 0.85,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined') return;

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = rate;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => v.lang === 'zh-CN' || v.lang === 'zh_CN') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('zh'));

      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      utterance.onstart = () => {
        if (onStart) onStart();
      };
      utterance.onend = () => {
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
      if (onStart) onStart();
      // Safety timeout in case headless browser does not fire onend
      setTimeout(() => {
        if (onEnd) onEnd();
      }, Math.max(1200, text.length * 260));
      return;
    } catch {
      if (onEnd) onEnd();
    }
  } else {
    if (onStart) onStart();
    setTimeout(() => {
      if (onEnd) onEnd();
    }, 900);
  }
}

/**
 * Plays an acoustic pitch contour representing Mandarin Tone 1, 2, 3, or 4 using Web Audio API.
 */
export function playTonePitchContour(tone: 1 | 2 | 3 | 4 | 5): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const now = ctx.currentTime;
    const duration = 0.65;

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.06);
    gain.gain.linearRampToValueAtTime(0.001, now + duration);

    if (tone === 1) {
      // Tone 1: High flat (55)
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(340, now + duration);
    } else if (tone === 2) {
      // Tone 2: Rising (35)
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(350, now + duration);
    } else if (tone === 3) {
      // Tone 3: Dipping then rising (214)
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(155, now + duration * 0.45);
      osc.frequency.linearRampToValueAtTime(295, now + duration);
    } else if (tone === 4) {
      // Tone 4: Sharp falling (51)
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.linearRampToValueAtTime(150, now + duration * 0.85);
    } else {
      // Neutral tone: short mid-pitch
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(220, now + 0.3);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Ignore audio context errors when muted or headless
  }
}
