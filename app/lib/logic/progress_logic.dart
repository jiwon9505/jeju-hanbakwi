// 탐험 수첩 — 미션 스탬프 · 명소 배지 · 권역 배지 · 도감 · 크루 성장 계산(순수 함수)과 네 언어 글.
// 웹 lib/progress.ts 와 같은 규칙 · 같은 저장 모양(JSON)입니다. 진행은 먼저 이 기기에만 저장해요.
import 'dart:convert';

import '../models/lang.dart';

/// 권역 차례(동 → 서 → 남 → 북) — 해안 지도 탭과 같아요
const progressRegions = ['east', 'west', 'south', 'north'];

/// 권역마다 담당 크루 — 크루 카드의 역할(동 · 서 · 남 · 북 해안)과 같아요
const regionCrew = {'east': 'tewagi', 'west': 'gujaengi', 'south': 'sumbi', 'north': 'sungsungi'};

/// 명소 배지를 받는 데 필요한 스탬프 수
const badgeStamps = 2;

/// 크루 단계: 새싹 → 탐험가 → 대장
const crewLevels = ['sprout', 'explorer', 'captain'];

/// 미션 하나에 찍힌 스탬프. 서버가 꺼져도 수첩을 그릴 수 있게 명소 이름 · 권역을 함께 적어 둬요.
/// photo: 관찰 사진을 붙인 시각(ms). 사진 자체는 기기 파일로만 두고 여기에는 표시만 남겨요(logic/photo_log_logic.dart).
class Stamp {
  const Stamp({required this.spot, required this.region, required this.name, this.photo});
  final String spot;
  final String region;
  final String name;
  final int? photo;

  Map<String, dynamic> toJson() => {'spot': spot, 'region': region, 'name': name, if (photo != null) 'photo': photo};

  @override
  bool operator ==(Object other) =>
      other is Stamp && other.spot == spot && other.region == region && other.name == name && other.photo == photo;

  @override
  int get hashCode => Object.hash(spot, region, name, photo);
}

class Progress {
  const Progress({this.stamps = const {}, this.words = const [], this.friends = const {}});

  /// 미션 id → 스탬프
  final Map<String, Stamp> stamps;

  /// 🔊 로 들어 본 바다 낱말(한국어)
  final List<String> words;

  /// 금어기 퀴즈에서 만난 바다 친구 id → 한국어 이름
  final Map<String, String> friends;

  static const empty = Progress();

  bool get isEmpty => stamps.isEmpty && words.isEmpty && friends.isEmpty;

  String encode() => jsonEncode({
        'stamps': {for (final e in stamps.entries) e.key: e.value.toJson()},
        'words': words,
        'friends': friends,
      });

  /// 저장된 글자 → 진행. 없거나 깨졌으면 빈 수첩, 모양이 틀린 칸만 버려요(웹 readProgress 와 같음)
  static Progress decode(String? raw) {
    if (raw == null || raw.isEmpty) return empty;
    try {
      final j = jsonDecode(raw);
      if (j is! Map) return empty;
      final stamps = <String, Stamp>{};
      final rawStamps = j['stamps'];
      if (rawStamps is Map) {
        for (final e in rawStamps.entries) {
          final s = e.value;
          if (s is Map && s['spot'] is String && s['name'] is String && progressRegions.contains(s['region'])) {
            final photo = s['photo'];
            stamps['${e.key}'] = Stamp(
              spot: s['spot'] as String,
              region: s['region'] as String,
              name: s['name'] as String,
              photo: photo is num && photo.isFinite ? photo.toInt() : null,
            );
          }
        }
      }
      final rawWords = j['words'];
      final words = rawWords is List ? [for (final w in rawWords) if (w is String) w] : <String>[];
      final rawFriends = j['friends'];
      final friends = <String, String>{
        if (rawFriends is Map)
          for (final e in rawFriends.entries)
            if (e.value is String) '${e.key}': e.value as String,
      };
      return Progress(stamps: stamps, words: words, friends: friends);
    } catch (_) {
      return empty;
    }
  }
}

/// 미션 완료 → 스탬프. 이미 찍었으면 그대로(같은 객체)
Progress stampMission(Progress p, String missionId, Stamp stamp) =>
    p.stamps.containsKey(missionId) ? p : Progress(stamps: {...p.stamps, missionId: stamp}, words: p.words, friends: p.friends);

Progress seeWord(Progress p, String word) =>
    p.words.contains(word) ? p : Progress(stamps: p.stamps, words: [...p.words, word], friends: p.friends);

