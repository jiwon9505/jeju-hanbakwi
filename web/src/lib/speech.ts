// 브라우저에 들어 있는 음성으로 문장을 읽습니다(크루 인사는 한국어, 영상 자막은 고른 언어).
// 녹음 파일이 아니라서 제주 억양이 아닌 표준어 억양으로 들립니다.
// 음성을 지원하지 않는 브라우저에서는 조용히 아무 일도 하지 않습니다(화면이 죽지 않게).

/**
 * 그 언어 음성 중 가장 자연스러운 것을 고릅니다(순수 함수).
 * Edge 의 "… Online (Natural)" · 이름에 Neural · Natural 이 든 음성 > Google 음성 > 나머지 순.
 * 언어가 정확히 같은 음성(ko-KR)을 앞 두 글자만 같은 음성(ko)보다 먼저 봐요. 없으면 null(브라우저 기본 음성).
 * gender="male" 이면 남자 음성을 가장 먼저(자연스러운 남자 > 남자 > 자연스러운 여자 …). 기기에 남자 음성이 없으면 여자 음성.
 */
// 음성 이름으로 남자 목소리를 알아봐요(브라우저가 성별을 알려 주지 않아서). Edge 한국어 남자: InJoon · Hyunsu · BongJin · GookMin
const MALE_VOICE = /\b(male|injoon|hyunsu|bongjin|gookmin|guy|davis|andrew|brian|christopher|eric|roger|daniel|alex|aaron|keita|naoki|daichi|yunjhe|zhiwei|yunxi|yunyang)\b/i;

export function isMaleVoice(name: string): boolean {
  return MALE_VOICE.test(name) && !/female/i.test(name);
}

export function pickVoice<V extends { name: string; lang: string }>(voices: V[], langTag: string, gender?: "male"): V | null {
  const want = langTag.toLowerCase();
  const prefix = want.slice(0, 2);
  const score = (v: V) => {
    const lang = v.lang.toLowerCase().replace("_", "-");
    if (!lang.startsWith(prefix)) return -1;
    let s = lang === want ? 10 : 0;
    if (/natural|neural|online/i.test(v.name)) s += 5;
    else if (/google/i.test(v.name)) s += 3;
    if (gender === "male" && isMaleVoice(v.name)) s += 20;
    return s;
  };
  let best: V | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = score(v);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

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
  voice: { pitch: number; rate: number; gender?: "male" },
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
    const match = pickVoice(synth.getVoices(), langTag, voice.gender);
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
