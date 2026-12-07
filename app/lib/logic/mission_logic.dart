// 나이대 + 탐험 미션: 화면에 쓸 글과 고르는 규칙(순수 함수). 웹 lib/age.ts · lib/missions.ts 와 같은 글 · 같은 규칙입니다.
// 바다 신호등이 빨강이거나 정보 없음이면 물가 미션(near_water)을 숨기고 멀리서 하는 미션만 남깁니다.
import '../models/lang.dart';
import '../models/server_data.dart';

/// 유아(4~6) · 초등 저학년(7~9) · 초등 고학년(10~12). 서버 /missions?age= 값과 같습니다.
const ageGroups = ['preschool', 'lower', 'upper'];

/// 저장된 글자를 나이대로. 모르는 값이면 null (→ 처음 한 번 묻기)
String? parseAge(String? raw) => ageGroups.contains(raw) ? raw : null;

/// 플래너 칩: 나이대 세 개 + 중고등학생(미션은 12세까지라 이 값은 기기에 저장하지 않아요). 웹 lib/age.ts PLANNER_AGES
const plannerAges = [...ageGroups, 'teen'];

/// 플래너 companions 값으로. 서버에는 초등을 나누는 값이 없어 저학년 · 고학년 모두 elementary
String? ageToCompanion(String? age) => switch (age) {
      null => null,
      'teen' => 'teen',
      'preschool' => 'preschool',
      _ => 'elementary',
    };

const Map<Lang, Map<String, String>> ageText = {
  Lang.ko: {
    'label.preschool': '유아', 'label.lower': '초등 저학년', 'label.upper': '초등 고학년',
    'range.preschool': '4~6세', 'range.lower': '7~9세', 'range.upper': '10~12세',
    'button': '나이대 바꾸기',
    'dialogTitle': '탐험대원은 몇 살이에요?',
    'dialogLead': '나이에 맞는 탐험 미션을 골라 줄게요.',
    'later': '나중에 고를게요',
    'note': '이 기기에만 저장해요. 위의 나이대 단추로 언제든 바꿀 수 있어요.',
  },
  Lang.en: {
    'label.preschool': 'Preschool', 'label.lower': 'Lower elementary', 'label.upper': 'Upper elementary',
    'range.preschool': 'ages 4–6', 'range.lower': 'ages 7–9', 'range.upper': 'ages 10–12',
    'button': 'Change age group',
    'dialogTitle': 'How old is our explorer?',
    'dialogLead': "We'll pick explore missions that fit their age.",
    'later': 'Maybe later',
    'note': 'Saved on this device only. Change it anytime with the age button at the top.',
  },
  Lang.ja: {
    'label.preschool': '幼児', 'label.lower': '小学校低学年', 'label.upper': '小学校高学年',
    'range.preschool': '4〜6歳', 'range.lower': '7〜9歳', 'range.upper': '10〜12歳',
    'button': '年齢を変える',
    'dialogTitle': '探検隊員は何歳？',
    'dialogLead': '年齢にあった探検ミッションを選ぶよ。',
    'later': 'あとで選ぶ',
    'note': 'この端末だけに保存します。上の年齢ボタンでいつでも変えられます。',
  },
  Lang.zh: {
    'label.preschool': '幼兒', 'label.lower': '國小低年級', 'label.upper': '國小高年級',
    'range.preschool': '4–6歲', 'range.lower': '7–9歲', 'range.upper': '10–12歲',
    'button': '更改年齡層',
    'dialogTitle': '探險隊員幾歲呢？',
    'dialogLead': '幫你挑選適合年齡的探險任務。',
    'later': '之後再選',
    'note': '只儲存在這台裝置。可隨時用上方的年齡按鈕更改。',
  },
};