Progress seeFriend(Progress p, String id, String name) =>
    p.friends.containsKey(id) ? p : Progress(stamps: p.stamps, words: p.words, friends: {...p.friends, id: name});

typedef SpotStamps = ({String spot, String region, String name, int stamps});

/// 명소별 스탬프 수(찍은 명소만, 권역 순서 → 이름 순)
List<SpotStamps> spotProgress(Progress p) {
  final by = <String, SpotStamps>{};
  for (final s in p.stamps.values) {
    final cur = by[s.spot];
    by[s.spot] = (spot: s.spot, region: s.region, name: s.name, stamps: (cur?.stamps ?? 0) + 1);
  }
  final list = by.values.toList()
    ..sort((a, b) {
      final r = progressRegions.indexOf(a.region).compareTo(progressRegions.indexOf(b.region));
      return r != 0 ? r : a.name.compareTo(b.name);
    });
  return list;
}

/// 스탬프를 2개 이상 모은 명소 = 명소 배지
List<SpotStamps> placeBadges(Progress p) => [for (final s in spotProgress(p)) if (s.stamps >= badgeStamps) s];

/// 권역별 명소 배지 수
Map<String, int> badgesByRegion(Progress p) {
  final count = {for (final r in progressRegions) r: 0};
  for (final b in placeBadges(p)) {
    count[b.region] = (count[b.region] ?? 0) + 1;
  }
  return count;
}

/// 권역 배지: 그 권역에서 명소 배지를 하나라도 받으면
List<String> regionBadges(Progress p) {
  final count = badgesByRegion(p);
  return [for (final r in progressRegions) if ((count[r] ?? 0) > 0) r];
}

/// 크루 단계: 그 권역 명소 배지 0개 새싹 → 1개 탐험가 → 2개 이상 대장
String crewLevel(int badges) => badges >= 2 ? 'captain' : (badges == 1 ? 'explorer' : 'sprout');

/// 단계마다 열리는 크루 한마디 수. 크루마다 녹음한 인사가 하나뿐이라 탐험가에서 그 인사가 열리고,
/// 대장은 새 말 없이 단계 이름만(새 제주어를 지어내지 않으려고)
int unlockedLines(String level, int available) {
  final i = crewLevels.indexOf(level);
  return i < available ? i : available;
}

/// 그 권역 크루가 탐험가가 되려면 남은 미션 수(한 명소에서 badgeStamps 개를 채우는 데 가장 가까운 명소 기준)
int missionsToExplorer(Progress p, String region) {
  var best = 0;
  for (final s in spotProgress(p)) {
    if (s.region == region && s.stamps > best) best = s.stamps;
  }
  return best >= badgeStamps ? 0 : badgeStamps - best;
}

/// 다음 이야기: 스탬프가 하나도 없는 권역 중 첫 번째. 다 가 봤으면 null
String? nextRegion(Progress p) {
  final visited = {for (final s in p.stamps.values) s.region};
  for (final r in progressRegions) {
    if (!visited.contains(r)) return r;
  }
  return null;
}

/// '{crew}가 {region} 바다에서 기다려!' 처럼 글 속 자리를 채워요
String fillText(String template, Map<String, Object> values) =>
    values.entries.fold(template, (s, e) => s.replaceAll('{${e.key}}', '${e.value}'));

/// 다음 이야기 한 줄. 영어는 권역 글자("East")를 문장 속 소문자로(웹과 같음)
String nextStoryText(Lang lang, String crew, String region) =>
    fillText(notebookText[lang]!['next']!, {'crew': crew, 'region': lang == Lang.en ? region.toLowerCase() : region});

/// '스탬프 3개'. 영어는 하나일 때 stamp
String stampCountText(Lang lang, int n) =>
    lang == Lang.en && n == 1 ? '1 stamp' : fillText(notebookText[lang]!['stampCount']!, {'n': n});

