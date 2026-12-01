// 브라우저에 들어 있는 음성으로 문장을 읽습니다(크루 인사는 한국어, 영상 자막은 고른 언어).
// 녹음 파일이 아니라서 제주 억양이 아닌 표준어 억양으로 들립니다.
// 음성을 지원하지 않는 브라우저에서는 조용히 아무 일도 하지 않습니다(화면이 죽지 않게).

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function speakKorean(
  text: string,
  voice: { pitch: number; rate: number },
  onDone: () => void,
): boolean {
  return speakText(text, "ko-KR", voice, onDone);
}

/** 언어를 골라 읽습니다(영상 자막 읽어 주기). langTag 예: "en-US", "ja-JP" */
export function speakText(
  text: string,
  langTag: string,
  voice: { pitch: number; rate: number },
  onDone: () => void,
): boolean {
  if (!canSpeak()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel(); // 앞에서 말하던 것을 멈추고 새로 시작
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langTag;
    u.pitch = voice.pitch;
    u.rate = voice.rate;
    const prefix = langTag.slice(0, 2).toLowerCase();
    const match = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) u.voice = match;
    u.onend = onDone;
    u.onerror = onDone;
    synth.speak(u);
    return true;
  } catch {
    onDone();
    return false;
  }
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
