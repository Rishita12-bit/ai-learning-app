/**
 * Lightweight target-language pronunciation helper using the browser Web Speech API.
 * Supports French (fr-FR) and German (de-DE); Phase 2 can swap in cached Neural TTS MP3s.
 */
export function speakLanguageText(
  text: string,
  ttsLang = "fr-FR",
  rate: 1 | 0.72 = 1,
  onEnd?: () => void
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = ttsLang;
  utterance.rate = rate;

  const langPrefix = ttsLang.split("-")[0].toLowerCase();
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith(ttsLang.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