/// 크루가 대장이 되면(권역 명소 배지 2개) 열리는 새 한마디 — 웹 CREW_DONE_LINE 과 같음. 글로만, 새 녹음 · 새 제주어는 지어내지 않아요.
const Map<String, Map<Lang, String>> crewDoneLine = {
  'tewagi': {
    Lang.ko: '미션 성공! 동쪽 바다는 이제 우리가 지킨다!',
    Lang.en: 'Mission complete! Together we look after the east sea!',
    Lang.ja: 'ミッション成功! 東の海はみんなで守るよ!',
    Lang.zh: '任務成功！東邊的海由我們一起守護！',
  },
  'gujaengi': {
    Lang.ko: '암호 해독 끝! 서쪽 바다의 비밀을 다 풀었어!',
    Lang.en: 'Code cracked! I solved every secret of the west sea!',
    Lang.ja: '暗号解読かんりょう! 西の海のひみつをぜんぶ解いたよ!',
    Lang.zh: '密碼破解完成！西邊的海的祕密全解開了！',
  },
  'sumbi': {
    Lang.ko: '신호 확인! 남쪽 바다에서도 안전하게 탐험하자!',
    Lang.en: 'Signal checked! Let\'s explore the south sea safely!',
    Lang.ja: '合図かくにん! 南の海も安全に探検しよう!',
    Lang.zh: '信號確認！南邊的海也要安全探險！',
  },
  'sungsungi': {
    Lang.ko: '지도에 표시 완료! 북쪽 길은 이제 내가 다 알아!',
    Lang.en: 'Marked on the map! I know the north way now!',
    Lang.ja: '地図にしるしをつけたよ! 北の道はもうばっちり!',
    Lang.zh: '地圖標記完成！北邊的路我都熟了！',
  },
};

