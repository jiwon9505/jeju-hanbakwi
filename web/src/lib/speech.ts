// 브라우저에 들어 있는 음성으로 한국어 문장을 읽습니다.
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
  if (!canSpeak()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel(); // 앞 캐릭터가 말하던 것을 멈추고 새로 시작
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    u.pitch = voice.pitch;
    u.rate = voice.rate;
    const ko = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("ko"));
    if (ko) u.voice = ko;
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
