// 꼬마 탐험대 화면의 계산(웹 lib/explorer.ts · explorer-nearby.ts · coast-spots.ts 와 같은 규칙).
// 화면 없이 테스트할 수 있게 순수 함수로 모았습니다.
import '../models/explorer_content.dart';
import '../models/lang.dart';
import '../models/server_data.dart';

/// 고른 번호가 목록 길이를 넘지 않게 맞춥니다(권역을 바꿨을 때 대비).
int clampIndex(int index, int length) {
  if (length <= 0) return 0;
  return index.clamp(0, length - 1);
}

/// "서쪽 해안 명소 7곳" 같은 목록 제목
String spotListTitle(ExplorerContent c, Region region, int count, Lang lang) {
  final name = c.regionText(region, lang, 1);
  return switch (lang) {
    Lang.ko => '$name 명소 $count곳',
    Lang.en => '$name · $count spots',
    Lang.ja => '$name・$countか所',
    Lang.zh => '$name・$count處',
  };
}

/// "바당 미션" / "Badang mission" — 미션 이름은 소리 나는 대로
String missionLabel(ExplorerContent c, String mission, Lang lang) {
  final name = c.missionName[mission]?.of(lang) ?? mission;
  return '$name ${c.ui(lang)['missionWord']}';
}

/// 바다 낱말의 읽는 법. 한국어 화면에서는 따로 붙이지 않습니다.
String wordReading(ExplorerContent c, String word, Lang lang) {
  if (lang == Lang.ko) return '';
  for (final w in c.words) {
    if (w.word == word) return w.reading.of(lang);
  }
  return '';
}

/// 크루가 누르면 하는 말: "나는 테왁이야! 혼저 옵서예!"
/// 이름 끝 글자에 받침이 있으면 '이야', 없으면 '야'. 한글이 아니면 '야'.
String introLine(String name, String greeting) {
  final last = name.codeUnitAt(name.length - 1);
  final isHangul = last >= 0xac00 && last <= 0xd7a3;
  final hasFinal = isHangul && (last - 0xac00) % 28 != 0;
  return '나는 $name${hasFinal ? '이야' : '야'}! $greeting';
}

bool _hangul(int c) => c >= 0xac00 && c <= 0xd7a3;

/// 한글 낱말을 가운데서 자르지 않게(웹 CSS 의 word-break: keep-all).
/// Flutter 는 한글 글자 사이 어디서나 줄을 바꿔 "바/당!" 처럼 낱말이 쪼개져서, 붙은 한글 두 글자 사이에
/// 보이지 않는 '붙여 쓰기' 표시(U+2060)를 넣어요. 띄어쓰기 자리에서만 줄이 바뀝니다. 일본어 · 중국어 글자는 그대로.
String keepWords(String text) {
  final out = StringBuffer();
  for (var i = 0; i < text.length; i++) {
    final c = text.codeUnitAt(i);
    if (i > 0 && _hangul(c) && _hangul(text.codeUnitAt(i - 1))) out.write('⁠');
    out.writeCharCode(c);
  }
  return out.toString();
}

/// 말풍선 글: 문장(! · ? · ~ · . 다음 띄어쓰기)마다 줄을 바꾸고, 낱말은 쪼개지 않아요
/// "눈으로만 봅서예! 손은 대지 맙서~" → "눈으로만 봅서예!" / "손은 대지 맙서~"
String bubbleText(String text) => keepWords(text.replaceAllMapped(RegExp(r'([!?~.]) +'), (m) => '${m[1]}\n'));

/// 가까운 어린이 갈 곳까지의 직선거리 글
String distanceLabel(double km, Lang lang) {
  final n = km.toStringAsFixed(1);
  return switch (lang) {
    Lang.ko => '직선 약 ${n}km',
    Lang.en => 'about $n km (straight line)',
    Lang.ja => '直線で約${n}km',
    Lang.zh => '直線約 $n 公里',
  };
}

/// 해안 명소 사진 정보 — 네 칸이 다 있을 때만(출처 없이 사진을 보여 주지 않으려고).
typedef SpotPhoto = ({String url, String credit, String license, String sourceUrl});

/// 사진 아래 출처 글. 우리가 직접 그린 그림(/coast/… 상대 경로)은 고른 언어로, 다른 사진은 저작자 이름 그대로(웹 SpotPhoto).
String photoCredit(SpotPhoto p, UiText t) => '${t['photoBy']}: ${p.url.startsWith('/') ? t['photoOwn'] : p.credit} · ${p.license}';

/// 한국어 이름으로 사진을 찾습니다.
SpotPhoto? photoFor(String nameKo, List<CoastSpot> list) {
  for (final s in list) {
    if (s.name != nameKo) continue;
    final url = s.imageUrl, credit = s.imageCredit, license = s.imageLicense, source = s.imageSourceUrl;
    if (url == null || credit == null || license == null || source == null) return null;
    if (url.isEmpty || credit.isEmpty || license.isEmpty || source.isEmpty) return null;
    return (url: url, credit: credit, license: license, sourceUrl: source);
  }
  return null;
}

/// 해안 명소 AI 실사화 이미지 — 앱에 함께 넣은 파일 경로와 만든 도구(출처 줄에 그대로).
typedef AiPhoto = ({String asset, String tool});

/// 명소의 AI 실사화 이미지를 찾습니다(웹 aiPhotoFor). 표에 없거나 서버 자료가 없으면 null — 원래 사진 · 그림을 보여 줘요.
AiPhoto? aiPhotoFor(String nameKo, List<CoastSpot> list, Map<String, String> table) {
  for (final s in list) {
    if (s.name != nameKo) continue;
    final tool = table[s.id]?.trim() ?? '';
    return tool.isEmpty ? null : (asset: 'assets/real_coast/${s.id}.jpg', tool: tool);
  }
  return null;
}

/// 서버가 알려 준 그림 주소를 앱에서 열 곳으로 바꿉니다.
/// `/coast/C001.svg` 처럼 `/` 로 시작하는 웹 그림은 앱에 함께 넣은 assets/coast/ 에서 읽습니다
/// (웹 서버를 켜지 않아도 그림이 나오게). `https://…` 는 그대로 인터넷에서 받습니다.
({bool isAsset, String path}) imageSource(String url) {
  if (url.startsWith('/')) return (isAsset: true, path: 'assets${url.split('?').first}');
  return (isAsset: false, path: url);
}

/// 플로깅 안내의 '가족이 걷기 좋은 모래 해변' — 해안 명소 중 해변만, 권역 순서대로(웹 PloggingGuide 와 같음).
List<({Region region, CoastPlace spot})> beachSpots(ExplorerContent c) => [
      for (final r in c.regionOrder)
        for (final s in c.spots[r] ?? const <CoastPlace>[])
          if (s.kind == 'beach') (region: r, spot: s),
    ];

/// 탭 번호(앱 아래 막대 순서). 웹은 한 쪽을 내려 읽지만 앱은 탭으로 나눠 '그 자리로 가기'를 탭 바꾸기로 합니다.
abstract final class ExplorerTab {
  static const home = 0;
  static const coast = 1;
  static const words = 2;
  static const sea = 3;
  static const manners = 4; // 쓰레기 줍기 게임 · 플로깅 · 지킬 것 · 마무리
}