const Map<Lang, Map<String, String>> notebookText = {
  Lang.ko: {
    'title': '탐험 수첩',
    'open': '탐험 수첩 열기',
    'lead': '미션 스탬프 · 배지 · 도감을 모아요',
    'close': '닫기',
    'stampsTitle': '미션 스탬프',
    'stampCount': '스탬프 {n}개',
    'noStamps': '아직 스탬프가 없어요. 해안 지도에서 명소를 골라 미션을 해 보세요!',
    'placeTitle': '명소 배지',
    'placeNote': '한 명소에서 미션 {n}개를 하면 배지를 받아요.',
    'regionTitle': '권역 배지',
    'bookTitle': '도감',
    'wordsTitle': '바다 낱말',
    'wordsHint': '낱말 카드의 🔊 를 누르면 채워져요.',
    'friendsTitle': '바다 친구',
    'friendsHint': '금어기 퀴즈에 답하면 채워져요.',
    'friendsError': '바다 친구 목록을 불러오지 못했어요. 만난 친구만 보여 줄게요.',
    'locked': '아직 못 만났어요',
    'badgeLocked': '아직 없어요',
    'crewTitle': '크루 성장',
    'level.sprout': '새싹', 'level.explorer': '탐험가', 'level.captain': '대장',
    'levelHint': '그 권역 명소 배지를 모으면 단계가 올라가요.',
    'lineLocked': '탐험 미션 2개를 마쳐 탐험가가 되면 한마디가 열려요',
    'noNewLine': '새 한마디는 준비 중이에요',
    'missionsLeft': '미션 {n}개만 더 하면 탐험가!',
    'next': '{crew}가 {region} 바다에서 기다려!',
    'allVisited': '네 권역을 모두 가 봤어요! 멋진 탐험대원이에요.',
    'done': '완료',
    'doneAlready': '스탬프 쾅!',
    'reset': '수첩 처음부터',
    'resetAsk': '스탬프 · 배지 · 도감 · 관찰 사진을 모두 지울까요? 되돌릴 수 없어요.',
    'resetYes': '네, 지울게요',
    'resetNo': '아니요',
    'deviceNote': '이 기기에만 저장해요.',
  },
  Lang.en: {
    'title': 'Explorer notebook',
    'open': 'Open explorer notebook',
    'lead': 'Collect mission stamps, badges and pages',
    'close': 'Close',
    'stampsTitle': 'Mission stamps',
    'stampCount': '{n} stamps',
    'noStamps': 'No stamps yet. Pick a spot on the coast map and try a mission!',
    'placeTitle': 'Spot badges',
    'placeNote': 'Finish {n} missions at one spot to earn its badge.',
    'regionTitle': 'Region badges',
    'bookTitle': 'Collection',
    'wordsTitle': 'Sea words',
    'wordsHint': 'Tap 🔊 on a word card to fill this in.',
    'friendsTitle': 'Sea friends',
    'friendsHint': 'Answer the closed-season quiz to fill this in.',
    'friendsError': "Couldn't load the sea friends list. Showing the ones you've met.",
    'locked': 'Not met yet',
    'badgeLocked': 'Not yet',
    'crewTitle': 'Crew growth',
    'level.sprout': 'Sprout', 'level.explorer': 'Explorer', 'level.captain': 'Captain',
    'levelHint': 'Collect spot badges in a region to level up its crew.',
    'lineLocked': 'Finish 2 missions at one spot to become Explorer and unlock a line',
    'noNewLine': 'New line coming soon',
    'missionsLeft': '{n} more mission(s) to become Explorer!',
    'next': '{crew} is waiting by the {region} sea!',
    'allVisited': "You've been to all four regions! Great explorer.",
    'done': 'Done',
    'doneAlready': 'Stamped!',
    'reset': 'Start notebook over',
    'resetAsk': "Erase all stamps, badges, collection pages and observation photos? This can't be undone.",
    'resetYes': 'Yes, erase',
    'resetNo': 'No',
    'deviceNote': 'Saved on this device only.',
  },
  Lang.ja: {
    'title': '探検手帳',
    'open': '探検手帳をひらく',
    'lead': 'スタンプ・バッジ・図鑑を集めよう',
    'close': 'とじる',
    'stampsTitle': 'ミッションスタンプ',
    'stampCount': 'スタンプ{n}個',
    'noStamps': 'まだスタンプがありません。海岸マップで名所を選んでミッションをやってみよう！',
    'placeTitle': '名所バッジ',
    'placeNote': 'ひとつの名所でミッションを{n}個するとバッジがもらえます。',
    'regionTitle': 'エリアバッジ',
    'bookTitle': '図鑑',
    'wordsTitle': '海のことば',
    'wordsHint': 'ことばカードの🔊をおすと埋まります。',
    'friendsTitle': '海のなかま',
    'friendsHint': '禁漁期クイズに答えると埋まります。',
    'friendsError': '海のなかまの一覧を読みこめませんでした。会ったなかまだけ見せます。',
    'locked': 'まだ会っていない',
    'badgeLocked': 'まだない',
    'crewTitle': 'クルーの成長',
    'level.sprout': '新芽', 'level.explorer': '探検家', 'level.captain': '隊長',
    'levelHint': 'そのエリアの名所バッジを集めるとレベルが上がります。',
    'lineLocked': 'ミッション2つで探検家になると、ひとことがひらきます',
    'noNewLine': '新しいひとことは準備中です',
    'missionsLeft': 'あと{n}ミッションで探検家！',
    'next': '{crew}が{region}の海で待ってるよ！',
    'allVisited': '4つのエリアを全部まわったね！すごい探検隊員！',
    'done': 'できた',
    'doneAlready': 'スタンプ ポン！',
    'reset': '手帳をはじめから',
    'resetAsk': 'スタンプ・バッジ・図鑑・観察写真を全部消しますか？もとに戻せません。',
    'resetYes': 'はい、消します',
    'resetNo': 'いいえ',
    'deviceNote': 'この端末だけに保存します。',
  },
  Lang.zh: {
    'title': '探險手冊',
    'open': '打開探險手冊',
    'lead': '收集任務印章、徽章和圖鑑',
    'close': '關閉',
    'stampsTitle': '任務印章',
    'stampCount': '印章 {n} 個',
    'noStamps': '還沒有印章。在海岸地圖選一個景點，試試任務吧！',
    'placeTitle': '景點徽章',
    'placeNote': '在同一個景點完成 {n} 個任務就能得到徽章。',
    'regionTitle': '區域徽章',
    'bookTitle': '圖鑑',
    'wordsTitle': '海洋詞語',
    'wordsHint': '按下詞語卡的🔊就會填上。',
    'friendsTitle': '海洋朋友',
    'friendsHint': '回答禁捕期問答就會填上。',
    'friendsError': '無法讀取海洋朋友名單，只顯示已遇見的朋友。',
    'locked': '還沒遇見',
    'badgeLocked': '還沒有',
    'crewTitle': '隊員成長',
    'level.sprout': '新芽', 'level.explorer': '探險家', 'level.captain': '隊長',
    'levelHint': '收集該區域的景點徽章，隊員就會升級。',
    'lineLocked': '完成2個任務成為探險家，就會解鎖一句話',
    'noNewLine': '新的一句話準備中',
    'missionsLeft': '再完成{n}個任務就是探險家！',
    'next': '{crew}在{region}邊的海等你！',
    'allVisited': '四個區域都去過了！真是厲害的探險隊員。',
    'done': '完成',
    'doneAlready': '蓋章！',
    'reset': '手冊重新開始',
    'resetAsk': '要刪除所有印章、徽章、圖鑑和觀察照片嗎？無法復原。',
    'resetYes': '是，刪除',
    'resetNo': '否',
    'deviceNote': '只儲存在這台裝置。',
  },
};