const Map<Lang, Map<String, String>> missionText = {
  Lang.ko: {
    'title': '탐험 미션',
    'type.observe': '관찰', 'type.find': '찾기', 'type.quiz': '퀴즈', 'type.photo': '사진',
    'water': '물가', 'hint': '힌트', 'showAnswer': '정답 보기', 'answer': '정답',
    'hiddenRed': '오늘은 바다 신호등이 빨강이라 물가 미션 {n}개를 숨겼어요. 멀리서 보는 미션만 해요.',
    'hiddenUnknown': '바다 정보를 못 불러와서 물가 미션 {n}개를 숨겼어요. 멀리서 보는 미션만 해요.',
    'pickAge': '나이대를 고르면 나이에 맞는 미션이 나와요.',
    'loading': '미션을 불러오는 중…',
    'empty': '이 명소에는 아직 미션이 없어요.',
    'error': '미션을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.',
    'retry': '다시 불러오기',
    'koOnly': '미션 글은 한국어로만 있어요',
  },
  Lang.en: {
    'title': 'Explore missions',
    'type.observe': 'Look', 'type.find': 'Find', 'type.quiz': 'Quiz', 'type.photo': 'Photo',
    'water': "Water's edge", 'hint': 'Hint', 'showAnswer': 'Show answer', 'answer': 'Answer',
    'hiddenRed': "The sea signal is red today, so we hid {n} water's-edge mission(s). Only watch-from-afar missions today.",
    'hiddenUnknown': "We couldn't load sea data, so we hid {n} water's-edge mission(s). Only watch-from-afar missions for now.",
    'pickAge': 'Pick an age group to see missions for your explorer.',
    'loading': 'Loading missions…',
    'empty': 'No missions for this spot yet.',
    'error': "Couldn't load missions. Please try again later.",
    'retry': 'Try again',
    'koOnly': 'Mission text is in Korean only',
  },
  Lang.ja: {
    'title': '探検ミッション',
    'type.observe': '観察', 'type.find': 'さがす', 'type.quiz': 'クイズ', 'type.photo': '写真',
    'water': '水辺', 'hint': 'ヒント', 'showAnswer': '答えを見る', 'answer': '答え',
    'hiddenRed': 'きょうは海の信号が赤なので、水辺のミッション{n}個をかくしました。遠くから見るミッションだけにしよう。',
    'hiddenUnknown': '海の情報を読みこめなかったので、水辺のミッション{n}個をかくしました。遠くから見るミッションだけにしよう。',
    'pickAge': '年齢を選ぶと、年齢にあったミッションが出ます。',
    'loading': 'ミッションを読みこみ中…',
    'empty': 'この名所にはまだミッションがありません。',
    'error': 'ミッションを読みこめませんでした。しばらくしてからもう一度開いてね。',
    'retry': 'もう一度読みこむ',
    'koOnly': 'ミッションの文は韓国語のみです',
  },
  Lang.zh: {
    'title': '探險任務',
    'type.observe': '觀察', 'type.find': '尋找', 'type.quiz': '問答', 'type.photo': '拍照',
    'water': '水邊', 'hint': '提示', 'showAnswer': '看答案', 'answer': '答案',
    'hiddenRed': '今天海邊信號燈是紅色，已隱藏 {n} 個水邊任務。只做遠遠觀看的任務吧。',
    'hiddenUnknown': '無法讀取海況，已隱藏 {n} 個水邊任務。只做遠遠觀看的任務吧。',
    'pickAge': '選擇年齡層，就會出現適合的任務。',
    'loading': '正在讀取任務…',
    'empty': '這個景點還沒有任務。',
    'error': '無法讀取任務，請稍後再試。',
    'retry': '重新讀取',
    'koOnly': '任務內容只有韓文',
  },
};

/// 신호등이 이 색이면 물가 미션을 숨겨요. 정보 없음도 안전하다고 넘겨짚지 않습니다
bool hidesWaterMissions(String level) => level == 'red' || level == 'unknown';

/// 한 명소의 미션 → (보여 줄 것, 숨긴 물가 미션 수)
({List<Mission> shown, int hidden}) missionsForSpot(List<Mission> all, String? spotId, String level) {
  final mine = spotId == null ? <Mission>[] : all.where((m) => m.spotId == spotId).toList();
  final shown = hidesWaterMissions(level) ? mine.where((m) => !m.nearWater).toList() : mine;
  return (shown: shown, hidden: mine.length - shown.length);
}

/// 숨긴 까닭 한 줄. 숨긴 것이 없으면 null
String? hiddenNote(int hidden, String level, Lang lang) {
  if (hidden == 0) return null;
  final key = level == 'red' ? 'hiddenRed' : 'hiddenUnknown';
  return missionText[lang]![key]!.replaceAll('{n}', '$hidden');
}

/// 화면 자료(한국어 이름)로 서버 명소 id 찾기. 서버가 꺼져 목록이 비면 null
String? spotIdFor(String nameKo, List<CoastSpot> list) {
  for (final s in list) {
    if (s.name == nameKo) return s.id;
  }
  return null;
}
