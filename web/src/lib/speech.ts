// 브라우저에 들어 있는 음성으로 문장을 읽습니다(크루 인사는 한국어, 영상 자막은 고른 언어).
// 녹음 파일이 아니라서 제주 억양이 아닌 표준어 억양으로 들립니다.
// 음성을 지원하지 않는 브라우저에서는 조용히 아무 일도 하지 않습니다(화면이 죽지 않게).

/**
 * 그 언어 음성 중 가장 자연스러운 것을 고릅니다(순수 함수).
 * Edge 의 "… Online (Natural)" · 이름에 Neural · Natural 이 든 음성 > Google 음성 > 나머지 순.
 * 언어가 정확히 같은 음성(ko-KR)을 앞 두 글자만 같은 음성(ko)보다 먼저 봐요. 없으면 null(브라우저 기본 음성).
 * gender="male" 이면 남자 음성을, "female" 이면 여자 음성을 가장 먼저(맞는 성별의 자연스러운 음성 > 맞는 성별 > 다른 성별 …).
 * 기기에 그 성별 음성이 없으면 다른 성별 음성으로라도 읽어요.
 */
// 음성 이름으로 남자 목소리를 알아봐요(브라우저가 성별을 알려 주지 않아서). Edge 한국어 남자: InJoon · Hyunsu · BongJin · GookMin
// 안드로이드 Google 음성은 이름 가운데 세 글자로 정해져 있어요(앱 voice_pick.dart 와 같은 목록): 한국어 koc · kod, 영어 iol · iom · tpd …
const MALE_VOICE = /-x-(koc|kod|iol|iom|tpd|jac|jad|ccd|ctd)-|\b(male|injoon|hyunsu|bongjin|gookmin|guy|davis|andrew|brian|christopher|eric|roger|daniel|alex|aaron|keita|naoki|daichi|yunjhe|zhiwei|yunxi|yunyang)\b/i;

export function isMaleVoice(name: string): boolean {
  return MALE_VOICE.test(name) && !/female/i.test(name);
}

export type VoiceGender = "male" | "female";

export function pickVoice<V extends { name: string; lang: string }>(voices: V[], langTag: string, gender?: VoiceGender): V | null {
  const want = langTag.toLowerCase();
  const prefix = want.slice(0, 2);
  const score = (v: V) => {
    const lang = v.lang.toLowerCase().replace("_", "-");
    if (!lang.startsWith(prefix)) return -1;
    let s = lang === want ? 10 : 0;
    if (/natural|neural|online/i.test(v.name)) s += 5;
    else if (/google/i.test(v.name)) s += 3;
    if (gender && isMaleVoice(v.name) === (gender === "male")) s += 20;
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
  voice: { pitch: number; rate: number; gender?: VoiceGender },
  onDone: () => void,
): boolean {
  return speakText(text, "ko-KR", voice, onDone);
}

/** 언어를 골라 읽습니다(영상 자막 읽어 주기). langTag 예: "en-US", "ja-JP" */
/** 음성 목록이 늦게 오면 이만큼만 기다렸다가 기본 음성으로라도 말해요 */
export const VOICE_WAIT_MS = 500;

/**
 * 페이지가 열릴 때 음성 목록을 미리 불러 둡니다. 브라우저(특히 Chrome · Edge)는 목록을 나중에 채워서,
 * 미리 부르지 않으면 첫 번째 말은 고른 음성(남자아이 · Natural) 대신 기본 음성으로 나와요.
 */
export function warmUpVoices(): void {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", () => window.speechSynthesis.getVoices(), { once: true });
  } catch {
    // 음성을 못 쓰는 브라우저: 그냥 넘어가요
  }
}

/** 음성 목록이 준비되면 run. 이미 있으면 바로, 없으면 voiceschanged 를 기다리되 VOICE_WAIT_MS 가 지나면 그냥 실행 */
function whenVoicesReady(run: () => void): void {
  const synth = window.speechSynthesis;
  if (synth.getVoices().length > 0) return run();
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    synth.removeEventListener("voiceschanged", go);
    run();
  };
  synth.addEventListener("voiceschanged", go);
  window.setTimeout(go, VOICE_WAIT_MS);
}

export function speakText(
  text: string,
  langTag: string,
  voice: { pitch: number; rate: number; gender?: VoiceGender },
  onDone: () => void,
): boolean {
  if (!canSpeak()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel(); // 앞에서 말하던 것을 멈추고 새로 시작
    // 음성 목록이 아직 없으면 잠깐 기다려 고른 음성으로 말해요(처음 누를 때 기본 음성으로 나오지 않게)
    whenVoicesReady(() => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = langTag;
        u.pitch = voice.pitch;
        u.rate = voice.rate;
        const match = pickVoice(synth.getVoices(), langTag, voice.gender);
        if (match) u.voice = match;
        u.onend = onDone;
        u.onerror = onDone;
        synth.speak(u);
      } catch {
        onDone();
      }
    });
    return true;
  } catch {
    onDone();
    return false;
  }
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
