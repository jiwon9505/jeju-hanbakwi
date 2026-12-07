// 보호자 한눈 보기 — 웹 lib/guardian.ts 와 같은 글 · 같은 규칙입니다.
// 안전수칙과 전화번호는 새로 지어내지 않고, 이미 있는 문구(content.json ui)와 연락처(contacts)에서 골라 씁니다.
// 서버가 꺼졌거나 값이 없으면 '안전'으로 넘겨짚지 않고 '정보 없음 — 공식 안내 확인'으로 보여 줍니다.
import '../models/explorer_content.dart';
import '../models/lang.dart';
import '../models/server_data.dart';
import 'sea_signal_logic.dart';

const Map<Lang, Map<String, String>> guardianText = {
  Lang.ko: {
    'button': '보호자',
    'title': '보호자 한눈 보기',
    'lead': '아이와 출발하기 전에 한 번만 확인해 주세요.',
    'signals': '오늘의 바다 신호등 (4개 권역)',
    'unknown': '정보 없음 — 공식 안내 확인',
    'rules': '꼭 지킬 안전수칙 5가지',
    'call': '긴급 전화',
    'links': '공식 안내',
    'close': '닫기',
  },
  Lang.en: {
    'button': 'Parents',
    'title': 'Parent quick view',
    'lead': 'Please take a quick look before you head out with your child.',
    'signals': "Today's sea signal (4 areas)",
    'unknown': 'No data — check official info',
    'rules': '5 safety rules to keep',
    'call': 'Emergency calls',
    'links': 'Official info',
    'close': 'Close',
  },
  Lang.ja: {
    'button': '保護者',
    'title': '保護者 ひと目チェック',
    'lead': 'お子さんと出発する前に、一度だけ確かめてください。',
    'signals': 'きょうの海の信号（4つの地域）',
    'unknown': '情報なし — 公式案内を確認',
    'rules': 'かならず守る安全ルール 5つ',
    'call': '緊急電話',
    'links': '公式案内',
    'close': '閉じる',
  },
  Lang.zh: {
    'button': '家長',
    'title': '家長一覽',
    'lead': '和孩子出發前，請先確認一次。',
    'signals': '今日海邊信號燈（4個區域）',
    'unknown': '暫無資訊 — 請確認官方資訊',
    'rules': '一定要遵守的 5 條安全守則',
    'call': '緊急電話',
    'links': '官方資訊',
    'close': '關閉',
  },
};

/// 글 하나. 없는 이름이면 이름 그대로(화면이 죽지 않게)
String guardText(Lang lang, String key) => guardianText[lang]?[key] ?? key;

/// 신호 한 칸에 쓸 이름. 정보 없음은 '정보 없음 — 공식 안내 확인'으로 (안전으로 보이지 않게)
String guardianLevelLabel(String level, Lang lang) =>
    level == 'unknown' || !seaLevels.contains(level) ? guardText(lang, 'unknown') : sigText(lang, 'level.$level');

/// 네 권역 신호(content 의 권역 순서: 동 · 서 · 남 · 북). 서버 응답이 없거나 권역이 빠지면 정보 없음
List<({Region region, String level})> guardianSignals(SeaConditions? data, List<Region> order) =>
    [for (final r in order) (region: r, level: signalFor(data, r.name).level)];

/// 꼭 지킬 안전수칙 5개 — 이미 화면에 있는 안전 문구만(물가 안전 · 파도 · 구명조끼 · 날카로운 것 · 출입 통제).
const guardianRuleKeys = ['safeWater', 'wave', 'plogRule7', 'plogRule2', 'r3'];

List<String> guardianRules(UiText t) => [for (final k in guardianRuleKeys) k == 'r3' ? '${t['r3']}: ${t['r3d']}' : t[k]];

/// 긴급 전화: 바다 사고 119 → 경찰 112 → 관광안내 1330 순서 (번호는 contacts 그대로)
const guardianCallIds = ['119', '112', '1330'];

List<({String number, String tel, String name, bool urgent})> guardianContacts(List<Contact> contacts, UiText t) => [
      for (final id in guardianCallIds)
        for (final c in contacts.where((c) => c.id == id))
          // 이름 앞의 번호("119 긴급 구조")는 큰 글씨 번호와 겹쳐서 뺍니다
          (number: c.number, tel: c.tel, name: t[c.name].replaceFirst(RegExp(r'^\d+\s*'), ''), urgent: c.urgent),
    ];
