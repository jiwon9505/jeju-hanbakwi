// 녹음 목소리 고르기(웹 lib/voice-clip.ts 와 같은 규칙). 기기 음성(TTS)은 표준어 억양이라, 녹음이 있으면 녹음을 틀어요.
// - 바당이 인사(시작 · 탐험 시작 · 마무리): 한국어 화면만 녹음, 다른 언어는 그 언어 기기 음성
// - 바다 낱말 · 크루 자기소개 · 해녀 이모: 번역하지 않는 한국어(제주어)라 어느 언어 화면에서든 녹음
// 파일 경로는 assets/ 아래(app/tool/export_web_content.mjs 가 웹 public/voice 에서 복사). 못 틀면 화면은 기기 음성으로 넘어가요.
import '../models/lang.dart';

enum BadangClip { hello, go, bye }

/// 바당이 인사 녹음. 한국어가 아니면 null(그 언어 기기 음성으로 읽어요)
/// 마무리 인사(bye)는 제주어 글에 맞춘 새 녹음이라 WAV 예요(2026-12-04, MP3 로 바꿀 도구가 없어서).
String? badangClip(BadangClip clip, Lang lang) {
  if (lang != Lang.ko) return null;
  return 'voice/badang/${clip.name}.${clip == BadangClip.bye ? 'wav' : 'mp3'}';
}

const _wordClips = {
  '불턱': 'voice/badang/word-bulteok.mp3',
  '테왁': 'voice/badang/word-tewak.mp3',
  '구쟁기': 'voice/badang/word-gujaengi.mp3',
  '물질': 'voice/badang/word-muljil.mp3',
};

/// 오늘의 바다 낱말 녹음(없는 낱말이면 null)
String? wordClip(String word) => _wordClips[word];

const _crew = {'tewagi', 'gujaengi', 'sumbi', 'sungsungi'};
// 순서를 다시 자른 두 개는 WAV(그 외는 MP3)
const _crewWav = {'tewagi', 'gujaengi'};

/// 크루 자기소개 녹음("나는 ○○야! …")
String? crewClip(String id) => _crew.contains(id) ? 'voice/crew/$id.${_crewWav.contains(id) ? 'wav' : 'mp3'}' : null;

/// 해녀 이모 말풍선 "눈으로만 봅서예! 손은 대지 맙서~" — 할머니 목소리 녹음
const imoClip = 'voice/imo/line.mp3';

/// 같은 녹음 목소리라도 크루마다 조금씩 다르게 들리도록 주는 재생 빠르기(웹 CREW_PLAYBACK 과 같음)
const crewPlayback = {'tewagi': 1.0, 'gujaengi': 1.14, 'sumbi': 1.07, 'sungsungi': 0.92};
